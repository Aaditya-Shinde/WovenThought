import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { MessageSquare, FileText } from 'lucide-react';

export default function PromptNode({ data, selected }) {
  const isCompressed = data.compressed || false;

  return (
    <div
      style={{
        width: '240px',
        borderRadius: '12px',
        backgroundColor: '#0f172a',
        border: selected ? '2px solid #6366f1' : isCompressed ? '2px solid #f59e0b' : '2px solid #1e293b',
        color: '#f8fafc',
        fontFamily: 'sans-serif',
        boxShadow: '0 10px 15px -3px rgba(0,0,0,0.5)',
      }}
    >
      {/* Incoming Context Handle */}
      <Handle
        type="target"
        position={Position.Top}
        style={{ background: '#818cf8', width: '10px', height: '10px' }}
      />

      {/* Node Header */}
      <div
        style={{
          padding: '8px 12px',
          borderBottom: '1px solid #1e293b',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '12px',
          fontWeight: 'bold',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <MessageSquare size={14} color="#818cf8" />
          <span>{data.label || 'Prompt Node'}</span>
        </div>
        {isCompressed && (
          <span style={{ color: '#f59e0b', fontSize: '10px', display: 'flex', alignItems: 'center', gap: '2px' }}>
            <FileText size={12} /> Compressed
          </span>
        )}
      </div>

      {/* Node Body */}
      <div style={{ padding: '10px', fontSize: '11px' }}>
        <div style={{ backgroundColor: '#020617', padding: '6px', borderRadius: '4px', marginBottom: '6px' }}>
          <span style={{ color: '#94a3b8', display: 'block', marginBottom: '2px' }}>Prompt:</span>
          <p style={{ margin: 0, color: '#e2e8f0' }}>{data.prompt || 'Empty prompt...'}</p>
        </div>
        {data.response && (
          <div style={{ backgroundColor: 'rgba(99, 102, 241, 0.1)', padding: '6px', borderRadius: '4px' }}>
            <span style={{ color: '#818cf8', display: 'block', marginBottom: '2px' }}>Response:</span>
            <p style={{ margin: 0, color: '#cbd5e1' }}>{data.response}</p>
          </div>
        )}
      </div>

      {/* Outgoing Context Handle */}
      <Handle
        type="source"
        position={Position.Bottom}
        style={{ background: '#818cf8', width: '10px', height: '10px' }}
      />
    </div>
  );
}