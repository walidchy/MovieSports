import React, { useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';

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

  return (
    <form role="search" className="search" onSubmit={(event) => {
      event.preventDefault();
      clearTimeout(timer.current);
      onSearch(value.trim());
    }}>
      <Search aria-hidden="true" size={20} />
      <input ref={input} type="search" value={value} onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder} aria-label={placeholder} />
      {value && (
        <button type="button" className="icon-button" aria-label="Clear search" onClick={() => {
          clearTimeout(timer.current);
          onChange('');
          onSearch('');
          input.current?.focus();
        }}><X aria-hidden="true" size={18} /></button>
      )}
    </form>
  );
}
