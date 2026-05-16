import { forwardRef } from 'react';
import { cn } from './Button';

const Input = forwardRef(({ className, type = 'text', label, error, ...props }, ref) => {
  return (
    <div className="w-full flex flex-col gap-1.5">
      {label && (
        <label className="text-sm font-medium ml-1" style={{ color: 'var(--text-secondary)' }}>
          {label}
        </label>
      )}
      <input
        type={type}
        className={cn(
          'themed-input flex h-11 w-full rounded-xl px-4 py-2 text-sm focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
          error && 'border-rose-500/60 focus:border-rose-500/60',
          className
        )}
        ref={ref}
        {...props}
      />
      {error && (
        <span className="text-xs text-rose-400 ml-1">{error}</span>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
