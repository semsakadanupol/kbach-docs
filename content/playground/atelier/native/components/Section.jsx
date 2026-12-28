import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { clsx } from '@kbach/react-native';

/** Where a part starts on the screen's long page, and how tall it is. */

/**
 * A part of the screen. Its color reaches the screen's edges, under a turned phone's camera; what's
 * in it keeps clear of them, and stops growing on a very wide one.
 */
export function Section({ part, onPlace, className, children }) {
  return (
    <View
      onLayout={(e) => part && onPlace?.(part, e.nativeEvent.layout)}
      className={clsx('bg-bone', className)}
    >
      <SafeAreaView edges={['left', 'right']}>
        <View className="w-full max-w-7xl self-center">{children}</View>
      </SafeAreaView>
    </View>
  );
}
