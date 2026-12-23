import React from 'react';
import { Heart } from 'lucide-react';

export default function SaveButton({ saved, title, onToggle }) {
  return (
    <button type="button" className="save-button" aria-pressed={saved} aria-label={`Save ${title}`} onClick={onToggle}>
      <Heart aria-hidden="true" size={20} fill={saved ? 'currentColor' : 'none'} />
    </button>
  );
}
