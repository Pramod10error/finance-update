import { useEffect } from 'react';
import { X } from 'lucide-react';
import { cn } from './Button';

const Modal = ({ isOpen, onClose, title, children, className }) => {
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = 'unset';
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 backdrop-blur-sm transition-opacity"
        style={{ background: 'rgba(3,3,5,0.75)' }}
        onClick={onClose}
      />
      {/* Panel */}
      <div
        className={cn(
          'relative z-50 w-full max-w-lg rounded-2xl p-6 sm:p-8 shadow-[0_0_60px_rgba(0,0,0,0.7)] animate-in fade-in zoom-in-95 duration-200 border',
          className
        )}
        style={{
          background: 'var(--bg-card)',
          borderColor: 'var(--border-hover)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
        }}
      >
        {/* Inner top shine */}
        <div className="absolute inset-x-0 top-0 h-px rounded-t-2xl bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />

        <div className="flex items-center justify-between mb-6">
          {title && (
            <h2 className="text-lg font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              {title}
            </h2>
          )}
          <button
            onClick={onClose}
            className="rounded-full p-2 transition-colors hover:bg-white/10"
            style={{ color: 'var(--text-muted)' }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default Modal;
