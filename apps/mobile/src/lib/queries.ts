import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  Conversation,
  ConversationSummary,
  CycleView,
  DayLog,
  Entry,
  Home,
  Insights,
  Journal,
  MomentCard,
  Month,
  Persona,
  Quiz,
  Report,
  Task,
  VoiceScript,
} from '@yemoja/contract';

import { request, type Method } from './api';
import { loadOwnAccounts } from './accounts';

const get = <Result>(path: string) => ({
  queryKey: [path],
  queryFn: () => request<Result>('GET', path),
});

export const usePersonas = () => useQuery(get<Persona[]>('/personas'));
export const useQuiz = () => useQuery(get<Quiz>('/quiz'));
/** The accounts signed up for on this device, newest first. */
export const useOwnAccounts = () => useQuery({ queryKey: ['own-accounts'], queryFn: loadOwnAccounts });
export const useHome = () => useQuery(get<Home>('/home'));
/** Every month at once, so the calendar can scroll without waiting. */
export const useCalendar = () => useQuery(get<Month>('/calendar'));
const search = (text: string) => (text.trim() ? `?search=${encodeURIComponent(text.trim())}` : '');
export const useHistory = (text: string) =>
  useQuery({ ...get<DayLog[]>(`/history${search(text)}`), placeholderData: keepPreviousData });
export const useUpcoming = (text: string) =>
  useQuery({ ...get<Task[]>(`/upcoming${search(text)}`), placeholderData: keepPreviousData });
export const useTask = (id?: string) => useQuery({ ...get<Task>(`/tasks/${id}`), enabled: !!id });
export const useJournals = () => useQuery(get<Journal[]>('/journals'));
/** The morning and evening cards. */
export const useMoments = () => useQuery(get<MomentCard[]>('/moments'));
export const useEntry = (id?: string) => useQuery({ ...get<Entry>(`/entries/${id}`), enabled: !!id });
export const useVoiceScripts = () => useQuery(get<VoiceScript[]>('/voice/scripts'));
export const useInsights = () => useQuery(get<Insights>('/insights'));
/** Keeps the last one on screen while stepping back, so the page does not jump. */
export const useCycleView = (back: number) =>
  useQuery({
    ...get<CycleView | null>(`/insights/cycle?back=${back}`),
    placeholderData: keepPreviousData,
  });
export const useReports = () => useQuery(get<Pick<Report, 'id' | 'from' | 'to' | 'title'>[]>('/reports'));
export const useReport = (id?: string) => useQuery({ ...get<Report>(`/reports/${id}`), enabled: !!id });
export const useConversations = () => useQuery(get<ConversationSummary[]>('/conversations'));
export const useConversation = (id: string) => useQuery(get<Conversation>(`/conversations/${id}`));

interface SendInput {
  method: Exclude<Method, 'GET'>;
  path: string;
  body?: unknown;
}

/**
 * Sends a change, then refreshes everything on screen. One change can move the
 * prediction, the patterns and the cards, and only the server knows which.
 */
export function useSend<Result = { ok: true }>() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ method, path, body }: SendInput) => request<Result>(method, path, body),
    onSuccess: () => client.invalidateQueries(),
  });
}

/** Puts each reply on screen straight away, without fetching it again. */
export function useSendToChat() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ path, body }: Pick<SendInput, 'path' | 'body'>) =>
      request<Conversation>('POST', path, body),
    onSuccess: (conversation) => {
      client.setQueryData([`/conversations/${conversation.id}`], conversation);
      // Not waited for, so the reply never sits behind a refresh of the tabs.
      void client.invalidateQueries({
        predicate: ({ queryKey }) => queryKey[0] !== `/conversations/${conversation.id}`,
      });
    },
  });
}
