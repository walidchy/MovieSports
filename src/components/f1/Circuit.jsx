import React from 'react';
import circuits from '../../data/circuits';

export const hasCircuit = (id) => Boolean(circuits[id]);
export const circuitLength = (id) => circuits[id] && `${(circuits[id].length / 1000).toFixed(3)} km`;

// The outline of the real track. With `lap`, a car drives round it.
export default function Circuit({ id, lap = false }) {
  const circuit = circuits[id];
  if (!circuit) return null;
  const [x, y] = circuit.path.match(/\d+/g);

  return (
    <svg className="circuit" viewBox="0 0 400 400" fill="none" stroke="currentColor" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d={circuit.path} />
      <circle className="circuit-start" cx={x} cy={y} r="11" />
      {lap && <circle className="circuit-car" r="13" style={{ offsetPath: `path('${circuit.path}')` }} />}
    </svg>
  );
}
