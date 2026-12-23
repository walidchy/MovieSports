import React from 'react';
import flags from '../../data/flags';

export default function Flag({ of }) {
  const Icon = flags[of];
  return Icon ? <Icon className="flag" aria-hidden="true" /> : null;
}
