import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatDate, shiftDate } from '../../utils/schedule';

const at = (date, options) => formatDate(`${date}T12:00:00`, options);

// A week around the chosen day. The date field reaches any other one.
export default function DayStrip({ date, today, onChange }) {
  const days = [-3, -2, -1, 0, 1, 2, 3].map((step) => shiftDate(date, step));

  return (
    <div className="days" role="group" aria-label="Choose a day">
      <button type="button" className="icon-button" aria-label="Previous day" onClick={() => onChange(days[2])}><ChevronLeft aria-hidden="true" /></button>
      {days.map((day) => (
        <button type="button" className="day" key={day} aria-pressed={day === date} aria-label={at(day, { weekday: 'long', day: 'numeric', month: 'long' })} onClick={() => onChange(day)}>
          <span>{day === today ? 'Today' : at(day, { weekday: 'short' })}</span>
          <b>{at(day, { day: 'numeric' })}</b>
          <span>{at(day, { month: 'short' })}</span>
        </button>
      ))}
      <button type="button" className="icon-button" aria-label="Next day" onClick={() => onChange(days[4])}><ChevronRight aria-hidden="true" /></button>
    </div>
  );
}
