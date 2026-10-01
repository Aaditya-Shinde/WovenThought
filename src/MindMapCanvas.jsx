import React, { useCallback, useState } from 'react';
import {
  ReactFlow,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  MarkerType,
  Handle,
  Position,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

// Custom Node with Smaller Handles Pulled Completely Inside (No Border Touch)
const CleanBoxNode = () => {
  return (
    <div
      style={{
        width: 144,
        height: 72,
        backgroundColor: '#1f2937',
        border: '2px solid #374151',
        borderRadius: '6px',
        position: 'relative',
        boxSizing: 'border-box',
      }}
    >
      {/* Top Handle: Smaller (8px), Pulled 10px down from top edge */}
      <Handle
        type="target"
        position={Position.Top}
        style={{
          backgroundColor: '#1f2937', // Matches node background
          border: '2px solid #22c55e',
          width: '8px',
          height: '8px',
          top: '10px', // Placed well inside the box body
        }}
      />

      {/* Bottom Handle: Smaller (8px), Pulled 10px up from bottom edge */}
      <Handle
        type="source"
        position={Position.Bottom}
        style={{
          backgroundColor: '#1f2937', // Matches node background
          border: '2px solid #22c55e',
          width: '8px',
          height: '8px',
          bottom: '10px', // Placed well inside the box body
        }}
      />
    </div>
  );
};

const nodeTypes = { cleanBox: CleanBoxNode };

export default function SimpleCanvas() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [boxCount, setBoxCount] = useState(1);

  const GRID_SIZE = 24;

  // Connect boxes with smoothstep elbow lines using a fixed radius
  const onConnect = useCallback(
    (params) => {
      const newEdge = {
        ...params,
        type: 'smoothstep',
        style: { stroke: '#22c55e', strokeWidth: 2 },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#22c55e' },
        // Enforces a fixed, constant corner radius for all elbows
        pathOptions: { borderRadius: 16 },
      };
      setEdges((eds) => addEdge(newEdge, eds));
    },
    [setEdges]
  );

  // Snap node positions to grid when dragging stops
  const onNodeDragStop = useCallback(
    (_, draggedNode, draggedNodes) => {
      const nodesToSnap = draggedNodes && draggedNodes.length > 0 ? draggedNodes : [draggedNode];
      const snapMap = new Map(
        nodesToSnap.map((n) => [
          n.id,
          {
            x: Math.round(n.position.x / GRID_SIZE) * GRID_SIZE,
            y: Math.round(n.position.y / GRID_SIZE) * GRID_SIZE,
          },
        ])
      );

      setNodes((nds) =>
        nds.map((n) => {
          if (snapMap.has(n.id)) {
            return { ...n, position: snapMap.get(n.id) };
          }
          return n;
        })
      );
    },
    [setNodes]
  );

  // Add a new box at default location
  const handleAddBox = () => {
    const xPos = Math.round((100 + boxCount * 24) / GRID_SIZE) * GRID_SIZE;
    const yPos = Math.round((100 + boxCount * 24) / GRID_SIZE) * GRID_SIZE;

    const newBox = {
      id: `box-${boxCount}`,
      type: 'cleanBox',
      position: { x: xPos, y: yPos },
      data: {},
    };

    setNodes((nds) => nds.concat(newBox));
    setBoxCount((prev) => prev + 1);
  };

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        backgroundColor: '#111827',
        position: 'relative',
        margin: 0,
        padding: 0,
        overflow: 'hidden',
      }}
    >
      <div style={{ position: 'absolute', top: 20, left: 20, zIndex: 10 }}>
        <button
          onClick={handleAddBox}
          style={{
            backgroundColor: '#22c55e',
            color: '#ffffff',
            padding: '10px 18px',
            border: 'none',
            borderRadius: '6px',
            fontWeight: '600',
            cursor: 'pointer',
            fontSize: '14px',
          }}
        >
          + Add Box
        </button>
      </div>

      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeDragStop={onNodeDragStop}
        snapToGrid={false}
        deleteKeyCode={['Delete', 'Backspace']}
        
        // --- Selection & Viewport behavior ---
        selectionOnDrag={true}
        selectionMode="partial"
        panOnDrag={[2]}         // Right-click drag pans viewport
        panOnScroll={true}      // Mouse wheel pans viewport
      >
        <Background variant="lines" color="#1e293b" gap={24} size={1} />
      </ReactFlow>
    </div>
  );
}