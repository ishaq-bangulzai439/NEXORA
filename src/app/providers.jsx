import { useTheme } from '../hooks/useTheme';
import { ThemeContext } from './theme-context';

export function Providers({ children }) {
  const themeControls = useTheme();

  return (
    <ThemeContext.Provider value={themeControls}>
      {children}
    </ThemeContext.Provider>
  );
}
