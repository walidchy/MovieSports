import React from 'react';

export default function Notice({ children, action, role }) {
  return <div className="notice" role={role}><p>{children}</p>{action}</div>;
}

export function Retry({ children, onRetry }) {
  return <Notice role="alert" action={<button type="button" className="button" onClick={onRetry}>Try again</button>}>{children}</Notice>;
}

// Empty shapes hold the space of what is about to arrive.
export function Placeholders({ label, count = 6, shape = 'poster' }) {
  return (
    <div className={shape === 'poster' ? 'poster-grid' : 'ticket-grid'} role="status" aria-label={label}>
      {Array.from({ length: count }, (_, index) => <span className={`placeholder placeholder-${shape}`} key={index} />)}
    </div>
  );
}
