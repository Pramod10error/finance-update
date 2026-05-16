import { forwardRef } from 'react';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

export const cn = (...inputs) => twMerge(clsx(inputs));

const Button = forwardRef(({ className, variant = 'primary', size = 'md', children, ...props }, ref) => {
  const base = 'relative inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none select-none';

  const variants = {
    primary:   'bg-indigo-600 text-white hover:bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.3)] hover:shadow-[0_0_25px_rgba(99,102,241,0.5)] focus:ring-indigo-500 focus:ring-offset-[var(--bg-base)]',
    secondary: 'text-white border border-white/10 hover:border-white/20 focus:ring-white/20 focus:ring-offset-[var(--bg-base)]',
    outline:   'border border-indigo-500/40 text-indigo-400 hover:bg-indigo-500/10 focus:ring-indigo-500 focus:ring-offset-[var(--bg-base)]',
    ghost:     'hover:bg-white/5 focus:ring-white/10 focus:ring-offset-[var(--bg-base)]',
    danger:    'bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/30 focus:ring-rose-500 focus:ring-offset-[var(--bg-base)]',
  };

  const sizes = {
    sm:   'h-8 px-3 text-xs',
    md:   'h-11 px-5 text-sm tracking-wide',
    lg:   'h-12 px-8 text-base',
    icon: 'h-10 w-10',
  };

  // secondary needs dynamic bg for light/dark
  const dynamicStyle = variant === 'secondary'
    ? { background: 'var(--bg-input)', color: 'var(--text-primary)' }
    : variant === 'ghost'
    ? { color: 'var(--text-secondary)' }
    : {};

  return (
    <button
      ref={ref}
      className={cn(base, variants[variant], sizes[size], className)}
      style={dynamicStyle}
      {...props}
    >
      {children}
    </button>
  );
});

Button.displayName = 'Button';
export default Button;
