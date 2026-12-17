import Svg, { Circle, Path } from 'react-native-svg';

import { useColours } from '@/theme/ThemeProvider';

const SMILE = 'M13 24c3.5 4.5 10.5 4.5 14 0';
const FROWN = 'M13 29c3.5-4.500 10.500-4.500 14 0';
const GRIN = 'M12 23a8 8 0 0 0 16 0z';
const FLAT = 'M14 26h12';

interface Mood {
  colour: `mood-${string}` & keyof ReturnType<typeof useColours>;
  mouth: string;
  isFilled?: boolean;
  /** Drawn in place of the two dots. */
  eyes?: string;
  brows?: string;
  hasTear?: boolean;
}

/** Each mood differs by its face as well as its colour. */
const MOODS = {
  mood_great: { colour: 'mood-great', mouth: GRIN, isFilled: true },
  mood_good: { colour: 'mood-good', mouth: SMILE },
  mood_okay: { colour: 'mood-okay', mouth: FLAT },
  mood_irritable: { colour: 'mood-irritable', mouth: 'M14 28l12-4' },
  mood_anxious: {
    colour: 'mood-anxious',
    mouth: 'M12 27c2-3 3.500-3 5.300 0s3.400 3 5.400 0 3.300-3 5.300 0',
  },
  mood_sad: { colour: 'mood-sad', mouth: FROWN },
  mood_angry: { colour: 'mood-angry', mouth: FROWN, brows: 'M9.500 10.500l6.500 3M30.500 10.500l-6.500 3' },
  mood_sensitive: { colour: 'mood-sensitive', mouth: 'M15 28c2.500-2.500 7.500-2.500 10 0', hasTear: true },
  mood_excited: {
    colour: 'mood-excited',
    mouth: GRIN,
    isFilled: true,
    eyes: 'M10 17.500l3.500-4 3.500 4M23 17.500l3.500-4 3.500 4',
  },
  mood_confident: {
    colour: 'mood-confident',
    mouth: 'M14 26c4 2.500 9 1 12-3',
    brows: 'M23 11.500c2-1.500 5-1.500 7 0',
  },
  mood_insecure: {
    colour: 'mood-insecure',
    mouth: 'M17 27.500h6',
    brows: 'M10 13l5.500-2.500M30 13l-5.500-2.500',
  },
  mood_grateful: {
    colour: 'mood-grateful',
    mouth: SMILE,
    eyes: 'M10.500 15.500c1.500 2 4.500 2 6 0M23.500 15.500c1.500 2 4.500 2 6 0',
  },
  mood_indifferent: { colour: 'mood-indifferent', mouth: FLAT, eyes: 'M10.500 16h6M23.500 16h6' },
} satisfies Record<string, Mood>;

export type MoodId = keyof typeof MOODS;
export const isMood = (id: string | null): id is MoodId => id !== null && id in MOODS;

/** Decorative. Whatever holds it carries the label. */
export function Face({ mood, size = 40 }: { mood: MoodId; size?: number }) {
  const colours = useColours();
  const { colour, mouth, isFilled, eyes, brows, hasTear }: Mood = MOODS[mood];
  const line = {
    stroke: colours.features,
    strokeWidth: 2.2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  } as const;
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <Circle cx={20} cy={20} r={20} fill={colours[colour]} />
      {eyes ? (
        <Path d={eyes} {...line} fill="none" />
      ) : (
        <>
          <Circle cx={13.5} cy={16} r={2} fill={colours.features} />
          <Circle cx={26.5} cy={16} r={2} fill={colours.features} />
        </>
      )}
      {brows && <Path d={brows} {...line} fill="none" />}
      {hasTear && (
        <Path
          d="M28 20.500c0 0-2.500 3-2.500 4.700a2.500 2.500 0 0 0 5 0c0-1.700-2.500-4.700-2.500-4.700z"
          fill={colours['mood-sad']}
        />
      )}
      <Path d={mouth} {...line} fill={isFilled ? colours.features : 'none'} />
    </Svg>
  );
}
