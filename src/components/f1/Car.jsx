import React from 'react';

export default function Car() {
  return (
    <svg className="car" viewBox="0 0 300 78" aria-hidden="true">
      <path fill="var(--stripe)" d="M8 14h26l5 24H16z" />
      <path fill="#16181d" d="M20 38h8l10 12h-9zM40 62h222v4H48z" />
      <path fill="var(--shell)" d="M30 50c18-9 44-12 62-20 10-5 20-10 34-10 16 0 24 7 38 12 30 9 64 12 96 21 6 2 9 5 10 9l-66 2H46c-9 0-15-5-16-14Z" />
      <path fill="var(--stripe)" d="M54 57c30-5 58-11 90-11 44 0 84 6 122 11l4 5H52z" />
      <path fill="#16181d" d="M128 20c4-7 12-10 20-8 6 1 9 4 11 9l-4 10-27-2z" />
      <path fill="#eef0f3" d="M136 23a9 9 0 0 1 18 0v5h-18z" />
      <path fill="none" stroke="#16181d" strokeWidth="4" strokeLinecap="round" d="M124 27c6-13 24-21 40-13 7 4 11 10 15 20" />
      <path fill="var(--stripe)" d="M258 60h32l4 7h-42z" />
      {[[66, 54, 19], [230, 55, 18]].map(([x, y, r]) => (
        <g key={x}>
          <circle cx={x} cy={y} r={r} fill="#16181d" />
          <circle cx={x} cy={y} r={r - 3.6} fill="none" stroke="#ffd53d" strokeWidth="1.6" />
          <circle cx={x} cy={y} r={r / 2} fill="#3b414c" /><circle cx={x} cy={y} r="3" fill="#c9ced6" />
        </g>
      ))}
    </svg>
  );
}
