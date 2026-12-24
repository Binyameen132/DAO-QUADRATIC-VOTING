import React, { useEffect, useRef } from 'react';
import { Icons } from './Icons';
import { useToast } from '../../context/ToastContext';

export function Button({ children, variant = 'primary', size = 'md', className = '', ...props }) {
  const sizeClass = size === 'sm' ? 'btn-sm' : '';
  return (
    <button className={`btn btn-${variant} ${sizeClass} ${className}`.trim()} {...props}>
      {children}
    </button>
  );
}

export function Card({ children, interactive = false, className = '', ...props }) {
  return (
    <div className={`card ${interactive ? 'card-interactive' : ''} ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}

export function Badge({ children, variant = 'neutral', className = '' }) {
  return <span className={`badge badge-${variant} ${className}`.trim()}>{children}</span>;
}

export function HashDisplay({ hash, start = 8, end = 6 }) {
  const { addToast } = useToast();

  if (!hash) return <span className="hash-chip">—</span>;

  const short = hash.length > start + end + 3 ? `${hash.slice(0, start)}...${hash.slice(-end)}` : hash;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(hash);
      addToast('Hash copied to clipboard', 'success');
    } catch {
      addToast('Unable to copy hash', 'warning');
    }
  };

  return (
    <span className="hash-chip" title={hash}>
      <span>{short}</span>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={`Copy full hash ${hash}`}
        style={{ display: 'inline-flex', color: 'var(--text-muted)' }}
      >
        <Icons.Copy />
      </button>
    </span>
  );
}

export function Modal({ isOpen, onClose, title, children, footer }) {
  const panelRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement;
    panelRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" ref={panelRef} tabIndex={-1}>
        <div className="modal-header">
          <h2 id="modal-title" className="card-title">
            {title}
          </h2>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClose}
            aria-label="Close modal"
          >
            <Icons.Close />
          </button>
        </div>
        <div>{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  variant = 'primary',
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant={variant} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>{message}</p>
    </Modal>
  );
}

export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="empty-state">
      {icon && <div style={{ color: 'var(--text-muted)' }}>{icon}</div>}
      <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>{title}</h3>
      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', maxWidth: '380px' }}>
        {description}
      </p>
      {action}
    </div>
  );
}

export function Skeleton({ width = '100%', height = '20px', style = {} }) {
  return <div className="skeleton" style={{ width, height, ...style }} aria-hidden="true" />;
}
