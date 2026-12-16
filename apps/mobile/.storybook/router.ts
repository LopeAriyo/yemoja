/** Stands in for Expo Router, so a whole screen can sit in a story. */
const stay = () => undefined;

export const useRouter = () => ({
  push: stay,
  replace: stay,
  back: stay,
  setParams: stay,
  dismissAll: stay,
  canGoBack: () => false,
  canDismiss: () => false,
});
export const useLocalSearchParams = () => ({});
export const Redirect = () => null;
