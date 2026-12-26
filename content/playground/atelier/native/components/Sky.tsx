import { LinearGradient } from 'expo-linear-gradient';
import { useColors, useTheme } from '@kbach/react-native';
import type { Sky as Time } from '../data/projects';

// each time of day from the top down, by the colors' names in Kbach: in light mode, then in dark
const LIGHT: Record<Time, [string, string, ...string[]]> = {
  dawn: ['rose-2', 'amber-2', 'orange-3'],
  day: ['sky-3', 'sky-1'],
  dusk: ['violet-4', 'rose-3', 'amber-3'],
  night: ['indigo-11', 'violet-9'],
};
const DARK: Record<Time, [string, string, ...string[]]> = {
  dawn: ['rose-9', 'amber-9', 'orange-8'],
  day: ['sky-9', 'sky-11'],
  dusk: ['violet-10', 'rose-9', 'amber-8'],
  night: ['indigo-11', 'violet-9'],
};

/** The light of a time of day, filling the box it's in. */
export function Sky({ time }: { time: Time }) {
  const { isDark } = useTheme();
  const colors = useColors();
  const [top, next, ...rest] = (isDark ? DARK : LIGHT)[time].map(colors.get);
  return <LinearGradient colors={[top, next, ...rest]} className="absolute inset-0" />;
}
