// The playground's types for 'react-native-svg' (scripts/ts-files.mjs puts this file at
// /node_modules/react-native-svg/index.d.ts): the elements its stand-in in the preview
// (iconsModule.ts) draws, each taking SVG's attributes in camelCase.
import type * as React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

type NumberProp = string | number;
export interface CommonProps {
  children?: React.ReactNode;
  fill?: string;
  fillOpacity?: NumberProp;
  stroke?: string;
  strokeWidth?: NumberProp;
  strokeOpacity?: NumberProp;
  strokeLinecap?: 'butt' | 'round' | 'square';
  strokeLinejoin?: 'miter' | 'round' | 'bevel';
  strokeDasharray?: string | NumberProp[];
  strokeDashoffset?: NumberProp;
  clipPath?: string;
  mask?: string;
  strokeDashoffset?: NumberProp;
  clipPath?: string;
  mask?: string;
  opacity?: NumberProp;
  transform?: string | number[];
  color?: string;
  testID?: string;
}
export interface SvgProps extends CommonProps {
  width?: NumberProp;
  height?: NumberProp;
  viewBox?: string;
  preserveAspectRatio?: string;
  preserveAspectRatio?: string;
  style?: StyleProp<ViewStyle>;
  className?: string;
  accessible?: boolean;
  accessibilityLabel?: string;
}
type El<P> = React.ComponentType<CommonProps & P>;

declare const Svg: React.ComponentType<SvgProps>;
export default Svg;
export { Svg };
export const G: El<{ x?: NumberProp; y?: NumberProp }>;
export const Path: El<{ d: string }>;
export const Circle: El<{ cx?: NumberProp; cy?: NumberProp; r?: NumberProp }>;
export const Ellipse: El<{ cx?: NumberProp; cy?: NumberProp; rx?: NumberProp; ry?: NumberProp }>;
export const Rect: El<{ x?: NumberProp; y?: NumberProp; width?: NumberProp; height?: NumberProp; rx?: NumberProp; ry?: NumberProp }>;
export const Line: El<{ x1?: NumberProp; y1?: NumberProp; x2?: NumberProp; y2?: NumberProp }>;
export const Polyline: El<{ points?: string }>;
export const Polygon: El<{ points?: string }>;
export const Text: El<{ x?: NumberProp; y?: NumberProp; fontSize?: NumberProp; fontWeight?: NumberProp; fontFamily?: string; letterSpacing?: NumberProp; textAnchor?: 'start' | 'middle' | 'end' }>;
export const TSpan: El<{ x?: NumberProp; y?: NumberProp }>;
export const Defs: El<object>;
export const Use: El<{ href?: string; x?: NumberProp; y?: NumberProp }>;
export const LinearGradient: El<{ id: string; gradientUnits?: 'userSpaceOnUse' | 'objectBoundingBox'; gradientUnits?: 'userSpaceOnUse' | 'objectBoundingBox'; x1?: NumberProp; y1?: NumberProp; x2?: NumberProp; y2?: NumberProp }>;
export const RadialGradient: El<{ id: string; gradientUnits?: 'userSpaceOnUse' | 'objectBoundingBox'; gradientUnits?: 'userSpaceOnUse' | 'objectBoundingBox'; cx?: NumberProp; cy?: NumberProp; r?: NumberProp }>;
export const Stop: El<{ offset?: NumberProp; stopColor?: string; stopOpacity?: NumberProp }>;
export const ClipPath: El<{ id: string }>;
export const Mask: El<{ id: string }>;
