import React from 'react';

export const Section = ({
  textColor = '#f3f4f6',
  borderColor = '#374151',
  backgroundColor = '#1f2937',
  children,
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '56px',
        backgroundColor,
        borderRadius: '8px',
        padding: '14px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxSizing: 'border-box',
        border: `1px solid ${borderColor}`,
        color: textColor,
      }}
    >
      {children}
    </div>
  );
};