import React, { createContext, useContext, useState, useCallback } from 'react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

const TOAST_DURATION = 3500; // 3.5 ثانیه

const typeStyles: Record<ToastType, { bg: string; border: string; icon: string; iconColor: string }> = {
  success: {
    bg: 'bg-white',
    border: 'border-emerald-300',
    icon: 'fa-circle-check',
    iconColor: 'text-emerald-500',
  },
  error: {
    bg: 'bg-white',
    border: 'border-red-300',
    icon: 'fa-circle-xmark',
    iconColor: 'text-red-500',
  },
  warning: {
    bg: 'bg-white',
    border: 'border-amber-300',
    icon: 'fa-triangle-exclamation',
    iconColor: 'text-amber-500',
  },
  info: {
    bg: 'bg-white',
    border: 'border-blue-300',
    icon: 'fa-circle-info',
    iconColor: 'text-blue-500',
  },
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    const id = Math.random().toString(36).slice(2, 11);
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, TOAST_DURATION);
  }, []);

  const dismiss = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast) => {
          const style = typeStyles[toast.type];
          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-xl shadow-2xl border-2 ${style.bg} ${style.border} min-w-[280px] max-w-md`}
            >
              <i className={`fas ${style.icon} ${style.iconColor} text-lg mt-0.5 flex-shrink-0`}></i>
              <p className="flex-1 text-sm text-slate-700 leading-relaxed">{toast.message}</p>
              <button
                onClick={() => dismiss(toast.id)}
                className="text-slate-400 hover:text-slate-600 flex-shrink-0"
              >
                <i className="fas fa-times text-xs"></i>
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
};