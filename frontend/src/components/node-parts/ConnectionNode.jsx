import React from 'react';
import { Handle } from '@xyflow/react';

export const ConnectionNode = ({
  type = 'target', // 'target' or 'source'
  position,        // Position.Top or Position.Bottom
  isActive = true,
  isConnected = false,
  style = {},
}) => {
  return (
    <Handle
      type={type}
      position={position}
      isConnectable={isActive}
      style={{
        width: '14px',
        height: '14px',
        borderRadius: '50%',
        border: isActive ? '2px solid #22c55e' : '2px solid #6b7280',
        backgroundColor: !isActive ? '#6b7280' : isConnected ? '#22c55e' : '#374151',
        boxSizing: 'border-box',
        cursor: isActive ? 'crosshair' : 'not-allowed',
        minWidth: 0,
        minHeight: 0,
        ...style,
      }}
    />
  );
};