import React, { useCallback, useState } from 'react';
import {
  ReactFlow,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Handle,
  Position,
  getSmoothStepPath,
  useHandleConnections,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

// 1. Custom Dotted 90-Degree Elbow Preview Line
const ConnectionLine = ({
  fromX,
  fromY,
  toX,
  toY,
  fromPosition,
  toPosition,
}) => {
  // Offset origin by 12px to meet the outer border wall
  const sY =
    fromPosition === Position.Bottom
      ? fromY + 12
      : fromPosition === Position.Top
      ? fromY - 12
      : fromY;
  const tY =
    toPosition === Position.Top
      ? toY - 10
      : toPosition === Position.Bottom
      ? toY + 10
      : toY;

  const [edgePath] = getSmoothStepPath({
    sourceX: fromX,
    sourceY: sY,
    sourcePosition: fromPosition,
    targetX: toX,
    targetY: tY,
    targetPosition: toPosition,
    borderRadius: 16,
  });

  return (
    <g>
      <path
        fill="none"
        stroke="#22c55e"
        strokeWidth={2}
        strokeDasharray="5,5"
        d={edgePath}
      />
    </g>
  );
};

// 2. Custom Edge: Origin side offset by 12px to touch border wall flush
const CustomElbowEdge = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  selected,
}) => {
  // sY extended to 12px offset so origin line meets the outer border boundary
  const sY =
    sourcePosition === Position.Bottom
      ? sourceY + 12
      : sourcePosition === Position.Top
      ? sourceY - 12
      : sourceY;
  // tY kept at 10px offset where the arrow marker tip attaches flush
  const tY =
    targetPosition === Position.Top
      ? targetY - 10
      : targetPosition === Position.Bottom
      ? targetY + 10
      : targetY;

  const [edgePath] = getSmoothStepPath({
    sourceX,
    sourceY: sY,
    sourcePosition,
    targetX,
    targetY: tY,
    targetPosition,
    borderRadius: 16,
  });

  const edgeColor = selected ? '#15803d' : '#22c55e';

  return (
    <g style={{ cursor: 'pointer' }}>
      {/* Invisible hit box for clicking connector */}
      <path
        d={edgePath}
        fill="none"
        stroke="transparent"
        strokeWidth={16}
        style={{ cursor: 'pointer' }}
      />
      {/* Main connector line */}
      <path
        id={id}
        className="react-flow__edge-path"
        d={edgePath}
        style={{
          ...style,
          stroke: edgeColor,
          strokeWidth: selected ? 3 : 2,
          cursor: 'pointer',
        }}
        markerEnd={`url(#arrow-${selected ? 'selected' : 'default'})`}
      />
    </g>
  );
};

// 3. Custom Node with contextual handle & frame cursors
const CleanBoxNode = () => {
  const targetConnections = useHandleConnections({ type: 'target' });
  const sourceConnections = useHandleConnections({ type: 'source' });

  const isTargetConnected = targetConnections.length > 0;
  const isSourceConnected = sourceConnections.length > 0;

  return (
    <div
      style={{
        backgroundColor: '#374151',
        borderRadius: '12px',
        padding: '20px',
        position: 'relative',
        boxSizing: 'border-box',
        cursor: 'pointer',
      }}
    >
      <div
        style={{
          width: '160px',
          height: '70px',
          backgroundColor: '#1f2937',
          borderRadius: '4px',
          cursor: 'pointer',
        }}
      />

      <Handle
        type="target"
        position={Position.Top}
        style={{
          top: '10px',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '14px',
          height: '14px',
          borderRadius: '50%',
          border: '2px solid #22c55e',
          backgroundColor: isTargetConnected ? '#22c55e' : '#374151',
          boxSizing: 'border-box',
          cursor: 'crosshair',
          minWidth: 0,
          minHeight: 0,
        }}
      />

      <Handle
        type="source"
        position={Position.Bottom}
        style={{
          bottom: '10px',
          left: '50%',
          transform: 'translate(-50%, 50%)',
          width: '14px',
          height: '14px',
          borderRadius: '50%',
          border: '2px solid #22c55e',
          backgroundColor: isSourceConnected ? '#22c55e' : '#374151',
          boxSizing: 'border-box',
          cursor: 'crosshair',
          minWidth: 0,
          minHeight: 0,
        }}
      />
    </div>
  );
};

const nodeTypes = { cleanBox: CleanBoxNode };
const edgeTypes = { customElbow: CustomElbowEdge };

export default function SimpleCanvas() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [boxCount, setBoxCount] = useState(1);

  const GRID_SIZE = 24;

  const onConnect = useCallback(
    (params) => {
      const newEdge = {
        ...params,
        type: 'customElbow',
        style: { strokeWidth: 2 },
      };
      setEdges((eds) => addEdge(newEdge, eds));
    },
    [setEdges]
  );

  const onEdgeClick = useCallback((_, clickedEdge) => {
    setEdges((eds) =>
      eds.map((e) => ({
        ...e,
        selected: e.id === clickedEdge.id ? !e.selected : false,
      }))
    );
  }, [setEdges]);

  const onPaneClick = useCallback(() => {
    setEdges((eds) => eds.map((e) => ({ ...e, selected: false })));
  }, [setEdges]);

  const onNodeClick = useCallback(() => {
    setEdges((eds) => eds.map((e) => ({ ...e, selected: false })));
  }, [setEdges]);

  const onSelectionStart = useCallback(() => {
    setEdges((eds) => eds.map((e) => ({ ...e, selected: false })));
  }, [setEdges]);

  const onNodeDragStop = useCallback(
    (_, draggedNode, draggedNodes) => {
      const nodesToSnap =
        draggedNodes && draggedNodes.length > 0 ? draggedNodes : [draggedNode];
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
        cursor: 'default',
      }}
    >
      <svg style={{ position: 'absolute', width: 0, height: 0 }}>
        <defs>
          <marker
            id="arrow-default"
            viewBox="0 0 10 10"
            refX="5"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#22c55e" />
          </marker>
          <marker
            id="arrow-selected"
            viewBox="0 0 10 10"
            refX="5"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#15803d" />
          </marker>
        </defs>
      </svg>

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
        edgeTypes={edgeTypes}
        connectionLineComponent={ConnectionLine}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onEdgeClick={onEdgeClick}
        onPaneClick={onPaneClick}
        onNodeClick={onNodeClick}
        onSelectionStart={onSelectionStart}
        onNodeDragStop={onNodeDragStop}
        edgesSelectable={false}
        snapToGrid={false}
        deleteKeyCode={['Delete', 'Backspace']}
        selectionOnDrag={true}
        selectionMode="partial"
        panOnDrag={[2]}
        panOnScroll={true}
      >
        <Background variant="lines" color="#1e293b" gap={24} size={1} />
      </ReactFlow>
    </div>
  );
}