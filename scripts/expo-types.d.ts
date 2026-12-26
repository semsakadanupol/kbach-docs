// The playground's types for the Expo packages its preview has (src/playground/expoModules.ts), as
// the packages' own have them. scripts/ts-files.mjs puts each part at /node_modules/<name>/index.d.ts:
// a part starts at its "// --- name" line.

// --- expo-linear-gradient
import type * as React from 'react';
import type { ViewProps } from 'react-native';

export type LinearGradientPoint = { x: number; y: number } | [x: number, y: number];
export interface LinearGradientProps extends ViewProps {
  colors: readonly [string, string, ...string[]];
  locations?: readonly [number, number, ...number[]] | null;
  start?: LinearGradientPoint | null;
  end?: LinearGradientPoint | null;
  dither?: boolean;
  className?: string;
}
export const LinearGradient: React.ComponentType<LinearGradientProps>;

// --- expo-blur
import type * as React from 'react';
import type { ViewProps } from 'react-native';

export type BlurTint = 'light' | 'dark' | 'default';
export interface BlurViewProps extends ViewProps {
  intensity?: number;
  tint?: BlurTint;
  className?: string;
}
export const BlurView: React.ComponentType<BlurViewProps>;

// --- @react-native-masked-view/masked-view
import type * as React from 'react';
import type { ViewProps } from 'react-native';

export interface MaskedViewProps extends ViewProps {
  maskElement: React.ReactElement;
  className?: string;
}
declare const MaskedView: React.ComponentType<MaskedViewProps>;
export default MaskedView;

// --- expo-font
export type FontSource = string | number | { uri?: string; default?: string } | object;
export function loadAsync(fonts: string | Record<string, FontSource>, source?: FontSource): Promise<void>;
export function isLoaded(name: string): boolean;
export function isLoading(name: string): boolean;
export function getLoadedFonts(): string[];
export function useFonts(fonts: string | Record<string, FontSource>): [loaded: boolean, error: Error | null];
