import { motion, AnimatePresence } from 'framer-motion';
import React from 'react';

export type AlertType = 'error' | 'success' | 'info';

export function Alert({
  type = 'info',
  title,
  message,
}: {
  type?: AlertType;
  title?: string;
  message: string;
}) {
  const colors = {
    error: {
      border: 'border-[1px] border-[#FF7A45]/30',
      text: 'text-[#FF9A66]',
      accent: 'shadow-[0_6px_30px_rgba(255,122,69,0.12)]',
      bg: 'bg-black/40',
    },
    success: {
      border: 'border-[1px] border-[#00D2C6]/20',
      text: 'text-[#7FF3E8]',
      accent: 'shadow-[0_6px_30px_rgba(0,210,198,0.12)]',
      bg: 'bg-black/30',
    },
    info: {
      border: 'border-[1px] border-[#00D2C6]/12',
      text: 'text-[#9EEDE5]',
      accent: '',
      bg: 'bg-black/20',
    },
  } as const;

  const c = colors[type];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.28 }}
        className={`rounded-lg p-4 ${c.bg} ${c.border} ${c.accent} backdrop-blur-sm`}
        role="alert"
        aria-live="polite"
      >
        <div className="flex items-start gap-3">
          <div className="flex-none mt-0.5">
            {type === 'error' ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="opacity-95">
                <circle cx="12" cy="12" r="10" stroke="#FF8C5A" strokeWidth="1.6" fill="#2a0f06" />
                <path d="M12 8v5" stroke="#FFF" strokeWidth="1.6" strokeLinecap="round" />
                <path d="M12 16h.01" stroke="#FFF" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="opacity-95">
                <circle cx="12" cy="12" r="10" stroke="#00D2C6" strokeWidth="1.6" fill="#021019" />
                <path d="M9 12l2 2 4-4" stroke="#FFF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>

          <div className="min-w-0">
            {title && <div className={`text-sm font-semibold ${c.text}`}>{title}</div>}
            <div className="text-sm text-[var(--neri-silver)] break-words">{message}</div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

export default Alert;
