import { Text, View } from 'react-native';
import MaskedView from '@react-native-masked-view/masked-view';
import { LinearGradient } from 'expo-linear-gradient';
import { Marquee } from './Marquee';

/** Names scrolling past, fading at both edges. */
export function Teams() {
  return (
    <View className="pb-24">
      <Text className="text-center font-sans text-sm leading-5 text-soft">
        Writers at these teams think in Aurora
      </Text>
      <View className="mt-6">
        <MaskedView
          maskElement={
            // (what's solid here shows, what's clear doesn't)
            <LinearGradient
              colors={['transparent', 'black', 'black', 'transparent']}
              locations={[0, 0.1, 0.9, 1]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              className="h-8"
            />
          }
        >
          <Marquee seconds={38}>
            <Names />
          </Marquee>
        </MaskedView>
      </View>
    </View>
  );
}

function Names() {
  return (
    <View className="flex-row gap-16 pr-16">
      <Text className="font-sans-semibold text-2xl leading-8 text-soft/70">Northwind</Text>
      <Text className="font-display-italic text-2xl leading-8 text-soft/70">Halcyon</Text>
      <Text className="font-sans-semibold text-2xl leading-8 tracking-[7px] text-soft/70 uppercase">
        Ferrous
      </Text>
      <Text className="font-sans-semibold text-2xl leading-8 text-soft/70">Pinecone</Text>
      <Text className="font-display text-2xl leading-8 text-soft/70">Quill &amp; Co</Text>
      <Text className="font-sans-medium text-2xl leading-8 text-soft/70">lumen.io</Text>
      <Text className="font-sans-semibold text-2xl leading-8 text-soft/70">Brightwater</Text>
      <Text className="font-display-italic text-2xl leading-8 text-soft/70">Saltmarsh</Text>
    </View>
  );
}
