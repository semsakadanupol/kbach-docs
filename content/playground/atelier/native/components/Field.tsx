import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { clsx, useColors } from '@kbach/react-native';

/**
 * An input with its label, a line under it, and its problem in words. The line is in the accent
 * color while you type; the problem shows once the field was left (or show, when sending was tried).
 */
export function Field({
  label,
  value,
  onChange,
  placeholder,
  email,
  lines = 1,
  problem = '',
  show,
}: {
  label: string;
  value: string;
  onChange: (text: string) => void;
  placeholder: string;
  email?: boolean;
  lines?: number;
  problem?: string;
  show?: boolean;
}) {
  const colors = useColors();
  const [focused, setFocused] = useState(false);
  const [left, setLeft] = useState(false);
  const wrong = problem !== '' && !focused && (left || !!show);
  return (
    <View>
      <Text className="font-sans-semibold text-sm leading-[22px] text-ink">{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          setLeft(value !== '');
        }}
        placeholder={placeholder}
        placeholderTextColor={colors.get('ash/50')}
        keyboardType={email ? 'email-address' : 'default'}
        autoCapitalize={email ? 'none' : 'sentences'}
        aria-label={label}
        multiline={lines > 1}
        className={clsx(
          lines > 1 ? 'h-[74px]' : 'h-[46px]',
          'mt-2 border-b-2 font-sans text-lg text-ink',
          focused ? 'border-clay' : wrong ? 'border-rose-6' : 'border-seam',
        )}
      />
      {wrong && (
        <Text className="mt-1 font-sans text-sm leading-5 text-rose-7 dark:text-rose-4">
          {problem}
        </Text>
      )}
    </View>
  );
}
