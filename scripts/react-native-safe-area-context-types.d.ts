// The playground's types for 'react-native-safe-area-context' (scripts/ts-files.mjs puts this file
// at /node_modules/react-native-safe-area-context/index.d.ts): the package's names, as its
// stand-in in the preview (nativeModule.ts) has them. Its views take ViewProps, so className too.
import type * as React from 'react';
import type { ViewProps } from 'react-native';

export interface EdgeInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}
export interface Metrics {
  insets: EdgeInsets;
  frame: Rect;
}
export type Edge = 'top' | 'right' | 'bottom' | 'left';
export type EdgeMode = 'off' | 'additive' | 'maximum';
export type EdgeRecord = Partial<Record<Edge, EdgeMode>>;

export interface SafeAreaProviderProps extends ViewProps {
  children?: React.ReactNode;
  initialMetrics?: Metrics | null;
  /** @deprecated */
  initialSafeAreaInsets?: EdgeInsets | null;
}
export interface SafeAreaViewProps extends ViewProps {
  edges?: readonly Edge[] | EdgeRecord;
  mode?: 'padding' | 'margin';
}

export function SafeAreaProvider(props: SafeAreaProviderProps): React.JSX.Element;
export const SafeAreaView: React.ForwardRefExoticComponent<SafeAreaViewProps & React.RefAttributes<unknown>>;
export const SafeAreaInsetsContext: React.Context<EdgeInsets | null>;
export const SafeAreaFrameContext: React.Context<Rect | null>;
export const SafeAreaConsumer: React.Consumer<EdgeInsets | null>;
export const initialWindowMetrics: Metrics | null;
export function useSafeAreaInsets(): EdgeInsets;
export function useSafeAreaFrame(): Rect;
/** @deprecated use useSafeAreaInsets */
export function useSafeArea(): EdgeInsets;
export function withSafeAreaInsets<T>(Component: React.ComponentType<T & { insets: EdgeInsets }>): React.ForwardRefExoticComponent<React.PropsWithoutRef<T> & React.RefAttributes<unknown>>;
