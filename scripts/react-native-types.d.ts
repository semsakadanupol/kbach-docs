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
