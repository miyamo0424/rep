import React from 'react';

export default function Button({
  children,
  variant = 'primary',
  disabled = false,
  onClick,
}: {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  disabled?: boolean;
  onClick?: () => void;
}) {
  const cls = `btn ${variant}` + (disabled ? ' disabled' : '');
  return (
    <button className={cls} disabled={disabled} onClick={onClick}>
      {children}
    </button>
  );
}
