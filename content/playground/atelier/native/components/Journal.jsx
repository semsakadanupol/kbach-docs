import { Pressable, ScrollView, Text, View } from 'react-native';
import { clsx } from '@kbach/react-native';
import { JOURNAL } from '../data/studio';

/** The journal, in a row to swipe: it stops at each card (320 wide, 24 apart). */
export function Journal() {
  return (
    <View className="py-24">
      <Text className="title px-6">{'From the\njournal'}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={344}
        decelerationRate="fast"
        className="mt-10"
      >
        <View className="flex-row gap-6 px-6 pb-6">
          {JOURNAL.map((post) => (
            <Pressable
              key={post.title}
              className={clsx(
                'w-80 rounded-3xl border p-7 active:opacity-70',
                post.accent ? 'border-clay bg-clay' : 'border-seam',
              )}
            >
              <Text className={clsx('kicker', post.accent && 'text-white/80')}>{post.kicker}</Text>
              <Text
                className={clsx(
                  'mt-4 font-serif text-2xl leading-[33px]',
                  post.accent ? 'text-white' : 'text-ink',
                )}
              >
                {post.title}
              </Text>
              <Text className={clsx('small mt-6', post.accent && 'text-white/80')}>
                {post.date}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
