import React from 'react';

interface TextInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  maxLength?: number;
  placeholder?: string;
}

export const TextInput = ({ maxLength, placeholder, ...props }: TextInputProps) => (
  <input type="text" className="form-control" placeholder={placeholder} maxLength={maxLength} {...props} />
);
