'use client';

export default function UserAvatar({ name, size = 'md', title }) {
  const initials = name
    ?.split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || '?';

  return (
    <span
      className={`avatar avatar-${size}`}
      title={title || name}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}
