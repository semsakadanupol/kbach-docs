import { useState } from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { clsx } from '@kbach/react-native';
import { Icon } from '@kbach/icons/react-native';
import { Appear } from './Appear';
import { Field } from './Field';

/**
 * The contact form. A field says what's wrong only once the reader has left it, or tried to send;
 * sending swaps the fields for a thank-you.
 */
export function ContactForm() {
  const phone = useWindowDimensions().width < 640;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [about, setAbout] = useState('');
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);
  const nameOk = name.trim().length > 1;
  const emailOk = /^\S+@\S+\.\S+$/.test(email.trim());
  const stopped = tried && !(nameOk && emailOk);

  return (
    <View className="px-6 pb-24">
      <View className="gap-12 rounded-[32px] bg-white p-8 shadow-lg sm:p-14 lg:flex-row dark:bg-seam/40">
        <View className="lg:flex-1">
          <Text className="kicker">Contact</Text>
          <Text className="title mt-3">{'Tell us about the\u00a0place.'}</Text>
          <Text className="mt-4 max-w-sm font-sans text-base leading-6 text-ash">
            A site, a sketch, a feeling about light. We answer every letter within a week.
          </Text>
        </View>
        {sent ? (
          <Appear className="lg:flex-[1.2] lg:self-center">
            <Text className="font-serif-light text-4xl leading-10 text-ink">
              Thank you,{' '}
              <Text className="font-serif-italic text-clay">{name.trim().split(' ')[0]}</Text>.
              We’ll write back within a week.
            </Text>
          </Appear>
        ) : (
          <View className="gap-6 lg:flex-[1.2]">
            <Field
              label="Your name"
              value={name}
              onChange={setName}
              placeholder="Ana Lopes"
              problem={nameOk ? '' : 'Tell us what to call you.'}
              show={tried}
            />
            <Field
              label="Email"
              value={email}
              onChange={setEmail}
              placeholder="ana@example.com"
              email
              problem={emailOk ? '' : "That doesn't look like an email address."}
              show={tried}
            />
            <Field
              label="The project"
              value={about}
              onChange={setAbout}
              placeholder="A house by the sea, about 200 m²…"
              lines={phone ? 2 : 1}
            />
            <Pressable
              onPress={() => (nameOk && emailOk ? setSent(true) : setTried(true))}
              className={clsx(
                'h-[52px] flex-row items-center gap-3 self-start rounded-full bg-ink px-7 active:scale-95',
                stopped && 'opacity-40',
              )}
            >
              <Text className="font-sans-semibold text-base leading-6 text-bone">Send</Text>
              <Icon name="arrow-right" className="size-4 text-bone" />
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}
