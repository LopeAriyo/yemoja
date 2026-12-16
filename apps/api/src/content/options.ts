import type { Measure, Option, OptionGroup } from '@yemoja/contract';

/**
 * Everything a journal can offer, with the words people use for it. These are
 * things to log, not diagnoses. Sources are in docs/clinical-sources.md and
 * still need Lope's review. Anything the period tracker records, such as heavy
 * bleeding or a missed period, is left out so it is only ever logged once.
 */
interface OptionSource extends Option {
  /** The full name, for when the group's heading is not there to explain it. */
  name: string;
  /** Lower case. Longer phrases win over shorter ones. */
  words: string[];
  /** Whether this can form a pattern. Good moods and meals should not. */
  isSymptom: boolean;
}

interface MeasureSource extends Measure {
  describe: (value: number) => string;
  /** Finds the number in a voice note. */
  spoken: RegExp;
}

interface GroupSource extends Omit<OptionGroup, 'options' | 'measure'> {
  options: OptionSource[];
  measure?: MeasureSource;
}

const choice = (id: string, label: string) => ({ id, label });

const SEVERITY = {
  id: 'severity',
  label: 'How bad is it?',
  choices: [choice('mild', 'Mild'), choice('moderate', 'Moderate'), choice('severe', 'Severe')],
};
const DURATION = {
  id: 'duration',
  label: 'How long for?',
  choices: [
    choice('short', 'Under 20 mins'),
    choice('medium', '20 to 45 mins'),
    choice('long', 'Over 45 mins'),
  ],
};
const AMOUNT = {
  id: 'amount',
  label: 'How much?',
  choices: [choice('little', 'A little'), choice('some', 'Some'), choice('lots', 'A lot')],
};
const REMOVAL = {
  id: 'method',
  label: 'How did you remove it?',
  choices: [
    choice('waxing', 'Waxing'),
    choice('threading', 'Threading'),
    choice('shaving', 'Shaving'),
    choice('plucking', 'Plucking'),
    choice('cream', 'Hair removal cream'),
    choice('laser', 'Laser'),
    choice('none', 'Left it'),
  ],
};
const RESULT = {
  id: 'result',
  label: 'Result',
  choices: [choice('positive', 'Positive'), choice('negative', 'Negative'), choice('waiting', 'Waiting')],
};

type Extras = Partial<Pick<OptionSource, 'name' | 'details' | 'isExclusive'>>;

const habit = (id: string, label: string, words: string[], extras: Extras = {}): OptionSource => ({
  id,
  label,
  words,
  name: label,
  details: [],
  isExclusive: false,
  ...extras,
  isSymptom: false,
});
const symptom = (id: string, label: string, words: string[], extras: Extras = {}): OptionSource => ({
  ...habit(id, label, words, { details: [SEVERITY], ...extras }),
  isSymptom: true,
});
/** Says there is nothing to report, so it cannot sit beside anything else. */
const clear = (id: string, label: string, name: string, words: string[] = []) =>
  habit(id, label, words, { name, isExclusive: true });

const MOOD: GroupSource = {
  id: 'mood',
  label: 'Mood',
  pick: 'one',
  // The first six are the ones Home has room for.
  options: [
    habit('mood_great', 'Great', ['great mood', 'feeling great', 'amazing', 'really happy', 'fantastic']),
    habit('mood_good', 'Good', ['good mood', 'feeling good', 'happy', 'cheerful']),
    habit('mood_okay', 'Okay', ['okay mood', 'feeling okay', 'feeling fine', 'all right', 'so so']),
    symptom('mood_irritable', 'Irritable', ['irritable', 'snappy', 'short tempered', 'annoyed', 'grumpy']),
    symptom('mood_anxious', 'Anxious', ['anxious', 'anxiety', 'worried', 'on edge', 'nervous']),
    symptom('mood_sad', 'Sad', ['low mood', 'feeling low', 'sad', 'tearful', 'feeling down', 'depressed']),
    symptom('mood_angry', 'Angry', ['angry', 'furious', 'raging', 'fuming']),
    symptom('mood_sensitive', 'Sensitive', ['sensitive', 'emotional', 'easily upset']),
    habit('mood_excited', 'Excited', ['excited', 'buzzing', 'can’t wait', "can't wait"]),
    habit('mood_confident', 'Confident', ['confident', 'sure of myself']),
    symptom('mood_insecure', 'Insecure', ['insecure', 'self conscious', 'not good enough']),
    habit('mood_grateful', 'Grateful', ['grateful', 'thankful', 'blessed']),
    habit('mood_indifferent', 'Indifferent', ['indifferent', 'meh', 'numb', 'not bothered']),
  ].map((option) => ({ ...option, name: `Feeling ${option.label.toLowerCase()}`, details: [] })),
};

const MIND: GroupSource = {
  id: 'mind',
  label: 'Mind',
  pick: 'many',
  options: [
    habit('mind_calm', 'Calm', ['calm', 'relaxed', 'peaceful']),
    symptom('mind_stressed', 'Stressed', ['stressed', 'stress', 'overwhelmed'], { details: [] }),
    habit('mind_focused', 'Focused', ['focused', 'concentrating well', 'in the zone']),
    habit('mind_distracted', 'Distracted', ['distracted', "couldn't concentrate", "can't concentrate"]),
    symptom('mind_fog', 'Brain fog', ['brain fog', 'foggy', 'fuzzy head'], { details: [] }),
    symptom('mind_forgetful', 'Forgetful', ['forgetful', 'kept forgetting', 'forgot everything'], {
      details: [],
    }),
    habit('mind_motivated', 'Motivated', ['motivated', 'driven']),
    habit('mind_unmotivated', 'Unmotivated', ['unmotivated', 'no motivation', "couldn't be bothered"]),
    habit('mind_creative', 'Creative', ['creative', 'inspired']),
    habit('mind_productive', 'Productive', ['productive', 'got loads done', 'got a lot done']),
    habit('mind_unproductive', 'Unproductive', ['unproductive', 'got nothing done']),
  ],
};

const ENERGY: GroupSource = {
  id: 'energy',
  label: 'Energy',
  pick: 'one',
  options: [
    habit('energy_high', 'High', ['lots of energy', 'full of energy', 'energetic', 'energised'], {
      name: 'High energy',
    }),
    habit('energy_steady', 'Steady', ['steady energy', 'normal energy'], { name: 'Steady energy' }),
    symptom('energy_low', 'Low', ['low energy', 'sluggish', 'tired'], { name: 'Low energy', details: [] }),
    symptom(
      'fatigue',
      'Exhausted',
      ['fatigue', 'exhausted', 'shattered', 'knackered', 'drained', 'no energy', 'wiped out'],
      { name: 'Exhaustion', details: [] },
    ),
  ],
};

const PAIN: GroupSource = {
  id: 'pain',
  label: 'Pain',
  pick: 'many',
  options: [
    clear('pain_free', 'Pain free', 'Pain free', ['pain free', 'no pain']),
    symptom('cramps', 'Cramps', ['cramps', 'cramping', 'cramp', 'tummy ache', 'period pain']),
    symptom(
      'ovulation_pain',
      'Ovulation',
      ['twinge', 'twinges', 'ovulation pain', 'one sided pain', 'hurts when i ovulate'],
      { name: 'Ovulation pain' },
    ),
    symptom('headache', 'Headache', ['headache', 'head hurts', 'sore head']),
    symptom('migraine', 'Migraine', ['migraine', 'migraines']),
    symptom('breast_tenderness', 'Sore breasts', [
      'sore breasts',
      'tender breasts',
      'sore boobs',
      'boobs hurt',
    ]),
    symptom('back_pain', 'Back pain', ['back pain', 'backache', 'sore back', 'back hurts']),
    symptom('leg_pain', 'Leg pain', ['leg pain', 'sore legs', 'legs hurt', 'legs ache']),
    symptom('joint_pain', 'Joint pain', ['joint pain', 'sore joints', 'joints hurt', 'achy joints']),
    symptom('vulva_pain', 'Vulva pain', ['vulva pain', 'sore vulva', 'vulva hurts']),
  ],
};

const DIGESTION: GroupSource = {
  id: 'digestion',
  label: 'Digestion',
  pick: 'many',
  options: [
    clear('digestion_ok', 'OK', 'Digestion OK', ['stomach is fine', 'digestion is fine']),
    symptom('bloating', 'Bloated', ['bloating', 'bloated', 'swollen tummy'], { name: 'Bloating' }),
    symptom('gas', 'Gassy', ['gassy', 'trapped wind', 'windy', 'farting'], { name: 'Trapped wind' }),
    symptom('heartburn', 'Heartburn', ['heartburn', 'acid reflux', 'indigestion']),
    symptom('nausea', 'Nauseous', ['nausea', 'nauseous', 'feel sick', 'felt sick', 'queasy'], {
      name: 'Nausea',
    }),
    symptom('vomiting', 'Vomiting', ['vomiting', 'vomited', 'threw up', 'been sick'], { details: [] }),
  ],
};

const STOOL: GroupSource = {
  id: 'stool',
  label: 'Stool',
  pick: 'one',
  options: [
    clear('stool_ok', 'OK', 'Stool OK', ['normal poo']),
    symptom('constipation', 'Constipated', ['constipated', 'constipation', "can't poo", "couldn't poo"], {
      name: 'Constipation',
    }),
    symptom('diarrhoea', 'Diarrhoea', ['diarrhoea', 'diarrhea', 'the runs', 'loose stool']),
  ],
};

const SLEEP: GroupSource = {
  id: 'sleep',
  label: 'Sleep',
  pick: 'many',
  measure: {
    id: 'sleep_hours',
    label: 'How long did you sleep?',
    unit: 'hours',
    min: 0,
    max: 24,
    step: 0.5,
    start: 7,
    describe: (value) => (value === 1 ? 'Slept 1 hour' : `Slept ${value} hours`),
    spoken:
      /\b(?:slept|sleep)\b[^.]{0,20}?\b(\d+(?:\.\d+)?)\s*hours?\b|\b(\d+(?:\.\d+)?)\s*hours?(?: of)? sleep\b/i,
  },
  options: [
    habit('sleep_refreshed', 'Woke up refreshed', [
      'woke up refreshed',
      'slept well',
      'good sleep',
      'slept great',
    ]),
    habit('sleep_tired', 'Woke up tired', ['woke up tired', 'woke up exhausted']),
    symptom(
      'sleep_trouble',
      'Trouble falling asleep',
      [
        'trouble falling asleep',
        "couldn't fall asleep",
        "couldn't sleep",
        'hardly slept',
        'barely slept',
        'no sleep',
        'insomnia',
      ],
      { details: [] },
    ),
    symptom(
      'sleep_restless',
      'Restless sleep',
      ['restless', 'woke up a lot', 'tossed and turned', 'broken sleep'],
      { details: [] },
    ),
    habit('sleep_dreams', 'Vivid dreams', ['vivid dreams', 'strange dreams', 'weird dreams', 'nightmares']),
    symptom('night_sweats', 'Night sweats', ['night sweats', 'woke up sweating', 'woke up drenched']),
  ],
};

const SOCIAL: GroupSource = {
  id: 'social',
  label: 'Social life',
  pick: 'many',
  options: [
    habit('social_sociable', 'Sociable', ['sociable', 'saw friends', 'saw my friends', 'went out with']),
    habit('social_withdrawn', 'Withdrawn', ['withdrawn', 'wanted to be alone', 'avoided everyone']),
    habit('social_supportive', 'Supportive', ['supportive', 'was there for']),
    habit('social_argumentative', 'Argumentative', [
      'argumentative',
      'argued',
      'had an argument',
      'row with',
    ]),
  ],
};

const FOOD: GroupSource = {
  id: 'nutrition',
  label: 'Food and drink',
  pick: 'many',
  options: [
    habit('meals_regular', 'Regular meals', ['regular meals', 'ate well', 'three meals']),
    habit('meals_skipped', 'Skipped meals', [
      'skipped lunch',
      'skipped breakfast',
      'skipped dinner',
      'skipped a meal',
      'skipped meals',
    ]),
    habit('caffeine', 'Caffeine', ['caffeine', 'coffee', 'energy drink']),
    habit('alcohol', 'Alcohol', ['alcohol', 'wine', 'beer', 'cocktail', 'a drink']),
    habit('hydrated', 'Water', ['plenty of water', 'lots of water', 'drank water', 'hydrated'], {
      name: 'Drank water',
    }),
  ],
};

const craving = (id: string, label: string, foods: string[]) =>
  symptom(
    `${id}_cravings`,
    label,
    foods.flatMap((food) => [`${food} cravings`, `craving ${food}`, `craved ${food}`]),
    { name: `${label} cravings`, details: [] },
  );

const CRAVINGS: GroupSource = {
  id: 'cravings',
  label: 'Cravings',
  pick: 'many',
  options: [
    craving('sugar', 'Sweet', ['sugar', 'sweet', 'sweets', 'something sweet', 'cake']),
    craving('chocolate', 'Chocolate', ['chocolate']),
    craving('salty', 'Salty', ['salt', 'salty', 'something salty', 'crisps']),
    craving('greasy', 'Greasy', ['greasy', 'something greasy', 'a takeaway', 'chips', 'fried food']),
    craving('spicy', 'Spicy', ['spicy', 'something spicy', 'spice']),
    { ...craving('carb', 'Carbs', ['carb', 'carbs', 'bread', 'pasta', 'rice']), name: 'Carb cravings' },
    craving('sour', 'Sour', ['sour', 'something sour']),
    { ...craving('other', 'Something else', []), name: 'Other cravings' },
  ],
};

const exercise = (id: string, label: string, words: string[]) =>
  habit(`activity_${id}`, label, words, { details: [DURATION] });

const EXERCISE: GroupSource = {
  id: 'activity',
  label: 'Exercise',
  pick: 'many',
  options: [
    exercise('run', 'Running', ['run', 'ran', 'running', 'jog']),
    exercise('swim', 'Swimming', ['swim', 'swam', 'swimming']),
    exercise('walk', 'Walking', ['walk', 'walked', 'walking']),
    exercise('cycle', 'Cycling', ['cycling', 'cycled', 'bike ride', 'spin class']),
    exercise('yoga', 'Yoga', ['yoga']),
    exercise('pilates', 'Pilates', ['pilates']),
    exercise('strength', 'Weight training', ['weights', 'weight training', 'lifted', 'gym', 'deadlifts']),
    exercise('bodyweight', 'Bodyweight training', [
      'bodyweight',
      'calisthenics',
      'press ups',
      'push ups',
      'pull ups',
    ]),
    exercise('stretching', 'Stretching', ['stretching', 'stretched']),
    habit('activity_kegels', 'Kegels', ['kegels', 'kegel', 'pelvic floor exercises']),
    exercise('other', 'Other exercise', ['worked out', 'exercise class', 'dance class']),
    clear('activity_rest', 'Rest day', 'Rest day', ['rest day', 'day off from exercise']),
  ],
};

const MEDICATION: GroupSource = {
  id: 'medication',
  label: 'Medication',
  pick: 'many',
  options: [
    habit('pain_relief', 'Painkillers', [
      'painkiller',
      'painkillers',
      'paracetamol',
      'ibuprofen',
      'naproxen',
      'pain relief',
    ]),
    habit('hrt', 'HRT', ['hrt', 'hormone replacement']),
    habit('oestrogen', 'Oestrogen therapy', ['oestrogen', 'estrogen', 'oestrogen gel', 'oestrogen patch']),
    habit('progesterone', 'Progesterone therapy', ['progesterone', 'utrogestan']),
    habit('antihistamine', 'Antihistamine', ['antihistamine', 'antihistamines', 'hay fever tablet']),
    habit('antibiotics', 'Antibiotics', ['antibiotics', 'antibiotic']),
    habit('cold_medicine', 'Cold or flu medicine', ['cold medicine', 'flu medicine', 'decongestant']),
    habit('glp1', 'GLP-1', ['glp-1', 'glp 1', 'mounjaro', 'wegovy', 'ozempic']),
    habit('metformin', 'Metformin', ['metformin']),
    habit('spironolactone', 'Spironolactone', ['spironolactone']),
    habit('prescription', 'Other prescription', ['my prescription', 'my medication', 'my tablets']),
  ],
};

const CONTRACEPTION: GroupSource = {
  id: 'contraception',
  label: 'Contraception',
  pick: 'many',
  options: [
    habit('pill', 'Pill', ['the pill', 'my pill'], { name: 'Took the pill' }),
    habit('pill_missed', 'Missed pill', ['missed my pill', 'missed a pill', 'forgot my pill']),
    habit('emergency_contraception', 'Emergency', ['morning after pill', 'emergency contraception'], {
      name: 'Emergency contraception',
    }),
    habit('implant', 'Implant', ['implant'], { name: 'Contraceptive implant' }),
    habit('injection', 'Injection', ['contraceptive injection', 'depo'], { name: 'Contraceptive injection' }),
    habit('contraceptive_patch', 'Patch', ['contraceptive patch'], { name: 'Contraceptive patch' }),
    habit('vaginal_ring', 'Ring', ['vaginal ring', 'contraceptive ring'], { name: 'Vaginal ring' }),
    habit('hormonal_coil', 'Hormonal coil', ['hormonal coil', 'mirena', 'ius']),
    habit('copper_coil', 'Copper coil', ['copper coil', 'iud']),
    habit('condom', 'Condom', ['condom', 'condoms']),
    habit('diaphragm', 'Diaphragm', ['diaphragm']),
  ],
};

const AILMENTS: GroupSource = {
  id: 'ailments',
  label: 'Ailments',
  pick: 'many',
  options: [
    habit('cold_flu', 'Cold or flu', ['have a cold', 'got a cold', 'caught a cold', 'the flu']),
    habit('allergy', 'Allergy', ['allergy', 'allergies', 'hay fever', 'allergic']),
    habit('fever', 'Fever', ['fever', 'high temperature']),
    habit('stomach_bug', 'Stomach bug', ['stomach bug', 'food poisoning']),
    symptom('uti', 'UTI', ['uti', 'urine infection', 'water infection', 'cystitis'], { details: [] }),
    symptom('thrush', 'Thrush', ['thrush', 'yeast infection'], { details: [] }),
    symptom('bv', 'BV', ['bv', 'bacterial vaginosis'], { name: 'Bacterial vaginosis', details: [] }),
    habit('sti', 'STI', ['sti', 'std', 'chlamydia', 'herpes', 'gonorrhoea']),
  ],
};

const SUPPLEMENTS: GroupSource = {
  id: 'supplements',
  label: 'Supplements',
  pick: 'many',
  options: [
    habit('multivitamin', 'Multivitamin', ['multivitamin', 'multivitamins', 'vitamins']),
    habit('prenatal', 'Prenatal vitamins', ['prenatal', 'prenatal vitamins', 'pregnancy vitamins']),
    habit('folic_acid', 'Folic acid', ['folic acid']),
    habit('vitamin_d', 'Vitamin D', ['vitamin d']),
    habit('vitamin_b12', 'Vitamin B12', ['vitamin b12', 'b12']),
    habit('vitamin_b6', 'Vitamin B6', ['vitamin b6', 'b6']),
    habit('iron', 'Iron', ['iron tablet', 'iron tablets', 'iron supplement']),
    habit('ferrous_fumarate', 'Ferrous fumarate', ['ferrous fumarate']),
    habit('calcium', 'Calcium', ['calcium']),
    habit('magnesium', 'Magnesium', ['magnesium']),
    habit('zinc', 'Zinc', ['zinc']),
    habit('omega_3', 'Omega-3', ['omega 3', 'omega-3', 'fish oil']),
    habit('inositol', 'Myo-inositol', ['inositol', 'myo-inositol', 'myo inositol']),
    habit('nac', 'NAC', ['nac', 'n-acetylcysteine']),
    habit('other_supplement', 'Something else', ['supplement', 'supplements'], { name: 'Other supplement' }),
  ],
};

const SEX: GroupSource = {
  id: 'sex',
  label: 'Sex',
  pick: 'many',
  options: [
    habit('sex_protected', 'Protected', ['protected sex', 'used protection'], { name: 'Protected sex' }),
    habit('sex_unprotected', 'Unprotected', ['unprotected sex', 'unprotected'], { name: 'Unprotected sex' }),
    habit('sex_withdrawal', 'Withdrawal', ['withdrawal method', 'pulled out'], { name: 'Withdrawal method' }),
    habit('drive_high', 'High sex drive', ['high sex drive', 'horny', 'turned on']),
    symptom('drive_low', 'Low sex drive', ['low sex drive', 'no sex drive', 'low libido'], { details: [] }),
    habit('masturbation', 'Masturbation', ['masturbated', 'masturbation']),
    habit('orgasm', 'Orgasm', ['orgasm', 'orgasmed']),
    habit('orgasm_none', 'No orgasm', ['no orgasm', "didn't orgasm", "couldn't orgasm"]),
    habit('fantasies', 'Fantasies', ['fantasies', 'fantasised']),
    symptom('painful_sex', 'Painful sex', ['painful sex', 'sex hurt', 'sex was painful', 'hurt during sex']),
  ],
};

const TEMPERATURE: GroupSource = {
  id: 'temperature',
  label: 'Basal body temperature',
  pick: 'one',
  options: [],
  measure: {
    id: 'temperature',
    label: 'Before you get out of bed',
    unit: '°C',
    min: 34,
    max: 42,
    step: 0.05,
    start: 36.5,
    describe: (value) => `Temperature ${value}°C`,
    spoken: /\btemperature\b[^.]{0,20}?\b(\d{2}(?:\.\d+)?)\b/i,
  },
};

const WEIGHT: GroupSource = {
  id: 'weight',
  label: 'Weight',
  pick: 'one',
  options: [],
  measure: {
    id: 'weight',
    label: 'Your weight today',
    unit: 'kg',
    min: 25,
    max: 350,
    step: 0.1,
    start: 65,
    describe: (value) => `Weight ${value} kg`,
    spoken: /\b(\d{2,3}(?:\.\d+)?)\s*(?:kg|kilos?|kilograms?)\b/i,
  },
};

/**
 * The places clinicians look at for hirsutism, from the NHS and the
 * Ferriman-Gallwey score, plus the neck, jaw and buttocks.
 */
const hairArea = (id: string, label: string, place: string, words: string[]) =>
  symptom(
    `hair_${id}`,
    label,
    words.flatMap((word) => [
      `${word} hair`,
      `hair on my ${word}`,
      `hairs on my ${word}`,
      `hair growing on my ${word}`,
    ]),
    { name: `Hair growth on ${place}`, details: [AMOUNT, REMOVAL] },
  );

const HAIR_GROWTH: GroupSource = {
  id: 'hair_growth',
  label: 'Hair growth',
  pick: 'many',
  options: [
    clear('hair_no_change', 'No change', 'No new hair growth'),
    hairArea('upper_lip', 'Upper lip', 'upper lip', ['upper lip', 'top lip', 'lip']),
    hairArea('chin', 'Chin', 'chin', ['chin']),
    hairArea('jaw', 'Jaw and sideburns', 'jaw', ['jaw', 'cheeks', 'sideburns', 'face']),
    hairArea('neck', 'Neck', 'neck', ['neck']),
    hairArea('chest', 'Chest', 'chest', ['chest', 'nipples', 'breasts']),
    hairArea('upper_tummy', 'Upper tummy', 'upper tummy', ['upper tummy', 'stomach', 'tummy']),
    hairArea('lower_tummy', 'Lower tummy', 'lower tummy', ['lower tummy', 'belly']),
    hairArea('upper_back', 'Upper back', 'upper back', ['upper back', 'back', 'shoulders']),
    hairArea('lower_back', 'Lower back', 'lower back', ['lower back']),
    hairArea('upper_arms', 'Upper arms', 'upper arms', ['upper arms', 'arms']),
    hairArea('buttocks', 'Buttocks', 'buttocks', ['buttocks', 'bum']),
    hairArea('thighs', 'Thighs', 'thighs', ['thighs', 'legs']),
  ],
};

const SKIN: GroupSource = {
  id: 'skin',
  label: 'Skin',
  pick: 'many',
  options: [
    clear('skin_fine', 'Fine', 'Skin fine', ['clear skin', 'skin is fine']),
    symptom('acne', 'Acne', ['acne', 'spots', 'breakout', 'breaking out', 'pimples', 'broke out']),
    symptom('skin_oily', 'Oily', ['oily skin', 'greasy skin'], { name: 'Oily skin', details: [] }),
    symptom('skin_dry', 'Dry', ['dry skin', 'flaky skin'], { name: 'Dry skin', details: [] }),
    symptom('skin_itchy', 'Itchy', ['itchy skin'], { name: 'Itchy skin', details: [] }),
    symptom('skin_dark_patches', 'Dark patches', ['dark patches', 'dark patch'], { details: [] }),
    symptom('skin_tags', 'Skin tags', ['skin tag', 'skin tags'], { details: [] }),
  ],
};

const hairLoss = (id: string, label: string, name: string, words: string[]) =>
  symptom(`loss_${id}`, label, words, { name, details: [AMOUNT] });

const HAIR_LOSS: GroupSource = {
  id: 'hair_loss',
  label: 'Hair loss',
  pick: 'many',
  options: [
    clear('loss_none', 'No change', 'No new hair loss'),
    hairLoss('temples', 'Temples', 'Hair loss at the temples', [
      'thinning temples',
      'hair loss at my temples',
    ]),
    hairLoss('crown', 'Crown', 'Hair loss at the crown', ['thinning crown', 'hair loss at my crown']),
    hairLoss('parting', 'Parting', 'Wider parting', ['wider parting', 'parting is wider']),
    hairLoss('hairline', 'Hairline', 'Hair loss at the hairline', ['receding hairline', 'thinning edges']),
    hairLoss('patches', 'Patches', 'Patches of hair loss', ['bald patch', 'bald patches']),
    hairLoss('all_over', 'All over', 'Hair thinning all over', [
      'hair thinning',
      'thinning hair',
      'hair falling out',
      'losing hair',
      'shedding',
    ]),
  ],
};

const ENDO_PAIN: GroupSource = {
  id: 'endo_pain',
  label: 'Endometriosis pain',
  pick: 'many',
  options: [
    symptom(
      'pelvic_pain',
      'Pelvic pain',
      ['pelvic pain', 'pelvis hurts', 'pain in my pelvis', 'stabbing pain'],
      {
        details: [
          {
            id: 'location',
            label: 'Where?',
            choices: [
              choice('left', 'Left side'),
              choice('right', 'Right side'),
              choice('lower', 'Low down'),
              choice('all_over', 'All over'),
            ],
          },
          SEVERITY,
        ],
      },
    ),
    symptom('pain_after_sex', 'Pain after sex', ['pain after sex', 'hurt after sex']),
    symptom('chest_pain', 'Chest or shoulder pain', ['chest pain', 'shoulder pain', 'shoulder tip pain']),
  ],
};

const BOWEL: GroupSource = {
  id: 'bowel',
  label: 'Bowel',
  pick: 'many',
  options: [
    symptom('bowel_pain', 'Pain when you poo', [
      'hurts to poo',
      'painful poo',
      'pain when i poo',
      'hurt to poo',
    ]),
    symptom('bowel_urgency', 'Sudden urge to poo', ['urge to poo', 'rushed to the toilet'], { details: [] }),
    symptom('bowel_incomplete', 'Not fully emptied', ['not finished pooing'], {
      name: 'Bowel not fully emptied',
      details: [],
    }),
    symptom('bowel_bleeding', 'Blood in your poo', ['blood in my poo', 'bleeding when i poo'], {
      name: 'Blood in poo',
      details: [],
    }),
  ],
};

const BLADDER: GroupSource = {
  id: 'bladder',
  label: 'Bladder',
  pick: 'many',
  options: [
    symptom('bladder_pain', 'Pain when you pee', [
      'hurts to wee',
      'hurts to pee',
      'painful wee',
      'burns when i pee',
    ]),
    symptom('bladder_full', 'Pain when it is full', ['full bladder hurts', 'pain when my bladder is full'], {
      name: 'Pain when bladder is full',
    }),
    symptom('bladder_frequency', 'Peeing often', ['weeing a lot', 'peeing a lot', 'kept needing a wee'], {
      details: [],
    }),
    symptom('bladder_night', 'Up at night to pee', ['up in the night to wee', 'up in the night to pee'], {
      details: [],
    }),
    symptom('bladder_urgency', 'Sudden urge to pee', ['urge to wee', 'urge to pee'], { details: [] }),
    symptom('bladder_leaks', 'Leaks', ['leaked', 'wet myself', 'leaking wee'], {
      name: 'Bladder leaks',
      details: [],
    }),
    symptom('bladder_incomplete', 'Not fully emptied', ["bladder doesn't feel empty"], {
      name: 'Bladder not fully emptied',
      details: [],
    }),
    symptom('bladder_blood', 'Blood in your pee', ['blood in my wee', 'blood in my pee'], {
      name: 'Blood in pee',
      details: [],
    }),
  ],
};

const VULVA: GroupSource = {
  id: 'vulva',
  label: 'Vulva and vagina',
  pick: 'many',
  options: [
    clear('vulva_fine', 'Fine', 'Vulva and vagina fine'),
    symptom('vaginal_dryness', 'Dryness', ['vaginal dryness', 'dry down there'], { name: 'Vaginal dryness' }),
    symptom('vulva_itching', 'Itching', ['itchy down there', 'itchy vulva', 'itchy vagina'], {
      name: 'Vulval itching',
    }),
    symptom('vulva_burning', 'Burning', ['burning down there', 'vulva burning'], { name: 'Vulval burning' }),
    symptom('vulva_sores', 'Sores or blisters', ['sore down there', 'blister', 'blisters'], { details: [] }),
    symptom('vulva_lump', 'Lump or bulge', ['lump down there', 'bulge'], { details: [] }),
    // The tracker would read these as a period, so they belong here.
    symptom('spotting', 'Spotting', ['spotting'], { name: 'Spotting between periods', details: [] }),
    symptom('bleeding_after_sex', 'Bleeding after sex', ['bled after sex', 'bleeding after sex'], {
      details: [],
    }),
  ],
};

const DISCHARGE: GroupSource = {
  id: 'discharge',
  label: 'Discharge',
  pick: 'one',
  options: [
    habit('discharge_none', 'None', ['no discharge'], { name: 'No discharge' }),
    habit('discharge_sticky', 'Sticky', ['sticky discharge'], { name: 'Sticky discharge' }),
    habit('discharge_creamy', 'Creamy', ['creamy discharge'], { name: 'Creamy discharge' }),
    habit('discharge_watery', 'Watery', ['watery discharge'], { name: 'Watery discharge' }),
    symptom(
      'stretchy_discharge',
      'Clear and stretchy',
      ['stretchy discharge', 'clear discharge', 'egg white'],
      { name: 'Clear, stretchy discharge', details: [] },
    ),
    symptom('discharge_unusual', 'Unusual colour or smell', ['smelly discharge', 'unusual discharge'], {
      name: 'Unusual discharge',
      details: [],
    }),
  ],
};

/**
 * How a heavy period gets in the way. The flow itself, and any clots, are
 * logged on the Calendar.
 */
const HEAVY_BLEEDING: GroupSource = {
  id: 'heavy_bleeding',
  label: 'Bleeding',
  pick: 'many',
  options: [
    symptom(
      'bleeding_leaks',
      'Leaked through',
      ['leaked through', 'bled through', 'stained my clothes', 'stained the bed'],
      { name: 'Leaking through clothes or bedding', details: [] },
    ),
    symptom('bleeding_hourly', 'Changed every 1 to 2 hours', ['changing every hour', 'changed every hour'], {
      name: 'Changing every 1 to 2 hours',
      details: [],
    }),
    symptom('bleeding_doubled', 'Used two products at once', ['doubled up', 'pad and a tampon'], {
      name: 'Using two products at once',
      details: [],
    }),
    symptom('bleeding_plans', 'Missed plans', ['cancelled plans', 'stayed home', 'missed work'], {
      name: 'Missing plans because of bleeding',
      details: [],
    }),
    symptom('breathless', 'Short of breath', ['short of breath', 'out of breath', 'breathless'], {
      name: 'Shortness of breath',
      details: [],
    }),
  ],
};

const HARD_DAYS: GroupSource = {
  id: 'hard_days',
  label: 'Hard days',
  pick: 'many',
  options: [
    symptom('hard_control', 'Out of control', ['out of control', 'not in control'], {
      name: 'Feeling out of control',
      details: [],
    }),
    symptom('hard_hopeless', 'Hopeless', ['hopeless'], { name: 'Feeling hopeless', details: [] }),
    symptom('hard_interest', 'Lost interest', ['lost interest', 'nothing felt fun'], {
      name: 'Losing interest in things',
      details: [],
    }),
    symptom('hard_oversleeping', 'Slept too much', ['slept too much', 'overslept', 'slept all day'], {
      name: 'Sleeping too much',
      details: [],
    }),
  ],
};

const PREGNANCY_TEST = habit('pregnancy_test', 'Pregnancy test', ['pregnancy test'], { details: [RESULT] });

const FERTILITY_TESTS: GroupSource = {
  id: 'fertility_tests',
  label: 'Tests',
  pick: 'many',
  options: [
    habit('ovulation_test', 'Ovulation test', ['ovulation test'], { details: [RESULT] }),
    PREGNANCY_TEST,
  ],
};

const SEXUAL_HEALTH_TESTS: GroupSource = {
  id: 'sexual_health_tests',
  label: 'Tests and checks',
  pick: 'many',
  options: [
    habit('sti_test', 'STI test', ['sti test', 'std test'], { details: [RESULT] }),
    habit('smear_test', 'Smear test', ['smear test', 'smear']),
    PREGNANCY_TEST,
  ],
};

const MENOPAUSE: GroupSource = {
  id: 'menopause',
  label: 'Flushes and body changes',
  pick: 'many',
  options: [
    symptom('hot_flush', 'Hot flushes', ['hot flush', 'hot flushes', 'hot flash']),
    symptom('cold_flush', 'Cold flushes', ['cold flush', 'cold flushes', 'sudden chills']),
    symptom('palpitations', 'Palpitations', ['palpitations', 'heart racing', 'heart pounding'], {
      details: [],
    }),
    symptom('dizziness', 'Dizziness', ['dizzy', 'dizziness', 'lightheaded'], { details: [] }),
    symptom('muscle_aches', 'Muscle aches', ['muscle aches', 'achy muscles', 'muscles ache']),
    symptom('mood_swings', 'Mood swings', ['mood swings', 'mood swing'], { details: [] }),
  ],
};

/** In every journal, in this order, after whatever is special to it. */
const SHARED = [
  MOOD,
  MIND,
  ENERGY,
  PAIN,
  SLEEP,
  DIGESTION,
  STOOL,
  FOOD,
  CRAVINGS,
  EXERCISE,
  SOCIAL,
  SEX,
  MEDICATION,
  CONTRACEPTION,
  SUPPLEMENTS,
  AILMENTS,
  TEMPERATURE,
  WEIGHT,
];

interface TemplateSource {
  id: string;
  name: string;
  description: string;
  groups: GroupSource[];
}

const template = (id: string, name: string, description: string, special: GroupSource[]): TemplateSource => ({
  id,
  name,
  description,
  groups: [...new Set([...special, ...SHARED])],
});

export const TEMPLATES: TemplateSource[] = [
  template('general', 'General', 'Mood, energy, sleep and everyday health', []),
  template('pmos', 'PMOS', 'Hair, skin, weight and how you feel', [HAIR_GROWTH, SKIN, HAIR_LOSS, WEIGHT]),
  template('endometriosis', 'Endometriosis', 'Pain, bowel, bladder and energy', [
    ENDO_PAIN,
    BOWEL,
    BLADDER,
    PAIN,
    ENERGY,
    HAIR_GROWTH,
    SKIN,
    HAIR_LOSS,
    WEIGHT,
  ]),
  template('heavy_periods', 'Heavy periods', 'Bleeding, pain, bladder and energy', [
    HEAVY_BLEEDING,
    PAIN,
    ENERGY,
    BLADDER,
    BOWEL,
  ]),
  template('trying_to_conceive', 'Trying for a baby', 'Temperature, discharge, tests and sex', [
    TEMPERATURE,
    DISCHARGE,
    FERTILITY_TESTS,
    SEX,
  ]),
  template('sexual_health', 'Sexual health', 'Sex, discharge, tests and contraception', [
    SEX,
    VULVA,
    DISCHARGE,
    SEXUAL_HEALTH_TESTS,
    CONTRACEPTION,
    BLADDER,
  ]),
  template('pmdd', 'PMDD', 'Mood, sleep and energy before a period', [
    HARD_DAYS,
    MOOD,
    MIND,
    SLEEP,
    ENERGY,
    PAIN,
    SOCIAL,
  ]),
  template('contraception_change', 'Changing contraception', 'Skin, mood and bleeding as cycles return', [
    SKIN,
    MOOD,
    VULVA,
    SEX,
    CONTRACEPTION,
    PAIN,
  ]),
  template('perimenopause', 'Perimenopause', 'Flushes, sleep and mood as periods change', [
    MENOPAUSE,
    SLEEP,
    MOOD,
    MIND,
    VULVA,
    BLADDER,
    SKIN,
    HAIR_LOSS,
  ]),
  template('menopause', 'Menopause', 'Flushes, joints and sleep after periods stop', [
    MENOPAUSE,
    PAIN,
    SLEEP,
    VULVA,
    BLADDER,
    MIND,
    SKIN,
    HAIR_LOSS,
  ]),
];

/** What is easiest to answer on waking, and what only makes sense by bedtime. */
export const MOMENT_GROUPS = {
  morning: [SLEEP, MOOD, ENERGY, PAIN, TEMPERATURE, WEIGHT, SUPPLEMENTS],
  evening: [
    MOOD,
    MIND,
    ENERGY,
    PAIN,
    DIGESTION,
    STOOL,
    FOOD,
    CRAVINGS,
    EXERCISE,
    SOCIAL,
    SEX,
    MEDICATION,
    CONTRACEPTION,
    AILMENTS,
  ],
};

export const getTemplate = (id: string) => TEMPLATES.find((item) => item.id === id);

const ALL_GROUPS = [...new Set(TEMPLATES.flatMap(({ groups }) => groups))];
export const OPTIONS = new Map(
  ALL_GROUPS.flatMap(({ options }) => options).map((option) => [option.id, option]),
);
export const MEASURES = new Map(
  ALL_GROUPS.flatMap(({ measure }) => measure ?? []).map((measure) => [measure.id, measure]),
);

export const getGroup = (id: string) => ALL_GROUPS.find((group) => group.id === id)!;

/** Anything that could mean someone is struggling, so Chat can point to a person. */
export const isHardMood = (optionId: string) =>
  isOneOf('hard_days', optionId) ||
  (isOneOf('mood', optionId) && OPTIONS.get(optionId)!.isSymptom) ||
  optionId === 'mood_swings';

export const isOneOf = (groupId: string, optionId: string) =>
  getGroup(groupId).options.some(({ id }) => id === optionId);

/** A group as the app sees it, without the matching words. */
export const toPublicGroup = ({ id, label, pick, options, measure }: GroupSource): OptionGroup => ({
  id,
  label,
  pick,
  options: options.map((option) => ({
    id: option.id,
    label: option.label,
    details: option.details,
    isExclusive: option.isExclusive,
  })),
  measure: measure
    ? {
        id: measure.id,
        label: measure.label,
        unit: measure.unit,
        min: measure.min,
        max: measure.max,
        step: measure.step,
        start: measure.start,
      }
    : null,
});

export function describeDetail(optionId: string, detailId: string, choiceId: string): string | null {
  const detail = OPTIONS.get(optionId)?.details.find(({ id }) => id === detailId);
  return detail?.choices.find(({ id }) => id === choiceId)?.label ?? null;
}
