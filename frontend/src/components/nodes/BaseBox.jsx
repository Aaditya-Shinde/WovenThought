import React from 'react';
import { NodeResizer } from '@xyflow/react';

export const BaseBox = ({
  selected,
  borderColor = 'transparent',
  selectedBorderColor = '#9ca3af',
  resizerColor = '#3b82f6',
  children,
}) => {
  return (
    <div
      style={{
        backgroundColor: '#374151',
        borderRadius: '16px',
        padding: '16px',
        position: 'relative',
        boxSizing: 'border-box',
        cursor: 'pointer',
        border: selected ? `2px solid ${selectedBorderColor}` : `2px solid ${borderColor}`,
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        width: '100%',
        height: 'auto',
        minWidth: '280px',
        transition: 'border 0.2s ease-in-out',
      }}
    >
      <NodeResizer
        color={resizerColor}
        isVisible={selected}
        direction="horizontal"
        minWidth={280}
        handleStyle={{ width: 8, height: 8, borderRadius: 2 }}
      />
      {children}
    </div>
  );
};