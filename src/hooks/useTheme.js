
import { useEffect } from 'react';

const THEME_KEY = 'nexora-theme';

export function useTheme() {
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.style.colorScheme = 'dark';

    try {
      localStorage.setItem(THEME_KEY, 'dark');
    } catch {
      // Dark mode remains active for the current session.
    }
  }, []);

  const setTheme = () => {};
  const toggleTheme = () => {};

  return {
    theme: 'dark',
    setTheme,
    toggleTheme,
  };
}
