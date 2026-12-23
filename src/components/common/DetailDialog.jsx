import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ExternalLink, X } from 'lucide-react';

export default function DetailDialog({ title, subtitle, closeLabel = 'Close details', tone, backdrop, banner, onClose, children }) {
  const ref = useRef(null);
  const close = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    const trigger = document.activeElement;
    const overflow = document.body.style.overflow;
    dialog.showModal();
    close.current?.focus();
    document.body.style.overflow = 'hidden';

    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
      trigger?.focus({ preventScroll: true });
    };
  }, []);

  return createPortal(
    <dialog ref={ref} className="sheet-dialog" data-tone={tone} aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="sheet-scroll">
        <header className="sheet-head" style={backdrop ? { backgroundImage: `url("${encodeURI(backdrop)}")` } : undefined}>
          <button ref={close} className="icon-button sheet-close" type="button" onClick={onClose} aria-label={closeLabel}>
            <X aria-hidden="true" size={22} />
          </button>
          {subtitle && <p>{subtitle}</p>}
          <h2 id={titleId}>{title}</h2>
          {banner}
        </header>
        <div className="sheet-body">{children}</div>
      </div>
    </dialog>,
    document.body,
  );
}

export function DetailFacts({ rows }) {
  const values = rows.filter(([, value]) => value != null && value !== '' && value !== 'N/A');
  if (!values.length) return null;
  return <dl className="facts">{values.map(([label, value]) => (
    <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
  ))}</dl>;
}

export function DetailLink({ href, children }) {
  if (!/^https?:\/\//i.test(href ?? '')) return null;
  return <a className="button" href={href} target="_blank" rel="noopener noreferrer">{children}<ExternalLink aria-hidden="true" size={16} /></a>;
}
