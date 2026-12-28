import { Pressable, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { useTheme } from '@kbach/react-native';
import type { Project } from '../data/projects';
import { Building } from './Building';

/** One project: its building, its kind, and where and when, as tall as the box it's in. */
export function ProjectCard({ project }: { project: Project }) {
  const { title, place, year, kind, shape, sky } = project;
  const { isDark } = useTheme();
  return (
    <Pressable className="h-full active:opacity-80">
      <View className="min-h-64 flex-1 items-start overflow-hidden rounded-[20px] p-4">
        <Building shape={shape} sky={sky} />
        <BlurView
          intensity={40}
          tint={isDark ? 'dark' : 'light'}
          className="overflow-hidden rounded-full bg-bone/85 px-3 py-1"
        >
          <Text className="font-sans-semibold text-xs leading-4 text-ink capitalize">{kind}</Text>
        </BlurView>
      </View>
      <View className="mt-4 flex-row items-baseline justify-between gap-4">
        <Text className="flex-1 font-serif text-2xl leading-8 text-ink">{title}</Text>
        <Text className="small">
          {place}, {year}
        </Text>
      </View>
    </Pressable>
  );
}
