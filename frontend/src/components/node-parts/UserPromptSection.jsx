import React from 'react';
import { Section } from './Section';

export const UserPromptSection = ({
  text,
  isLocked,
  textColor = '#22c55e',
  onChange,
  onKeyDown,
  textareaRef,
  placeholder = 'Type prompt...',
}) => {
  return (
    <Section textColor={textColor}>
      {isLocked ? (
        <div
          style={{
            fontSize: '13px',
            fontWeight: '500',
            textAlign: 'center',
            wordBreak: 'break-word',
            width: '100%',
            userSelect: 'none',
            lineHeight: '1.4',
          }}
        >
          {text || <span style={{ color: '#6b7280', fontStyle: 'italic' }}>Untitled</span>}
        </div>
      ) : (
        <textarea
          ref={textareaRef}
          value={text}
          placeholder={placeholder}
          onChange={onChange}
          onKeyDown={onKeyDown}
          autoFocus
          className="nodrag nopan"
          rows={1}
          style={{
            width: '100%',
            backgroundColor: 'transparent',
            border: 'none',
            outline: 'none',
            color: textColor,
            fontSize: '13px',
            fontWeight: '500',
            textAlign: 'center',
            caretColor: textColor,
            resize: 'none',
            overflow: 'hidden',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            lineHeight: '1.4',
            padding: 0,
          }}
        />
      )}
    </Section>
  );
};