import { useCallback, useEffect, useRef, useState } from 'react';
import Icon from '../../lib/icons.jsx';

export function useToast() {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  const showToast = useCallback((message, tone = 'ok') => {
    setToast({ message, tone });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 3800);
  }, []);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  return { toast, showToast };
}

export function AdminToast({ toast }) {
  if (!toast) return null;
  return (
    <div className={`toast admin-toast ${toast.tone === 'error' ? 'toast-error' : ''}`} role="status" aria-live="polite">
      <Icon name={toast.tone === 'error' ? 'close' : 'check'} size={16} />
      <span>{toast.message}</span>
    </div>
  );
}

const TONES = {
  live: 'live',
  draft: 'draft',
  sold: 'sold',
  rented: 'rented',
  new: 'new',
  contacted: 'contacted',
  'viewing booked': 'booked',
  closed: 'closed',
  available: 'live',
};

export function StatusBadge({ status, label }) {
  const tone = TONES[status] || 'draft';
  return <span className={`badge badge-${tone}`}>{label || status}</span>;
}

export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return undefined;
    function onKey(event) {
      if (event.key === 'Escape') onCancel();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;
  return (
    <div className="modal-layer">
      <button type="button" className="modal-backdrop" aria-label="Cancel" onClick={onCancel} />
      <div className="modal" role="alertdialog" aria-modal="true" aria-label={title}>
        <h2 className="modal-title">{title}</h2>
        <div className="modal-body">{children}</div>
        <div className="modal-actions">
          <button type="button" className="btn btn-outline btn-sm" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button type="button" className="btn btn-danger btn-sm" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
