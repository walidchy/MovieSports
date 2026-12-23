import React from 'react';
import Circuit, { hasCircuit } from '../f1/Circuit';

// The playing field of each sport, drawn as its markings. Formula 1 opens on the next race's circuit.
const fields = {
  football: (
    <>
      <path d="M2 2H698V438H2ZM350 2V438M2 100H112V340H2M2 162H44V278H2M698 100H588V340H698M698 162H656V278H698" />
      <circle cx="350" cy="220" r="70" />
      <path d="M112 172A58 58 0 0 1 112 268M588 172A58 58 0 0 0 588 268M2 18A16 16 0 0 0 18 2M682 2A16 16 0 0 0 698 18M18 438A16 16 0 0 0 2 422M698 422A16 16 0 0 0 682 438" />
      <g fill="currentColor" stroke="none"><circle cx="350" cy="220" r="5" /><circle cx="78" cy="220" r="5" /><circle cx="622" cy="220" r="5" /></g>
    </>
  ),
  basketball: (
    <>
      <path d="M2 2H698V438H2ZM350 2V438M2 150H176V290H2M698 150H524V290H698M2 36H86A200 200 0 0 1 86 404H2M698 36H614A200 200 0 0 0 614 404H698" />
      <circle cx="350" cy="220" r="56" /><circle cx="350" cy="220" r="20" />
      <circle cx="176" cy="220" r="56" /><circle cx="524" cy="220" r="56" />
      <path d="M38 198V242M662 198V242" /><circle cx="50" cy="220" r="10" /><circle cx="650" cy="220" r="10" />
    </>
  ),
};

export default function SportHead({ sport, id, title, circuit, children }) {
  return (
    <header className="sport-head">
      {fields[sport]
        ? <svg viewBox="0 0 700 440" fill="none" stroke="currentColor" strokeWidth="4" aria-hidden="true">{fields[sport]}</svg>
        : hasCircuit(circuit) && <Circuit id={circuit} lap />}
      <div className="frame">
        <h1 className="page-title" id={id}>{title}</h1>
        {children}
      </div>
    </header>
  );
}
