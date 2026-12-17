import { useMutation } from '@tanstack/react-query';
import type { Task, TaskInput, TaskType } from '@yemoja/contract';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Chips } from '@/components/ui/Chips';
import { DateField } from '@/components/ui/DateField';
import { Panel } from '@/components/ui/Panel';
import { ModalScreen, useClose } from '@/components/ui/Screen';
import { ErrorText, Loaded } from '@/components/ui/Status';
import { TextButton } from '@/components/ui/TextButton';
import { TextField } from '@/components/ui/TextField';
import { addToPhoneCalendar, HAS_DEVICE_FEATURES, remindMe } from '@/lib/device';
import { toIsoDate } from '@/lib/format';
import { RECURRENCE_LABELS, STATUS_LABELS, TASK_LABELS, toOptions } from '@/lib/labels';
import { useSend, useSendToChat, useTask } from '@/lib/queries';

function TaskActions({ task }: { task: Task }) {
  const router = useRouter();
  const chat = useSendToChat();
  const remind = useMutation({ mutationFn: remindMe });
  const addToCalendar = useMutation({ mutationFn: addToPhoneCalendar });
  const openChat = (id: string) => router.push({ pathname: '/conversation/[id]', params: { id } });
  const isVisit = task.type.endsWith('_visit');
  const canHelp =
    (isVisit && task.status !== 'done') || (task.type === 'cervical_screening' && task.status === 'to_do');

  if (!HAS_DEVICE_FEATURES && !canHelp && !task.conversationId) return null;
  return (
    <Panel>
      {task.conversationId && (
        <TextButton label="Open the chat this came from" onPress={() => openChat(task.conversationId!)} />
      )}
      {canHelp && (
        <TextButton
          label={isVisit ? 'Help me prepare' : 'Help me book it'}
          onPress={() =>
            chat.mutate(
              { path: '/conversations', body: { taskId: task.id } },
              { onSuccess: ({ id }) => openChat(id) },
            )
          }
        />
      )}
      {HAS_DEVICE_FEATURES && (
        <>
          <TextButton label="Remind me on the day" onPress={() => remind.mutate(task)} />
          <TextButton label="Add to my phone’s calendar" onPress={() => addToCalendar.mutate(task)} />
        </>
      )}
      {remind.data && (
        <Text role="status" className="type-small text-ink">
          {remind.data}
        </Text>
      )}
      <ErrorText error={chat.error ?? remind.error ?? addToCalendar.error} />
    </Panel>
  );
}

interface TaskFormProps {
  task?: Task;
  type?: TaskType;
  date: string;
}

function TaskForm({ task, type = 'gp_visit', date }: TaskFormProps) {
  const close = useClose();
  const send = useSend();
  const [draft, setDraft] = useState<TaskInput>(() => {
    if (!task)
      return {
        type,
        title: '',
        dueDate: date,
        recurrence: type === 'medication' ? 'daily' : 'none',
        status: 'to_do',
        notes: '',
      };
    const { id: _id, conversationId: _conversationId, ...input } = task;
    return input;
  });
  const change = (update: Partial<TaskInput>) => setDraft((current) => ({ ...current, ...update }));
  // Naming it is optional. The kind of task is a fair name by itself.
  const body = { ...draft, title: draft.title.trim() || TASK_LABELS[draft.type] };

  return (
    <ModalScreen
      title="Coming up"
      onDelete={
        task && (() => send.mutate({ method: 'DELETE', path: `/tasks/${task.id}` }, { onSuccess: close }))
      }
      footer={
        <>
          <ErrorText error={send.error} />
          <Button
            label={send.isPending ? 'Saving' : 'Save'}
            disabled={send.isPending}
            onPress={() =>
              send.mutate(
                { method: task ? 'PUT' : 'POST', path: task ? `/tasks/${task.id}` : '/tasks', body },
                { onSuccess: close },
              )
            }
          />
        </>
      }>
      {task && <TaskActions task={task} />}
      <Chips
        label="What is it?"
        pick="one"
        options={toOptions(TASK_LABELS)}
        selected={[draft.type]}
        onToggle={(next) => change({ type: next })}
      />
      <TextField
        label="Name"
        placeholder={TASK_LABELS[draft.type]}
        value={draft.title}
        onChangeText={(title) => change({ title })}
      />
      <DateField label="When?" value={draft.dueDate} onChange={(dueDate) => change({ dueDate })} />
      <Chips
        label="Where are you with it?"
        pick="one"
        options={toOptions(STATUS_LABELS)}
        selected={[draft.status]}
        onToggle={(status) => change({ status })}
      />
      <Chips
        label="Does it repeat?"
        pick="one"
        options={toOptions(RECURRENCE_LABELS)}
        selected={[draft.recurrence]}
        onToggle={(recurrence) => change({ recurrence })}
      />
      <TextField
        label="Notes"
        isLong
        maxLength={2000}
        value={draft.notes}
        onChangeText={(notes) => change({ notes })}
      />
    </ModalScreen>
  );
}

export default function TaskScreen() {
  const { id, date, type } = useLocalSearchParams<{ id?: string; date?: string; type?: TaskType }>();
  const task = useTask(id);

  if (!id) return <TaskForm type={type} date={date ?? toIsoDate(new Date())} />;
  return (
    <View className="flex-1 bg-page">
      <Loaded query={task}>{(data) => <TaskForm key={data.id} task={data} date={data.dueDate} />}</Loaded>
    </View>
  );
}
