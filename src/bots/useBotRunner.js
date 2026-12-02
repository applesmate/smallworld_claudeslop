// Plays bot turns one decision at a time on the device that runs the bots.
import { useEffect } from 'react';

export function useBotRunner({ game, drivesBots, delay, stepBot, onStuck }) {
  useEffect(() => {
    if (!drivesBots) return undefined;
    const timer = setTimeout(() => { if (!stepBot() && onStuck) onStuck(); }, delay);
    return () => clearTimeout(timer);
  }, [game, drivesBots, delay, stepBot, onStuck]);
}
