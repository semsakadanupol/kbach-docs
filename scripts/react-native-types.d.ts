// The playground's types for 'react-native' (scripts/ts-files.mjs puts this file at
// /node_modules/react-native/index.d.ts). The real package isn't installed here, and its types
// are large: this is the part a playground app uses: its components, with the prop interfaces
// @kbach/react-native adds className to, and the everyday APIs. Props it doesn't list are let
// through (the index signatures), so a real app's code never shows an error that isn't one.
import type * as React from 'react';

export type StyleProp<T> = T | readonly StyleProp<T>[] | null | undefined | false | '';
export type ViewStyle = { [key: string]: unknown };
export type TextStyle = ViewStyle;
export type ImageStyle = ViewStyle;
export type ColorValue = string;

export interface LayoutChangeEvent {
  nativeEvent: { layout: { x: number; y: number; width: number; height: number } };
}
export interface GestureResponderEvent {
  nativeEvent: { locationX: number; locationY: number; pageX: number; pageY: number; timestamp: number };
}

export interface ViewProps {
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
  testID?: string;
  accessibilityLabel?: string;
  accessibilityRole?: string;
  role?: string;
  onLayout?: (event: LayoutChangeEvent) => void;
  onStartShouldSetResponder?: (event: GestureResponderEvent) => boolean;
  onMoveShouldSetResponder?: (event: GestureResponderEvent) => boolean;
  onResponderGrant?: (event: GestureResponderEvent) => void;
  onResponderMove?: (event: GestureResponderEvent) => void;
  onResponderRelease?: (event: GestureResponderEvent) => void;
  onResponderTerminate?: (event: GestureResponderEvent) => void;
  onResponderTerminationRequest?: (event: GestureResponderEvent) => boolean;
  pointerEvents?: 'box-none' | 'none' | 'box-only' | 'auto';
  [prop: string]: unknown;
}
export interface TextProps {
  style?: StyleProp<TextStyle>;
  children?: React.ReactNode;
  numberOfLines?: number;
  selectable?: boolean;
  onPress?: (event: GestureResponderEvent) => void;
  testID?: string;
  [prop: string]: unknown;
}
export interface PressableStateCallbackType {
  pressed: boolean;
  hovered?: boolean;
  focused?: boolean;
}
export interface PressableProps extends Omit<ViewProps, 'children' | 'style'> {
  onLayout?: (event: LayoutChangeEvent) => void;
  onPress?: (event: GestureResponderEvent) => void;
  onLongPress?: (event: GestureResponderEvent) => void;
  onPressIn?: (event: GestureResponderEvent) => void;
  onPressOut?: (event: GestureResponderEvent) => void;
  disabled?: boolean;
  children?: React.ReactNode | ((state: PressableStateCallbackType) => React.ReactNode);
  style?: StyleProp<ViewStyle> | ((state: PressableStateCallbackType) => StyleProp<ViewStyle>);
}
export interface TouchableWithoutFeedbackProps extends ViewProps {
  onPress?: (event: GestureResponderEvent) => void;
  disabled?: boolean;
}
export interface TouchableOpacityProps extends TouchableWithoutFeedbackProps {
  activeOpacity?: number;
}
export interface TouchableHighlightProps extends TouchableWithoutFeedbackProps {
  underlayColor?: ColorValue;
}
export interface NativeScrollEvent {
  contentOffset: { x: number; y: number };
  contentSize: { width: number; height: number };
  layoutMeasurement: { width: number; height: number };
}
export interface NativeSyntheticEvent<T> {
  nativeEvent: T;
}
export interface ScrollViewProps extends ViewProps {
  horizontal?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;
  showsHorizontalScrollIndicator?: boolean;
  showsVerticalScrollIndicator?: boolean;
  pagingEnabled?: boolean;
  snapToInterval?: number;
  decelerationRate?: 'fast' | 'normal' | number;
  scrollEventThrottle?: number;
  scrollEnabled?: boolean;
  onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
}
export interface TextInputProps extends TextProps {
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  placeholderTextColor?: ColorValue;
  onChangeText?: (text: string) => void;
  onSubmitEditing?: () => void;
  secureTextEntry?: boolean;
  multiline?: boolean;
  keyboardType?: string;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
}
export interface ImageProps extends ViewProps {
  source: { uri: string } | number;
  resizeMode?: 'cover' | 'contain' | 'stretch' | 'repeat' | 'center';
  style?: StyleProp<ImageStyle>;
}
export interface ImageBackgroundProps extends ImageProps {
  imageStyle?: StyleProp<ImageStyle>;
}
export interface SwitchProps extends ViewProps {
  value?: boolean;
  onValueChange?: (value: boolean) => void;
  disabled?: boolean;
  trackColor?: { false?: ColorValue; true?: ColorValue };
  thumbColor?: ColorValue;
}
export interface ActivityIndicatorProps extends ViewProps {
  size?: 'small' | 'large' | number;
  color?: ColorValue;
}
export interface KeyboardAvoidingViewProps extends ViewProps {
  behavior?: 'height' | 'position' | 'padding';
  contentContainerStyle?: StyleProp<ViewStyle>;
}
export interface ListRenderItemInfo<ItemT> {
  item: ItemT;
  index: number;
}
export interface FlatListProps<ItemT> extends ScrollViewProps {
  data: readonly ItemT[] | null | undefined;
  renderItem: (info: ListRenderItemInfo<ItemT>) => React.ReactElement | null;
  keyExtractor?: (item: ItemT, index: number) => string;
  numColumns?: number;
  columnWrapperStyle?: StyleProp<ViewStyle>;
  ItemSeparatorComponent?: React.ComponentType<unknown> | null;
  ListHeaderComponent?: React.ReactElement | React.ComponentType<unknown> | null;
  ListEmptyComponent?: React.ReactElement | React.ComponentType<unknown> | null;
}
export interface SectionListProps<ItemT, SectionT = { title?: string; data: readonly ItemT[] }> extends ScrollViewProps {
  sections: readonly (SectionT & { data: readonly ItemT[] })[];
  renderItem: (info: ListRenderItemInfo<ItemT> & { section: SectionT }) => React.ReactElement | null;
  renderSectionHeader?: (info: { section: SectionT }) => React.ReactElement | null;
  keyExtractor?: (item: ItemT, index: number) => string;
}
export interface ModalProps extends ViewProps {
  visible?: boolean;
  transparent?: boolean;
  animationType?: 'none' | 'slide' | 'fade';
  onRequestClose?: () => void;
}

export const View: React.ComponentType<ViewProps>;
export const Text: React.ComponentType<TextProps>;
export const Pressable: React.ComponentType<PressableProps>;
export const TouchableOpacity: React.ComponentType<TouchableOpacityProps>;
export const TouchableHighlight: React.ComponentType<TouchableHighlightProps>;
export const TouchableWithoutFeedback: React.ComponentType<TouchableWithoutFeedbackProps>;
export const ScrollView: React.ComponentType<ScrollViewProps>;
export const TextInput: React.ComponentType<TextInputProps>;
export const Image: React.ComponentType<ImageProps>;
export const ImageBackground: React.ComponentType<ImageBackgroundProps>;
export const Switch: React.ComponentType<SwitchProps>;
export const ActivityIndicator: React.ComponentType<ActivityIndicatorProps>;
export const SafeAreaView: React.ComponentType<ViewProps>;
export const KeyboardAvoidingView: React.ComponentType<KeyboardAvoidingViewProps>;
export const Modal: React.ComponentType<ModalProps>;
/** The phone's status bar: its icons dark or light. */
export const StatusBar: React.ComponentType<{ barStyle?: 'default' | 'light-content' | 'dark-content'; hidden?: boolean; animated?: boolean; backgroundColor?: string; translucent?: boolean }>;
export function FlatList<ItemT>(props: FlatListProps<ItemT>): React.ReactElement;
export function SectionList<ItemT, SectionT = { title?: string; data: readonly ItemT[] }>(props: SectionListProps<ItemT, SectionT>): React.ReactElement;

export const StyleSheet: {
  create<T extends { [name: string]: ViewStyle }>(styles: T): T;
  flatten(style: StyleProp<ViewStyle>): ViewStyle;
  hairlineWidth: number;
  absoluteFill: ViewStyle;
};
export const Platform: {
  OS: 'ios' | 'android' | 'web';
  select<T>(choices: { ios?: T; android?: T; web?: T; native?: T; default?: T }): T;
};
export const Dimensions: {
  get(dim: 'window' | 'screen'): { width: number; height: number; scale: number; fontScale: number };
};
export const Alert: {
  alert(title: string, message?: string, buttons?: { text?: string; onPress?: () => void; style?: 'default' | 'cancel' | 'destructive' }[]): void;
};
export const Linking: { openURL(url: string): Promise<void> };
export const Keyboard: { dismiss(): void };
export const Appearance: { getColorScheme(): 'light' | 'dark' | null };
export function useColorScheme(): 'light' | 'dark' | null;
export function useWindowDimensions(): { width: number; height: number; scale: number; fontScale: number };

/** What a ref on a View gives. */
export interface View {
  measureInWindow(callback: (x: number, y: number, width: number, height: number) => void): void;
}

/** What a ref on a ScrollView gives. */
export interface ScrollView {
  scrollTo(options: { x?: number; y?: number; animated?: boolean }): void;
  scrollToEnd(options?: { animated?: boolean }): void;
}

export namespace Animated {
  interface InterpolationConfig {
    inputRange: number[];
    outputRange: number[] | string[];
    extrapolate?: 'extend' | 'clamp' | 'identity';
    easing?: (t: number) => number;
  }
  interface AnimatedNode {
    interpolate(config: InterpolationConfig): AnimatedNode;
  }
  class Value implements AnimatedNode {
    constructor(value: number);
    setValue(value: number): void;
    setOffset(offset: number): void;
    flattenOffset(): void;
    interpolate(config: InterpolationConfig): AnimatedNode;
    addListener(callback: (state: { value: number }) => void): string;
    removeListener(id: string): void;
    removeAllListeners(): void;
    stopAnimation(callback?: (value: number) => void): void;
  }
  class ValueXY {
    constructor(value?: { x: number; y: number });
    x: Value;
    y: Value;
    setValue(value: { x: number; y: number }): void;
    getTranslateTransform(): { [key: string]: Value }[];
  }
  interface CompositeAnimation {
    start(callback?: (result: { finished: boolean }) => void): void;
    stop(): void;
    reset(): void;
  }
  interface TimingConfig {
    toValue: number;
    duration?: number;
    delay?: number;
    easing?: (t: number) => number;
    useNativeDriver: boolean;
  }
  interface SpringConfig {
    toValue: number;
    delay?: number;
    friction?: number;
    tension?: number;
    speed?: number;
    bounciness?: number;
    damping?: number;
    stiffness?: number;
    mass?: number;
    useNativeDriver: boolean;
  }
  function timing(value: Value, config: TimingConfig): CompositeAnimation;
  function spring(value: Value, config: SpringConfig): CompositeAnimation;
  function delay(ms: number): CompositeAnimation;
  function sequence(animations: CompositeAnimation[]): CompositeAnimation;
  function parallel(animations: CompositeAnimation[]): CompositeAnimation;
  function stagger(ms: number, animations: CompositeAnimation[]): CompositeAnimation;
  function loop(animation: CompositeAnimation, config?: { iterations?: number }): CompositeAnimation;
  function add(a: AnimatedNode, b: AnimatedNode | number): AnimatedNode;
  function multiply(a: AnimatedNode, b: AnimatedNode | number): AnimatedNode;
  function createAnimatedComponent<P>(component: React.ComponentType<P>): React.ComponentType<{ [K in keyof P]: P[K] | AnimatedNode }>;
  const View: React.ComponentType<ViewProps>;
  const Text: React.ComponentType<TextProps>;
  const Image: React.ComponentType<ViewProps>;
  const ScrollView: React.ComponentType<ScrollViewProps>;
}
export const Easing: {
  linear(t: number): number;
  ease(t: number): number;
  quad(t: number): number;
  cubic(t: number): number;
  sin(t: number): number;
  exp(t: number): number;
  in(easing: (t: number) => number): (t: number) => number;
  out(easing: (t: number) => number): (t: number) => number;
  inOut(easing: (t: number) => number): (t: number) => number;
  back(overshoot?: number): (t: number) => number;
  bezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number;
};
export const BackHandler: {
  addEventListener(event: 'hardwareBackPress', handler: () => boolean): { remove(): void };
};
export const AccessibilityInfo: {
  isReduceMotionEnabled(): Promise<boolean>;
  addEventListener(event: 'reduceMotionChanged', handler: (on: boolean) => void): { remove(): void };
};
