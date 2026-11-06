import React, { useState, useRef } from 'react';
import { useNodeConnections, Position } from '@xyflow/react';
import { BaseBox } from './BaseBox';
import { UserPromptSection } from '../node-parts/UserPromptSection';
import { ConnectionNode } from '../node-parts/ConnectionNode';

// Skeleton Loader for AI response
const SkeletonLoader = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%', padding: '4px 0' }}>
    <style>{`
      @keyframes skeleton-pulse {
        0%, 100% { opacity: 0.25; }
        50% { opacity: 0.75; }
      }
      .skeleton-bar {
        background-color: #4b5563;
        border-radius: 4px;
        animation: skeleton-pulse 1.4s ease-in-out infinite;
      }
    `}</style>
    <div className="skeleton-bar" style={{ height: '10px', width: '85%' }} />
    <div className="skeleton-bar" style={{ height: '10px', width: '100%' }} />
    <div className="skeleton-bar" style={{ height: '10px', width: '60%' }} />
  </div>
);

export const ChatNode = ({ id, data, selected }) => {
  const targetConnections = useNodeConnections({ handleType: 'target' });
  const sourceConnections = useNodeConnections({ handleType: 'source' });

  const isTargetConnected = targetConnections.length > 0;
  const isSourceConnected = sourceConnections.length > 0;

  const [text, setText] = useState(data?.text || '');
  const isLocked = data?.isLocked ?? false;
  const isLoading = data?.isLoading ?? false;
  const aiResponse = data?.aiResponse || '';

  const [isPromptCollapsed, setIsPromptCollapsed] = useState(false);
  const [isResponseCollapsed, setIsResponseCollapsed] = useState(false);
  const textareaRef = useRef(null);

  const isPromptLong = isLocked && text && (text.length > 65 || text.includes('\n'));
  const isResponseLong = !isLoading && aiResponse && (aiResponse.length > 65 || aiResponse.includes('\n'));

  const handleInputChange = (e) => {
    const val = e.target.value;
    setText(val);
    if (data?.onTextChange) data.onTextChange(id, val);
    e.target.style.height = 'auto';
    e.target.style.height = `${e.target.scrollHeight}px`;
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (data?.onCommit) data.onCommit(id, text);
    }
  };

  return (
    <BaseBox
      selected={selected}
      borderColor="transparent"
      selectedBorderColor="#9ca3af"
      resizerColor="#3b82f6"
    >
      {/* Top Compartment: Prompt Section */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          minHeight: '56px',
          backgroundColor: '#1f2937',
          borderRadius: '8px',
          padding: isPromptLong ? '36px 16px 14px 16px' : '14px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxSizing: 'border-box',
          border: '1px solid #374151',
        }}
      >
        {isPromptLong && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsPromptCollapsed((prev) => !prev);
            }}
            className="nodrag nopan"
            style={{
              position: 'absolute',
              top: '8px',
              left: '8px',
              background: '#374151',
              border: 'none',
              borderRadius: '4px',
              color: '#9ca3af',
              fontSize: '11px',
              cursor: 'pointer',
              padding: '2px 6px',
              zIndex: 10,
            }}
          >
            {isPromptCollapsed ? '▶ Expand' : '▼ Collapse'}
          </button>
        )}

        {isLocked ? (
          <div
            style={{
              color: '#f3f4f6',
              fontSize: '13px',
              fontWeight: '500',
              textAlign: 'center',
              wordBreak: 'break-word',
              whiteSpace: isPromptLong && isPromptCollapsed ? 'nowrap' : 'pre-wrap',
              width: '100%',
              userSelect: 'none',
              lineHeight: '1.4',
              overflow: 'hidden',
              textOverflow: isPromptLong && isPromptCollapsed ? 'ellipsis' : 'clip',
              maxHeight: isPromptLong && isPromptCollapsed ? '20px' : 'none',
            }}
          >
            {text || <span style={{ color: '#6b7280', fontStyle: 'italic' }}>Untitled</span>}
          </div>
        ) : (
          <UserPromptSection
            text={text}
            isLocked={false}
            textColor="#22c55e"
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            textareaRef={textareaRef}
          />
        )}
      </div>

      {/* Bottom Compartment: Response Section */}
      {(isLocked || isLoading || aiResponse) && (
        <div
          style={{
            position: 'relative',
            width: '100%',
            minHeight: '56px',
            backgroundColor: '#1f2937',
            borderRadius: '8px',
            padding: isResponseLong ? '36px 16px 14px 16px' : '14px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxSizing: 'border-box',
            border: '1px solid #374151',
          }}
        >
          {isResponseLong && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsResponseCollapsed((prev) => !prev);
              }}
              className="nodrag nopan"
              style={{
                position: 'absolute',
                top: '8px',
                left: '8px',
                background: '#374151',
                border: 'none',
                borderRadius: '4px',
                color: '#9ca3af',
                fontSize: '11px',
                cursor: 'pointer',
                padding: '2px 6px',
                zIndex: 10,
              }}
            >
              {isResponseCollapsed ? '▶ Expand' : '▼ Collapse'}
            </button>
          )}

          {isLoading ? (
            <SkeletonLoader />
          ) : (
            <div
              style={{
                color: '#60a5fa',
                fontSize: '12px',
                fontWeight: '400',
                textAlign: 'left',
                wordBreak: 'break-word',
                whiteSpace: isResponseLong && isResponseCollapsed ? 'nowrap' : 'pre-wrap',
                overflow: 'hidden',
                textOverflow: isResponseLong && isResponseCollapsed ? 'ellipsis' : 'clip',
                maxHeight: isResponseLong && isResponseCollapsed ? '18px' : 'none',
                width: '100%',
                userSelect: 'none',
                lineHeight: '1.4',
              }}
            >
              {aiResponse}
            </div>
          )}
        </div>
      )}

      {/* Target Handle */}
      <ConnectionNode
        type="target"
        position={Position.Top}
        isActive={!isLocked}
        isConnected={isTargetConnected}
        style={{ top: '8px', left: '50%', transform: 'translate(-50%, -50%)' }}
      />

      {/* Source Handle */}
      <ConnectionNode
        type="source"
        position={Position.Bottom}
        isActive={isLocked && !isLoading}
        isConnected={isSourceConnected}
        style={{ bottom: '8px', left: '50%', transform: 'translate(-50%, 50%)' }}
      />
    </BaseBox>
  );
};