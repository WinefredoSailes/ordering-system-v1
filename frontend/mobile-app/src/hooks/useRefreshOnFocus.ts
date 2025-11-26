import { useEffect } from 'react';
import { useIsFocused } from '@react-navigation/native';

/**
 * Custom hook: runs `callback` every time the screen is focused.
 * @param callback Function to call when the screen is focused
 */
export default function useRefreshOnFocus(callback: () => void | Promise<void>) {
  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) {
      callback();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFocused]);
}
