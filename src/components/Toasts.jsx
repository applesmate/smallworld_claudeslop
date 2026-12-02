import { useCallback, useState } from 'react';

export function useToasts() {
  const [toasts, setToasts] = useState([]);
  const toast = useCallback((text) => {
    const id = Math.random();
    setToasts((list) => [...list.slice(-2), { id, text: String(text) }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 3200);
  }, []);
  return { toasts, toast };
}

export function Toasts({ toasts }) {
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => <div key={t.id} className="toast">{t.text}</div>)}
    </div>
  );
}
