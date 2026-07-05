'use client';

export default function Input({ label, error, ...props }) {
  return (
    <div className="input-group">
      {label && <label htmlFor={props.id}>{label}</label>}
      <input {...props} />
      {error && <span className="error-msg">{error}</span>}
    </div>
  );
}
