import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';

// Asks in place before it empties a collection.
export default function RemoveAll({ count, noun, onRemove }) {
  const [asking, setAsking] = useState(false);

  if (!asking) {
    return (
      <button type="button" className="button" onClick={() => setAsking(true)}>
        <Trash2 aria-hidden="true" size={18} />Remove all
      </button>
    );
  }
  return (
    <div className="remove-all" role="group" aria-label={`Remove all ${noun}`}>
      <span>Remove {count} {noun}?</span>
      <button type="button" className="button button-danger" autoFocus onClick={() => { setAsking(false); onRemove(); }}>Remove</button>
      <button type="button" className="button" onClick={() => setAsking(false)}>Keep</button>
    </div>
  );
}
