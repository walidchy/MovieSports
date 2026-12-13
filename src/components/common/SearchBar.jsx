import React, { useEffect, useRef } from 'react';

export default function SearchBar({ onSearch, placeholder = 'Search movies…', value = '', onChange }) {
  const input = useRef(null);
  const callback = useRef(onSearch);
  const timer = useRef(null);

  useEffect(() => {
    callback.current = onSearch;
  }, [onSearch]);

  useEffect(() => {
    timer.current = setTimeout(() => callback.current(value.trim()), value ? 300 : 0);
    return () => clearTimeout(timer.current);
  }, [value]);

  return <form role="search" className="film-search" onSubmit={(event) => {
    event.preventDefault();
    clearTimeout(timer.current);
    onSearch(value.trim());
  }}>
    <button type="submit" className="film-search-submit" aria-label="Search movies">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" strokeLinecap="round" />
      </svg>
    </button>
    <input ref={input} type="search" value={value} onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder} aria-label={placeholder} />
    {value && <button type="button" className="film-search-clear" aria-label="Clear search" onClick={() => {
      clearTimeout(timer.current);
      onChange('');
      onSearch('');
      input.current?.focus();
    }}>×</button>}
  </form>;
}
