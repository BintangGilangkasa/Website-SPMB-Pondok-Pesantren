import React from 'react';
import Alert from './Alert';

export default function AuthAlert({ type = 'error', message }) {
  if (!message) return null;

  return (
    <Alert
      variant={type === 'error' ? 'error' : 'success'}
      showIcon
      role={type === 'error' ? 'alert' : 'status'}
      ariaLive={type === 'error' ? 'assertive' : 'polite'}
      className="p-3.5 text-xs font-medium"
      message={message}
    />
  );
}
