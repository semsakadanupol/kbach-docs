import { Pressable, Text, View } from 'react-native';
import { clsx } from '@kbach/react-native';
import { Icon } from '@kbach/icons/react-native';

/** An ingredient to tick off while shopping or cooking. */
export function IngredientRow({
  name,
  amount,
  checked,
  onToggle,
}: {
  name: string;
  amount: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <Pressable
      onPress={onToggle}
      role="checkbox"
      aria-checked={checked}
      aria-label={name + ', ' + amount}
      className="min-h-12 flex-row items-center gap-3 py-2 active:opacity-60"
    >
      <View
        className={clsx(
          'size-6 items-center justify-center rounded-lg border-2',
          checked ? 'border-basil bg-basil' : 'border-crumb',
        )}
      >
        {checked && (
          <Icon name="check" variant="solid" className="size-3.5 text-white dark:text-black" />
        )}
      </View>
      <Text
        className={clsx(
          'flex-1 font-sans-semibold text-base leading-6',
          checked ? 'text-dim line-through' : 'text-ink',
        )}
      >
        {name}
      </Text>
      <Text
        className={clsx(
          'font-sans-heavy text-base leading-6',
          checked ? 'text-dim line-through' : 'text-ink',
        )}
      >
        {amount}
      </Text>
    </Pressable>
  );
}
