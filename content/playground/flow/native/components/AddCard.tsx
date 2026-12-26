import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useColors } from '@kbach/react-native';
import { Icon } from '@kbach/icons/react-native';
import type { ColumnId } from '../lib/board';
import { Appear } from './Appear';

/** "Add a card", with a plus, that opens into a small form, at the foot of a lane. */
export function AddCard({
  column,
  onAdd,
}: {
  column: ColumnId;
  onAdd: (column: ColumnId, title: string) => void;
}) {
  const muted = useColors().get('muted');
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const add = () => {
    if (title.trim()) onAdd(column, title.trim());
    setTitle('');
  };
  if (!open)
    return (
      <Pressable
        onPress={() => setOpen(true)}
        className="h-11 flex-row items-center gap-2 rounded-xl px-3 active:bg-sheet"
      >
        <Icon name="plus" className="size-4 text-muted" />
        <Text className="font-sans text-sm leading-5 text-muted">Add a card</Text>
      </Pressable>
    );
  return (
    <Appear from={-10}>
      {/* (the soft ring round the form) */}
      <View className="-m-1 rounded-2xl bg-accent/15 p-1">
        <View className="rounded-xl border border-accent bg-sheet p-2">
          <TextInput
            autoFocus
            value={title}
            onChangeText={setTitle}
            onSubmitEditing={add}
            submitBehavior="submit"
            placeholder="What needs doing?"
            placeholderTextColor={muted}
            className="h-14 px-1.5 font-sans text-sm text-ink"
          />
          <View className="mt-1 flex-row items-center gap-2">
            <Pressable
              onPress={add}
              className="h-11 justify-center rounded-lg bg-accent px-3 active:scale-95"
            >
              <Text className="font-sans-semibold text-xs leading-4 text-white dark:text-black">
                Add card
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setOpen(false)}
              className="h-11 justify-center rounded-lg px-2 active:bg-lane"
            >
              <Text className="small">Cancel</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Appear>
  );
}
