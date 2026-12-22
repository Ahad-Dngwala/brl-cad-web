import { classNames } from '@constants';
import { useModalScroll } from '@hooks';
import { CrossIcon } from '@icons';
import React, { useEffect, useId, useRef } from 'react';

import { Button } from './Button';
import { ClientOnlyPortal } from './ClientOnlyPortal.common';

interface IProps {
  className?: string
  title: string;
  children: any;
  onClose: () => void;
  closeLabel?: string;
}

export const Modal: React.FC<IProps> = ({
  className = '', title, children, onClose, closeLabel = 'Close dialog',
}) => {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useModalScroll(true);

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;

    const focusTimer = window.setTimeout(() => {
      const closeButton = dialogRef.current?.querySelector<HTMLButtonElement>('.modal-close');
      (closeButton ?? dialogRef.current)?.focus();
    }, 0);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, []);

  return (
    <ClientOnlyPortal selector="body">
      <div
        ref={dialogRef}
        className={classNames('modal', className)}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <div className="modal-header">
          <h1 id={titleId}>{title}</h1>
          <Button
            className="brl-button--reverse modal-close"
            aria-label={closeLabel}
            onClick={onClose}
          >
            <CrossIcon />
          </Button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </ClientOnlyPortal>
  );
};
