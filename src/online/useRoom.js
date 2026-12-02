// Keeps a room's document and its seat list in sync while a room code is open.
import { useEffect, useRef } from 'react';
import { watchRoom, watchSeats } from './roomService.js';

export function useRoom({ db, code, onRoom, onSeats, onError }) {
  const handlers = useRef({});
  handlers.current = { onRoom, onSeats, onError };
  useEffect(() => {
    if (!db || !code) return undefined;
    const slow = setTimeout(() => handlers.current.onError && handlers.current.onError('The room is slow to answer — still trying…'), 10000);
    const stopRoom = watchRoom(db, code, (room) => { clearTimeout(slow); handlers.current.onRoom(room); },
      (e) => { clearTimeout(slow); handlers.current.onError && handlers.current.onError('Room connection error: ' + (e && e.message ? e.message : e)); });
    const stopSeats = watchSeats(db, code, (seats) => handlers.current.onSeats(seats));
    return () => {
      clearTimeout(slow);
      for (const stop of [stopRoom, stopSeats]) if (typeof stop === 'function') stop();
    };
  }, [db, code]);
}
