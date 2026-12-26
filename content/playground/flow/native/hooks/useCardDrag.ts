import { useState } from 'react';
import {
  Animated,
  Dimensions,
  type GestureResponderEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollView,
  type View,
} from 'react-native';
import type { ColumnId, Task } from '../lib/board';
import type { Board } from './useBoard';

const HOLD = 250; // ms a finger rests on a card before it lifts
const EDGE = 44; // px from the screen's side where the next lane comes into view

/** The card in the air, and how wide it was in its lane. */
interface Held {
  task: Task;
  width: number;
}
/** Where it would land: above the card `before`, or at the lane's end. */
interface Spot {
  column: ColumnId;
  before?: string;
}
interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Hold a card and it lifts; it follows the finger, the lane under it lights up and the cards make
 * room; let go and it lands there. A quick swipe still scrolls.
 */
export function useCardDrag(board: Board) {
  const [held, setHeld] = useState<Held | null>(null);
  const [over, setOver] = useState<Spot | null>(null);
  const [drag] = useState(() => createDrag(setHeld, setOver, board.move));
  return { ...drag, held, over };
}

export type CardDrag = ReturnType<typeof useCardDrag>;

/** The drag itself, made once: it tells React only when what's shown changes. */
function createDrag(
  setHeld: (held: Held | null) => void,
  setOver: (over: Spot | null) => void,
  move: Board['move'],
) {
  // what's on the screen, by the refs below; measured once, when a card lifts
  let scroller: ScrollView | null = null;
  const lanes = new Map<ColumnId, View>();
  const cards = new Map<string, { view: View; column: ColumnId }>();
  let laneBoxes: (Box & { column: ColumnId })[] = [];
  let cardBoxes: (Box & { column: ColumnId; id: string })[] = [];
  // how far the lanes are scrolled: now, and when they were measured
  let scrollX = 0;
  let scrollAtLift = 0;
  let lastTurn = 0;
  // the finger, and where on the card it holds it
  let finger = { x: 0, y: 0 };
  let grip = { x: 0, y: 0 };
  let timer: ReturnType<typeof setTimeout> | undefined;
  let lifted: Task | null = null;
  let measured = false;
  let spot: Spot | null = null;
  const at = new Animated.ValueXY();

  const lift = async (task: Task) => {
    const card = cards.get(task.id);
    if (!card) return;
    lifted = task;
    measured = false;
    spot = null;
    const from = await measure(card.view);
    laneBoxes = await Promise.all(
      [...lanes].map(async ([column, view]) => ({ column, ...(await measure(view)) })),
    );
    cardBoxes = await Promise.all(
      [...cards].map(async ([id, { view, column }]) => ({ id, column, ...(await measure(view)) })),
    );
    if (lifted !== task) return; // let go meanwhile
    grip = { x: finger.x - from.x, y: finger.y - from.y };
    scrollAtLift = scrollX;
    measured = true;
    at.setValue({ x: from.x, y: from.y });
    setHeld({ task, width: from.width });
  };

  const follow = () => {
    at.setValue({ x: finger.x - grip.x, y: finger.y - grip.y });
    const x = finger.x + scrollX - scrollAtLift;
    const lane = laneBoxes.find((b) => x >= b.x && x <= b.x + b.width);
    const card = cardBoxes.find(
      (b) => b.column === lane?.column && finger.y >= b.y - 8 && finger.y < b.y + b.height,
    );
    if (lane?.column !== spot?.column || card?.id !== spot?.before) {
      spot = lane ? { column: lane.column, before: card?.id } : null;
      setOver(spot);
    }
    turn();
  };

  /** At the screen's side the next lane comes in, one at a time. */
  const turn = () => {
    const { width } = Dimensions.get('window');
    const way = finger.x > width - EDGE ? 1 : finger.x < EDGE ? -1 : 0;
    if (!way || laneBoxes.length < 2 || Date.now() - lastTurn < 600) return;
    lastTurn = Date.now();
    const step = Math.abs(laneBoxes[1].x - laneBoxes[0].x);
    scroller?.scrollTo({ x: Math.max(0, scrollX + way * step), animated: true });
  };

  const end = (drop: boolean) => {
    clearTimeout(timer);
    if (lifted && drop && spot) move(lifted.id, spot.column, spot.before);
    lifted = null;
    setHeld(null);
    setOver(null);
  };

  return {
    /** where the card in the air is */
    at,
    /** the lanes' ScrollView: its ref, and its onScroll */
    scroller: (view: ScrollView | null) => {
      scroller = view;
    },
    onScroll: (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      scrollX = e.nativeEvent.contentOffset.x;
    },
    /** a lane's ref */
    lane: (id: ColumnId) => (view: View | null) => {
      if (view) lanes.set(id, view);
      else lanes.delete(id);
    },
    /** what a card's View needs: its ref, and the touches */
    card: (task: Task) => ({
      ref: (view: View | null) => {
        if (view) cards.set(task.id, { view, column: task.column });
        else if (cards.get(task.id)?.column === task.column) cards.delete(task.id);
      },
      onStartShouldSetResponder: () => true,
      onResponderGrant: ({ nativeEvent: { pageX, pageY } }: GestureResponderEvent) => {
        finger = { x: pageX, y: pageY };
        clearTimeout(timer);
        timer = setTimeout(() => void lift(task), HOLD);
      },
      onResponderMove: ({ nativeEvent: { pageX, pageY } }: GestureResponderEvent) => {
        if (!lifted) {
          // moved before it lifted: a swipe, not a hold
          if (Math.hypot(pageX - finger.x, pageY - finger.y) > 8) clearTimeout(timer);
          return;
        }
        finger = { x: pageX, y: pageY };
        if (measured) follow();
      },
      onResponderRelease: () => end(true),
      onResponderTerminate: () => end(false),
      // a card in the air isn't given up to a scroll
      onResponderTerminationRequest: () => !lifted,
    }),
  };
}

const measure = (view: View) =>
  new Promise<Box>((done) =>
    view.measureInWindow((x, y, width, height) => done({ x, y, width, height })),
  );
