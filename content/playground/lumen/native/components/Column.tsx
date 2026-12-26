import { View } from 'react-native';
import { clsx } from '@kbach/react-native';

/** The page's column, with room at its sides: as wide as a phone, in the middle of a tablet. */
export function Column({ className, children }: { className?: string; children: React.ReactNode }) {
  return <View className={clsx('w-full max-w-2xl self-center px-5', className)}>{children}</View>;
}
