'use client';

export default function Spinner({ large }) {
  return <div className={large ? 'spinner spinner-lg' : 'spinner'} />;
}
