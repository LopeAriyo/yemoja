import type { Task } from '@yemoja/contract';
import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { formatShort } from '@/lib/format';
import { STATUS_LABELS, TASK_LABELS } from '@/lib/labels';
import { useSend } from '@/lib/queries';
import { useColours } from '@/theme/ThemeProvider';

export function TaskRow({ task }: { task: Task }) {
  const colours = useColours();
  const router = useRouter();
  const send = useSend();
  const { id, conversationId: _conversationId, ...input } = task;
  const isDone = task.status === 'done';

  return (
    <View className="flex-row items-center gap-3">
      <Pressable
        role="checkbox"
        aria-checked={isDone}
        aria-label={`${task.title}, done`}
        disabled={send.isPending}
        onPress={() =>
          send.mutate({
            method: 'PUT',
            path: `/tasks/${id}`,
            body: { ...input, status: isDone ? 'to_do' : 'done' },
          })
        }
        className="h-11 w-11 items-center justify-center active:opacity-60">
        <View
          className={`h-7 w-7 items-center justify-center rounded-lg border-2 border-primary ${isDone ? 'bg-primary' : ''}`}>
          {isDone && <Icon name="check" size={16} color={colours['on-primary']} />}
        </View>
      </Pressable>
      <View className="flex-1">
        <Card
          label={`${task.title}, ${formatShort(task.dueDate)}`}
          onPress={() => router.push({ pathname: '/task', params: { id } })}>
          <Text className={`type-body-strong text-ink ${isDone ? 'line-through' : ''}`}>{task.title}</Text>
          <Text className="type-small mt-1 text-ink">
            {[
              formatShort(task.dueDate),
              task.title !== TASK_LABELS[task.type] && TASK_LABELS[task.type],
              STATUS_LABELS[task.status],
              task.conversationId && 'From Chat',
            ]
              .filter(Boolean)
              .join('  ·  ')}
          </Text>
        </Card>
      </View>
    </View>
  );
}
