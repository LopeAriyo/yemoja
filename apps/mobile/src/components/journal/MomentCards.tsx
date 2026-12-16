import type { Moment, MomentCard } from '@yemoja/contract';
import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';

import { Glyph } from '@/components/ui/Glyph';
import type { GlyphName } from '@/components/ui/glyphs';
import { useColours } from '@/theme/ThemeProvider';

const RAYS = Array.from({ length: 12 }, (_, index) => index * 30);

/**
 * One flat colour, the page's own, on a card in the opposite blue. The covers sit
 * top left and run off the corner. Every other journal's is bottom right.
 */
export function MomentCover({ id }: { id: Moment }) {
  const colour = useColours().page;
  return (
    <View className="absolute left-0 top-0">
      <Svg width={140} height={108} viewBox="0 0 140 108" aria-hidden>
        {id === 'morning' ? (
          <>
            <Circle cx={42} cy={38} r={30} fill={colour} />
            {RAYS.map((angle) => (
              <G key={angle} transform={`rotate(${angle} 42 38)`}>
                <Path d="M42 -2v-12" stroke={colour} strokeWidth={6} strokeLinecap="round" fill="none" />
              </G>
            ))}
          </>
        ) : (
          <>
            <Path d="M52 8a36 36 0 1 0 28 56A32 32 0 0 1 52 8z" fill={colour} />
            <Path d="M98 14l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={colour} />
            <Path d="M84 36l2 4.500 4.500 2-4.500 2-2 4.500-2-4.500-4.500-2 4.500-2z" fill={colour} />
            <Path d="M118 46l2 4.500 4.500 2-4.500 2-2 4.500-2-4.500-4.500-2 4.500-2z" fill={colour} />
          </>
        )}
      </Svg>
    </View>
  );
}

interface WayInProps {
  glyph: GlyphName;
  hint: string;
  onPress: () => void;
}

function WayIn({ glyph, hint, onPress }: WayInProps) {
  const colours = useColours();
  return (
    <Pressable
      role="button"
      aria-label={hint}
      onPress={onPress}
      className="h-12 w-12 items-center justify-center rounded-full bg-page active:opacity-70">
      <Glyph name={glyph} size={24} color={colours.ink} />
    </Pressable>
  );
}

function MomentTile({ card }: { card: MomentCard }) {
  const { id, question, entryId, journalId } = card;
  const router = useRouter();
  const colours = useColours();
  const params = { journalId, moment: id };

  return (
    <View className="min-h-[248px] flex-1 justify-end gap-4 overflow-hidden rounded-3xl bg-primary p-4 pt-28">
      <MomentCover id={id} />
      <Text role="heading" aria-level={2} className="type-h3 flex-1 text-on-primary">
        {question}
      </Text>
      {entryId ? (
        <Pressable
          role="button"
          aria-label={`${question} Logged. Open it`}
          onPress={() => router.push({ pathname: '/entry', params: { id: entryId } })}
          className="h-12 flex-row items-center gap-2 self-start rounded-full bg-page px-4 active:opacity-70">
          <Glyph name="tick" size={22} color={colours.ink} />
          <Text className="type-small-strong text-ink">Logged</Text>
        </Pressable>
      ) : (
        <View className="flex-row gap-3">
          <WayIn
            glyph="keyboard"
            hint={`${question} Type it`}
            onPress={() => router.push({ pathname: '/entry', params })}
          />
          <WayIn
            glyph="mic"
            hint={`${question} Say it`}
            onPress={() => router.push({ pathname: '/voice', params })}
          />
        </View>
      )}
    </View>
  );
}

export function MomentCards({ cards }: { cards: MomentCard[] }) {
  return (
    <View className="flex-row gap-3">
      {cards.map((card) => (
        <MomentTile key={card.id} card={card} />
      ))}
    </View>
  );
}
