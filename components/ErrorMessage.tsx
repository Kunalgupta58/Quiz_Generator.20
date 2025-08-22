
import React from 'react';

interface ErrorMessageProps {
  message: string;
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({ message }) => {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-slate-800/80 rounded-2xl p-4">
      <div className="text-center bg-red-900/50 border border-red-700 text-red-300 p-6 rounded-lg">
        <h3 className="font-bold text-lg mb-2">An Error Occurred</h3>
        <p className="text-sm">{message}</p>
      </div>
    </div>
  );
};

export default ErrorMessage;
