import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, className = '', hover = false }) => {
  return (
    <div 
      className={`bg-white/90 backdrop-blur-sm rounded-lg sm:rounded-xl shadow-md border border-purple-100/50 p-3 sm:p-4 lg:p-6 focus:outline-none ${
        hover ? 'hover:shadow-lg hover:border-purple-200 transition-all duration-200 cursor-pointer' : ''
      } ${className}`}
      tabIndex={hover ? 0 : undefined}
      role={hover ? 'button' : undefined}
    >
      {children}
    </div>
  );
};

interface CardHeaderProps {
  children: React.ReactNode;
  className?: string;
}

export const CardHeader: React.FC<CardHeaderProps> = ({ children, className = '' }) => {
  return (
    <div className={`mb-4 ${className}`}>
      {children}
    </div>
  );
};

interface CardTitleProps {
  children: React.ReactNode;
  className?: string;
}

export const CardTitle: React.FC<CardTitleProps> = ({ children, className = '' }) => {
  return (
    <h3 className={`text-xl font-semibold bg-gradient-to-r from-blue-700 to-purple-700 bg-clip-text text-transparent ${className}`} id={typeof children === 'string' ? children.toLowerCase().replace(/\s+/g, '-') : undefined}>
      {children}
    </h3>
  );
};

interface CardContentProps {
  children: React.ReactNode;
  className?: string;
}

export const CardContent: React.FC<CardContentProps> = ({ children, className = '' }) => {
  return (
    <div className={className}>
      {children}
    </div>
  );
};