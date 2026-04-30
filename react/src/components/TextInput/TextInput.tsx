import React from 'react';

interface TextInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  maxLength?: number;
  placeholder?: string;
  className?: string;
}

export const TextInput = ({ maxLength, placeholder, className = "", ...props }: TextInputProps) => (
  <div className={`flex-grow-1`}>
    <input type="text" className={`form-control ${className}`} placeholder={placeholder} maxLength={maxLength} {...props} />
  </div>
);
