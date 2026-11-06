import React, { useState, useRef, useEffect } from 'react';
import { useNodeConnections, Position } from '@xyflow/react';
import { BaseBox } from './BaseBox';
import { UserPromptSection } from '../node-parts/UserPromptSection';
import { ConnectionNode } from '../node-parts/ConnectionNode';

export const ContextNode = ({ id, data, selected }) => {
  const sourceConnections = useNodeConnections({ handleType: 'source' });
  const isSourceConnected = sourceConnections.length > 0;

  const [text, setText] = useState(data?.text || '');
  const isLocked = data?.isLocked ?? false; // Added isLocked support
  const textareaRef = useRef(null);

  useEffect(() => {
    if (!isLocked && textareaRef.current) textareaRef.current.focus();
  }, [isLocked]);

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
      e.target.blur();
    }
  };

  return (
    <BaseBox
      selected={selected}
      borderColor="#8b5cf6"
      selectedBorderColor="#c084fc"
      resizerColor="#a855f7"
    >
      <UserPromptSection
        text={text}
        isLocked={isLocked} // Pass lock state
        textColor="#e9d5ff"
        borderColor="#6b21a8"
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        textareaRef={textareaRef}
        placeholder="Type context info here..."
      />

      <ConnectionNode
        type="source"
        position={Position.Bottom}
        isActive={true}
        isConnected={isSourceConnected}
        style={{ bottom: '8px', left: '50%', transform: 'translate(-50%, 50%)' }}
      />
    </BaseBox>
  );
};