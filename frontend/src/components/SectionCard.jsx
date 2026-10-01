import React, { useState, useRef } from 'react';
import './SectionCard.css';

export default function SectionCard({ title, value, onChange, placeholder }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const inputRef = useRef(null);

  // Focus the text input when clicking anywhere inside the darkened container
  const handleContainerClick = () => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  // Toggle collapse state without triggering container focus
  const handleToggleCollapse = (e) => {
    e.stopPropagation();
    setIsCollapsed((prev) => !prev);
  };

  return (
    <div className="section-card" onClick={handleContainerClick}>
      <div className="section-header">
        <span className="section-title">{title}</span>
        <button
          type="button"
          className="collapse-btn"
          onClick={handleToggleCollapse}
          aria-label={isCollapsed ? 'Expand section' : 'Collapse section'}
        >
          {isCollapsed ? '+' : '−'}
        </button>
      </div>

      {!isCollapsed && (
        <div className="section-body">
          <input
            ref={inputRef}
            type="text"
            className="section-input"
            value={value}
            onChange={onChange}
            placeholder={placeholder}
          />
        </div>
      )}
    </div>
  );
}