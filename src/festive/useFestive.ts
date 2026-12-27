import { useCallback, useLayoutEffect, useState } from 'react';

/** Set to false after the holidays: the theme stays available through the snowflake button. */
const ON_BY_DEFAULT = true;
const STORAGE_KEY = 'musoquiz:festive';

function loadChoice(): boolean {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === null ? ON_BY_DEFAULT : saved === 'on';
  } catch {
    return ON_BY_DEFAULT;
  }
}

/** Holiday theme switch. Styles in festive.css apply only under the `festive` class. */
export function useFestive() {
  const [festive, setFestive] = useState(loadChoice);

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('festive', festive);
  }, [festive]);

  const toggleFestive = useCallback(() => {
    const next = !festive;
    setFestive(next);
    try {
      localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off');
    } catch {
      // The choice just won't be remembered.
    }
  }, [festive]);

  return { festive, toggleFestive };
}
