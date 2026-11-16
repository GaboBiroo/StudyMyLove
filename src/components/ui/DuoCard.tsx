import React from 'react';

export interface DuoCardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  padded?: boolean;
  children: React.ReactNode;
}

export const DuoCard: React.FC<DuoCardProps> = ({
  interactive = false,
  padded = true,
  className = '',
  children,
  ...props
}) => {
  return (
    <div
      className={`bg-white rounded-2xl border-2 border-[#E5E5E5] transition-all duration-180 ${
        padded ? 'p-4 sm:p-5' : ''
      } ${
        interactive
          ? 'border-b-4 hover:-translate-y-0.5 hover:border-[#AFAFAF] cursor-pointer'
          : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
