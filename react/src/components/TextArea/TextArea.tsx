import React from 'react';

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  placeholder?: string;
  resize?: 'none' | 'both' | 'horizontal' | 'vertical';
  style?: React.CSSProperties;
  maxLength?: number;
  className?: string;
}

export const TextArea = ({
  placeholder,
  resize = 'vertical',
  style,
  maxLength,
  className = "",
  ...props
}: TextAreaProps) => (
  <textarea
    className={`form-control ${className}`}
    rows={4}
    placeholder={placeholder}
    style={{ resize, ...style }}
    maxLength={maxLength}
    {...props}
  />
);
