import { useEffect } from 'react';

export function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="modal" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }} role="dialog" aria-modal="true" aria-label={title}>
      <div className="modal-in">
        <div className="row nowrap">
          <h2 className="modal-title">{title}</h2>
          <button className="sm grow-0" onClick={onClose}>Close</button>
        </div>
        {children}
      </div>
    </div>
  );
}
