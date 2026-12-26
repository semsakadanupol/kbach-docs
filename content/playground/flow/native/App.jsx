import { Animated, ScrollView, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';
import { COLUMNS } from './lib/board';
import { useBoard } from './hooks/useBoard';
import { useCardDrag } from './hooks/useCardDrag';
import { Appear } from './components/Appear';
import { Card } from './components/Card';
import { Column } from './components/Column';
import { Toolbar } from './components/Toolbar';

// Flow: a project board. The cards and every change to them are in lib/board.ts (a reducer);
// hooks/useBoard.ts keeps them with the filter, hooks/useCardDrag.ts lets a finger carry one; each
// part of the screen is a component in components/. Colors like bg-lane and text-muted, and the
// fonts, come from kbach.config.js; the colors follow the phone's dark mode by themselves.
export default function App() {
  const [ready] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });
  return (
    <SafeAreaProvider>
      <View className="flex-1 bg-paper">{ready && <LaunchBoard />}</View>
    </SafeAreaProvider>
  );
}

function LaunchBoard() {
  const board = useBoard();
  const drag = useCardDrag(board);
  const { at, held, scroller, onScroll } = drag;
  return (
    <>
      <SafeAreaView edges={['top', 'left', 'right']} className="flex-1">
        {/* (while a card is held, the screen stays still under it) */}
        <ScrollView keyboardShouldPersistTaps="handled" scrollEnabled={!held}>
          <SafeAreaView edges={['bottom']}>
            <Toolbar board={board} />
            <ScrollView
              ref={scroller}
              horizontal
              scrollEnabled={!held}
              keyboardShouldPersistTaps="handled"
              onScroll={onScroll}
              scrollEventThrottle={16}
            >
              <View className="flex-row items-start gap-4 p-6">
                {COLUMNS.map((c, i) => (
                  <Appear key={c.id} delay={i * 75}>
                    <Column id={c.id} title={c.title} board={board} drag={drag} />
                  </Appear>
                ))}
              </View>
            </ScrollView>
          </SafeAreaView>
        </ScrollView>
      </SafeAreaView>
      {/* the card in the air, above everything */}
      {held && (
        <View pointerEvents="none" className="absolute inset-0 overflow-hidden">
          <Animated.View
            style={{
              width: held.width,
              transform: [...at.getTranslateTransform(), { rotate: '2deg' }],
            }}
            className="absolute top-0 left-0"
          >
            <Card task={held.task} className="border-accent/40 shadow-xl" />
          </Animated.View>
        </View>
      )}
    </>
  );
}
