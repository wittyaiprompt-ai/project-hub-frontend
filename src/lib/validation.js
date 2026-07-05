export const NAME_REGEX = /^[a-zA-Z\s'-]+$/;

export const sanitizeName = (value) => value.replace(/[^a-zA-Z\s'-]/g, '');

export const validators = {
  name: (value) => {
    const trimmed = value.trim();
    if (!trimmed) return 'Name is required';
    if (trimmed.length < 2) return 'At least 2 characters';
    if (!NAME_REGEX.test(trimmed)) return 'Letters only — no numbers or symbols';
    return '';
  },

  email: (value) => {
    const trimmed = value.trim();
    if (!trimmed) return 'Email is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return 'Enter a valid email';
    return '';
  },

  password: (value) => {
    if (!value) return 'Password is required';
    if (value.length < 6) return 'At least 6 characters';
    return '';
  },

  required: (value, label = 'This field') => {
    if (!value.trim()) return `${label} is required`;
    return '';
  },
};
