import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md'
}) => {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    // Prevent body scrolling when modal is open
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-sm mx-4',
    md: 'max-w-lg mx-4',
    lg: 'max-w-2xl mx-4'
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        <div
          className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm transition-opacity" 
          onClick={onClose}
          aria-hidden="true" 
          role="presentation"
        />
        <div 
          className={`relative bg-white/95 backdrop-blur-md rounded-xl shadow-2xl border border-purple-100 w-full ${sizeClasses[size]} p-4 sm:p-6 transform transition-all`}
          role="dialog"
          aria-modal="true"
          aria-labelledby={`modal-title-${title.toLowerCase().replace(/\s+/g, '-')}`}
        >
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <h2 
              id={`modal-title-${title.toLowerCase().replace(/\s+/g, '-')}`}
              className="text-lg sm:text-xl font-semibold bg-gradient-to-r from-blue-700 to-purple-700 bg-clip-text text-transparent"
            >
              {title}
            </h2>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onClose}
              className="p-1 sm:p-2"
              aria-label="Close"
              title="Close"
            >
              <X size={20} />
            </Button>
          </div>
          <div className="max-h-[calc(100vh-10rem)] overflow-y-auto">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};