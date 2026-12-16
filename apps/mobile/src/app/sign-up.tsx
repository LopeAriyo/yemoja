import { useMutation } from '@tanstack/react-query';
import { AGES, MAX_SIGNS, type Measure, type Quiz, type QuizAnswers } from '@yemoja/contract';
import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Text } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chips } from '@/components/ui/Chips';
import { EntryScreen } from '@/components/ui/EntryScreen';
import { NumberField } from '@/components/ui/NumberField';
import { ErrorText, Loaded } from '@/components/ui/Status';
import { TextField } from '@/components/ui/TextField';
import { useQuiz } from '@/lib/queries';
import { useSession } from '@/lib/session';

const AGE: Measure = {
  id: 'age',
  label: 'How old are you?',
  unit: 'years',
  ...AGES,
  step: 1,
  start: 28,
};
const RHYTHMS: { id: QuizAnswers['rhythm']; label: string }[] = [
  { id: 'regular', label: 'Like clockwork' },
  { id: 'shifting', label: 'They move around' },
];
const FLOWS: { id: QuizAnswers['flow']; label: string }[] = [
  { id: 'medium', label: 'Light to medium' },
  { id: 'heavy', label: 'Heavy' },
];

const NOTICE = [
  {
    title: 'This is a demo',
    body: 'Yemoja is not a real service. Your account starts with six months of example data, so there is something to explore.',
  },
  {
    title: 'What you share is up to you',
    body: 'Only enter personal information if you’re happy to. Anything you log is deleted when you sign out or after a day. Your sign up answers stay on this device so you can sign back in.',
  },
  {
    title: 'It’s not medical advice',
    body: 'If you’re worried about your health, please speak to a doctor or another medical professional.',
  },
];

/** Adds or removes a choice, and stops at the most allowed. */
function toggle(chosen: string[], id: string, most: number): string[] {
  if (chosen.includes(id)) return chosen.filter((item) => item !== id);
  return chosen.length < most ? [...chosen, id] : chosen;
}

const limitNote = (chosen: string[], most: number) =>
  chosen.length < most ? `Pick up to ${most}.` : `That’s ${most}, the most you can pick.`;

interface Question {
  title: string;
  note: string;
  isAnswered: boolean;
  content: ReactNode;
}

function QuizForm({ signs: offered }: Quiz) {
  const router = useRouter();
  const { start } = useSession();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [age, setAge] = useState<number | undefined>(AGE.start);
  const [rhythm, setRhythm] = useState<QuizAnswers['rhythm'] | null>(null);
  const [flow, setFlow] = useState<QuizAnswers['flow'] | null>(null);
  const [signs, setSigns] = useState<string[]>([]);

  const signUp = useMutation({
    mutationFn: start,
    onSuccess: () => {
      if (router.canDismiss()) router.dismissAll();
      router.replace('/home');
    },
  });

  const questions: Question[] = [
    {
      title: 'Let’s set up your account',
      note: 'It only takes a minute. You don’t need an email address or a password.',
      isAnswered: name.trim() !== '' && age !== undefined && age >= AGES.min && age <= AGES.max,
      content: (
        <>
          <TextField label="Your name" value={name} onChangeText={setName} maxLength={30} />
          <NumberField measure={AGE} value={age} onChange={setAge} />
        </>
      ),
    },
    {
      title: 'What are your periods like?',
      note: 'This shapes your calendar and what it predicts.',
      isAnswered: rhythm !== null && flow !== null,
      content: (
        <>
          <Chips
            label="When they come"
            pick="one"
            options={RHYTHMS}
            selected={rhythm ? [rhythm] : []}
            onToggle={setRhythm}
          />
          <Chips
            label="How heavy they are"
            pick="one"
            options={FLOWS}
            selected={flow ? [flow] : []}
            onToggle={setFlow}
          />
        </>
      ),
    },
    {
      title: 'How do you feel before your period?',
      note: limitNote(signs, MAX_SIGNS),
      isAnswered: signs.length > 0,
      content: (
        <Chips
          isLabelHidden
          label="How do you feel before your period?"
          pick="many"
          options={offered}
          selected={signs}
          onToggle={(id) => setSigns(toggle(signs, id, MAX_SIGNS))}
        />
      ),
    },
  ];

  const goBack = () => {
    if (step > 0) setStep(step - 1);
    else if (router.canGoBack()) router.back();
    else router.replace('/');
  };
  const finish = () => {
    if (age === undefined || !rhythm || !flow) return;
    signUp.mutate({ quiz: { name: name.trim(), age, rhythm, flow, signs } });
  };

  const question = questions[step];
  // Nothing leaves the device until this has been read.
  if (!question) {
    return (
      <EntryScreen
        title="Sign up"
        onBack={goBack}
        footer={
          <>
            <ErrorText error={signUp.error} />
            <Button
              label={signUp.isPending ? 'Getting things ready' : 'I understand'}
              disabled={signUp.isPending}
              onPress={finish}
            />
          </>
        }>
        <Text role="heading" aria-level={2} className="type-h1 text-ink">
          Before you start
        </Text>
        {NOTICE.map(({ title, body }) => (
          <Card key={title}>
            <Text role="heading" aria-level={3} className="type-h3 text-ink">
              {title}
            </Text>
            <Text className="type-body mt-1 text-ink">{body}</Text>
          </Card>
        ))}
      </EntryScreen>
    );
  }

  return (
    <EntryScreen
      // Starts each question at the top.
      key={step}
      title="Sign up"
      onBack={goBack}
      footer={
        <Button
          label={step === questions.length - 1 ? 'Create account' : 'Next'}
          disabled={!question.isAnswered}
          onPress={() => setStep(step + 1)}
        />
      }>
      <Text className="type-small-strong text-ink" aria-live="polite">
        Question {step + 1} of {questions.length}
      </Text>
      <Text role="heading" aria-level={2} className="type-h1 text-ink">
        {question.title}
      </Text>
      <Text className="type-body mb-2 text-ink">{question.note}</Text>
      {question.content}
    </EntryScreen>
  );
}

export default function SignUpScreen() {
  const router = useRouter();
  const quiz = useQuiz();
  if (quiz.data) return <QuizForm {...quiz.data} />;
  return (
    <EntryScreen title="Sign up" onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
      <Loaded query={quiz}>{() => null}</Loaded>
    </EntryScreen>
  );
}
