import React from 'react';

interface LoaderProps {
  label?: string;
}

export const Loader: React.FC<LoaderProps> = ({ label = 'Loading...' }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-[#52525B]" role="status" aria-live="polite">
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#D4CFC7] border-t-[#1B263B]" />
      <span className="mt-3 text-sm font-medium">{label}</span>
    </div>
  );
};
