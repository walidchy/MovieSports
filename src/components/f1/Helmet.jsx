import React from 'react';

// A driver is shown by their team's colours and their racing number.
export default function Helmet({ number }) {
  return (
    <svg className="helmet" viewBox="0 0 120 104" aria-hidden="true">
      <path fill="var(--shell)" d="M8 58C6 26 30 5 62 5c30 0 49 16 52 41 1 9-1 15-3 19 2 9-2 20-12 26-7 4-16 6-24 6L34 99C18 99 9 86 8 58Z" />
      <path fill="var(--stripe)" d="M13 40C20 18 38 6 62 5c8 0 15 1 21 3C58 9 38 20 30 46l-3 14-19-3c0-6 2-12 5-17Z" />
      <path fill="#fff" fillOpacity=".28" d="M30 46C38 20 58 9 83 8c4 1 8 3 11 5-24 0-44 12-51 34l-2 9-13-2Z" />
      <path fill="#14171d" d="M56 38c18-5 38-6 56-2 2 6 3 12 2 18-1 5-2 8-3 11l-34 2c-14 0-23-8-24-19 0-5 1-8 3-10Z" />
      <path fill="#5c6a80" d="M62 42c14-3 30-4 45-2l1 6c-15-2-31-1-46 3-2-1-3-5 0-7Z" />
      <path fill="#000" fillOpacity=".17" d="M34 99c18 2 38 0 49-3 14-3 26-10 28-23l-3-1c-6 8-20 12-36 13-22 2-42 0-58-8 4 14 9 22 20 22Z" />
      <path stroke="#14171d" strokeWidth="3" strokeLinecap="round" d="M88 80h13M86 87h11" />
      <circle cx="52" cy="50" r="6" fill="#14171d" /><circle cx="52" cy="50" r="2.4" fill="#c5ccd6" />
      {number && <text x="43" y="84" textAnchor="middle" fill="var(--ink)">{number}</text>}
    </svg>
  );
}
