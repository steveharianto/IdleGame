import { useEffect } from 'react';

function Modal({ isOpen, onClose, title, titleVariant = 'prestige', children }) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={onClose}
    >
      <div className="modal-content" onClick={(event) => event.stopPropagation()}>
        <h2 id="modal-title" className={`modal-title modal-title--${titleVariant}`}>
          {title}
        </h2>
        {children}
      </div>
    </div>
  );
}

export function InfoModal({ modal, onClose }) {
  return (
    <Modal
      isOpen={Boolean(modal)}
      onClose={onClose}
      title={modal?.title || 'Notice'}
      titleVariant="prestige"
    >
      <p className="modal-message">{modal?.message}</p>
      <div className="modal-actions">
        <button type="button" className="modal-btn modal-btn--prestige" onClick={onClose}>
          Got it!
        </button>
      </div>
    </Modal>
  );
}

export function ConfirmModal({ modal, onConfirm, onCancel }) {
  const variant = modal?.variant || 'prestige';

  return (
    <Modal
      isOpen={Boolean(modal)}
      onClose={onCancel}
      title={modal?.title || 'Confirmation'}
      titleVariant={variant === 'danger' ? 'danger' : 'warning'}
    >
      <p className="modal-message">{modal?.message}</p>
      <div className="modal-actions">
        <button
          type="button"
          className={`modal-btn modal-btn--${variant}`}
          onClick={onConfirm}
        >
          {modal?.confirmLabel || 'Confirm'}
        </button>
        <button type="button" className="modal-btn modal-btn--cancel" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </Modal>
  );
}
