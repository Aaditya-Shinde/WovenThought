import React, { useCallback, useState } from 'react';
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  addEdge,
  getSmoothStepPath,
  useNodeConnections,
  useReactFlow,
  ReactFlowProvider,
  Handle,
  Position, 
  NodeResizer 
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

// Origin (source) extends 8px to reach the outer border wall of the box
const getSourceAdjustedPoint = (x, y, position) => {
  switch (position) {
    case Position.Top:
      return { x, y: y - 8 };
    case Position.Bottom:
      return { x, y: y + 8 };
    case Position.Left:
      return { x: x - 8, y };
    case Position.Right:
      return { x: x + 8, y };
    default:
      return { x, y };
  }
};

// Destination (target) extends 8px so arrow tip sits flush on the outer box border
const getTargetAdjustedPoint = (x, y, position) => {
  switch (position) {
    case Position.Top:
      return { x, y: y - 8 };
    case Position.Bottom:
      return { x, y: y + 8 };
    case Position.Left:
      return { x: x - 8, y };
    case Position.Right:
      return { x: x + 8, y };
    default:
      return { x, y };
  }
};

// 1. Custom Dotted 90-Degree Elbow Preview Line
export const ConnectionLine = ({
  fromX,
  fromY,
  toX,
  toY,
  fromPosition,
  toPosition,
}) => {
  const source = getSourceAdjustedPoint(fromX, fromY, fromPosition);
  const target = toPosition
    ? getTargetAdjustedPoint(toX, toY, toPosition)
    : { x: toX, y: toY };

  const [edgePath] = getSmoothStepPath({
    sourceX: source.x,
    sourceY: source.y,
    sourcePosition: fromPosition,
    targetX: target.x,
    targetY: target.y,
    targetPosition: toPosition || Position.Top,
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

// 2. Custom Edge Component
export const CustomElbowEdge = ({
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
  const source = getSourceAdjustedPoint(sourceX, sourceY, sourcePosition);
  const target = getTargetAdjustedPoint(targetX, targetY, targetPosition);

  const [edgePath] = getSmoothStepPath({
    sourceX: source.x,
    sourceY: source.y,
    sourcePosition,
    targetX: target.x,
    targetY: target.y,
    targetPosition,
    borderRadius: 16,
  });

  const edgeColor = selected ? '#15803d' : '#22c55e';

  return (
    <g className="react-flow__edge-path" style={{ cursor: 'pointer' }}>
      <path
        d={edgePath}
        fill="none"
        stroke="transparent"
        strokeWidth={24}
        style={{ pointerEvents: 'stroke', cursor: 'pointer' }}
      />
      <path
        id={id}
        className="react-flow__edge-path"
        d={edgePath}
        style={{
          ...style,
          stroke: edgeColor,
          strokeWidth: selected ? 4 : 2,
          cursor: 'pointer',
          pointerEvents: 'stroke',
        }}
        markerEnd={`url(#arrow-${selected ? 'selected' : 'default'})`}
      />
    </g>
  );
};

// 3. Skeleton Loader Component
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

// 4. Custom CleanBox Node Component
const CleanBoxNode = ({ id, data, selected }) => {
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

  const textareaRef = React.useRef(null);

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

  const handlePromptContainerClick = () => {
    if (!isLocked && textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  return (
    <div
      style={{
        backgroundColor: '#374151',
        borderRadius: '16px',
        padding: '16px',
        position: 'relative',
        boxSizing: 'border-box',
        cursor: 'pointer',
        border: selected ? '2px solid #9ca3af' : '2px solid transparent',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        width: '100%',
        height: 'auto', // Changed from '100%' to 'auto' to fit text content tightly
        minWidth: '280px',
        transition: 'border 0.2s ease-in-out',
      }}
    >
      {/* Dynamic Resize Bounding Box & Handles */}
      <NodeResizer
        color="#3b82f6"
        isVisible={selected}
        direction="horizontal"
        minWidth={280}
        handleStyle={{ width: 8, height: 8, borderRadius: 2 }}
      />

      {/* Top Compartment: Prompt Section */}
      <div
        onClick={handlePromptContainerClick}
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
          cursor: isLocked ? 'default' : 'text',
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
            title={isPromptCollapsed ? 'Expand Prompt' : 'Collapse Prompt'}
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
          <textarea
            ref={textareaRef}
            value={text}
            placeholder="Type prompt..."
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            autoFocus
            className="nodrag nopan"
            rows={1}
            style={{
              width: '100%',
              backgroundColor: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#22c55e',
              fontSize: '13px',
              fontWeight: '500',
              textAlign: 'center',
              caretColor: '#22c55e',
              resize: 'none',
              overflow: 'hidden',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              lineHeight: '1.4',
              padding: 0,
            }}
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
            height: 'auto',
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
              title={isResponseCollapsed ? 'Expand Response' : 'Collapse Response'}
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
      <Handle
        type="target"
        position={Position.Top}
        isConnectable={!isLocked}
        style={{
          top: '8px',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '14px',
          height: '14px',
          borderRadius: '50%',
          border: isLocked ? '2px solid #6b7280' : '2px solid #22c55e',
          backgroundColor: isLocked ? '#6b7280' : isTargetConnected ? '#22c55e' : '#374151',
          boxSizing: 'border-box',
          cursor: isLocked ? 'not-allowed' : 'crosshair',
          minWidth: 0,
          minHeight: 0,
        }}
      />

      {/* Source Handle */}
      <Handle
        type="source"
        position={Position.Bottom}
        isConnectable={isLocked && !isLoading}
        style={{
          bottom: '8px',
          left: '50%',
          transform: 'translate(-50%, 50%)',
          width: '14px',
          height: '14px',
          borderRadius: '50%',
          border: !isLocked || isLoading ? '2px solid #6b7280' : '2px solid #22c55e',
          backgroundColor: !isLocked || isLoading ? '#6b7280' : isSourceConnected ? '#22c55e' : '#374151',
          boxSizing: 'border-box',
          cursor: !isLocked || isLoading ? 'not-allowed' : 'crosshair',
          minWidth: 0,
          minHeight: 0,
        }}
      />
    </div>
  );
};

/**
 * Traverses a multi-parent graph (DAG) upwards to collect all ancestor nodes,
 * deduplicates shared parent nodes, and orders them topologically (roots first).
 */
export const getAncestorContext = (targetNodeId, nodes, edges) => {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  // 1. Build an incoming adjacency map: targetNodeId -> [parentSourceIds]
  const parentMap = new Map();
  edges.forEach((edge) => {
    if (!parentMap.has(edge.target)) {
      parentMap.set(edge.target, []);
    }
    parentMap.get(edge.target).push(edge.source);
  });

  // 2. BFS: Collect all unique ancestor IDs (automatically deduplicates shared roots)
  const ancestorIds = new Set();
  const queue = [...(parentMap.get(targetNodeId) || [])];

  while (queue.length > 0) {
    const currentId = queue.shift();
    if (!ancestorIds.has(currentId)) {
      ancestorIds.add(currentId);
      const parents = parentMap.get(currentId) || [];
      queue.push(...parents);
    }
  }

  if (ancestorIds.size === 0) return [];

  // 3. Topological Sort (Kahn's Algorithm): Ensure parents precede children
  const inDegree = new Map();
  ancestorIds.forEach((id) => inDegree.set(id, 0));

  edges.forEach((edge) => {
    if (ancestorIds.has(edge.source) && ancestorIds.has(edge.target)) {
      inDegree.set(edge.target, (inDegree.get(edge.target) || 0) + 1);
    }
  });

  // Roots of the ancestor subgraph have in-degree of 0
  const topoQueue = [];
  inDegree.forEach((degree, id) => {
    if (degree === 0) topoQueue.push(id);
  });

  const sortedAncestors = [];
  while (topoQueue.length > 0) {
    const id = topoQueue.shift();
    const node = nodeMap.get(id);
    if (node) sortedAncestors.push(node);

    // Decrement in-degree for children in the ancestor set
    edges.forEach((edge) => {
      if (edge.source === id && ancestorIds.has(edge.target)) {
        const updatedDegree = inDegree.get(edge.target) - 1;
        inDegree.set(edge.target, updatedDegree);
        if (updatedDegree === 0) topoQueue.push(edge.target);
      }
    });
  }

  // 4. Format into a structured context payload for the backend/LLM
  return sortedAncestors
    .filter((node) => node.data?.isLocked)
    .map((node) => ({
      nodeId: node.id,
      prompt: node.data?.text || '',
      response: node.data?.aiResponse || '',
      parents: parentMap.get(node.id) || [],
    }));
};

const nodeTypes = { cleanBox: CleanBoxNode };
const edgeTypes = { customElbow: CustomElbowEdge };

function CanvasContent() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [boxCount, setBoxCount] = useState(1);
  const [contextMenu, setContextMenu] = useState(null);

  const { screenToFlowPosition, getNodes, getEdges } = useReactFlow();
  const GRID_SIZE = 24;

  const handleTextChange = useCallback((nodeId, val) => {
    setNodes((nds) =>
      nds.map((n) => {
        if (n.id === nodeId) {
          return {
            ...n,
            data: { ...n.data, text: val },
          };
        }
        return n;
      })
    );
  }, [setNodes]);

  const commitNodeText = useCallback(
    async (nodeId, textValue) => {
      if (!textValue.trim()) return;

      const currentNodes = getNodes();
      const currentEdges = getEdges();

      const contextHistory = getAncestorContext(nodeId, currentNodes, currentEdges);

      setNodes((nds) =>
        nds.map((n) => {
          if (n.id === nodeId) {
            return {
              ...n,
              data: {
                ...n.data,
                text: textValue,
                isLocked: true,
                isLoading: true,
              },
            };
          }
          return n;
        })
      );

      try {
        const response = await fetch('http://localhost:8000/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: textValue,
            history: contextHistory,
          }),
        });

        if (!response.ok) throw new Error(`Backend error: ${response.status}`);

        const aiData = await response.json();

        if (aiData.status === 'success') {
          setNodes((nds) =>
            nds.map((n) => {
              if (n.id === nodeId) {
                return {
                  ...n,
                  data: {
                    ...n.data,
                    isLoading: false,
                    aiResponse: aiData.response,
                  },
                };
              }
              return n;
            })
          );
        }
      } catch (error) {
        console.error('Failed to fetch from AI backend:', error);
        setNodes((nds) =>
          nds.map((n) => {
            if (n.id === nodeId) {
              return {
                ...n,
                data: {
                  ...n.data,
                  isLoading: false,
                  aiResponse: 'Error connecting to AI backend.',
                },
              };
            }
            return n;
          })
        );
      }
    },
    [getNodes, getEdges, setNodes]
  );

  const handlePaneContextMenu = useCallback(
    (event) => {
      event.preventDefault();
      const flowPosition = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      setContextMenu({
        screenX: event.clientX,
        screenY: event.clientY,
        flowPosition,
      });
    },
    [screenToFlowPosition]
  );

  const handlePaneClick = useCallback(() => {
    setContextMenu(null);
    setNodes((nds) => nds.map((n) => ({ ...n, selected: false })));
    setEdges((eds) => eds.map((e) => ({ ...e, selected: false })));
  }, [setNodes, setEdges]);

  const handleAddBoxAtPosition = useCallback(
    (position) => {
      const newNodeId = `box-${Date.now()}`;
      const newNode = {
        id: newNodeId,
        type: 'cleanBox',
        position,
        data: {
          text: '',
          isLocked: false,
          isLoading: false,
          onCommit: commitNodeText,
          onTextChange: handleTextChange,
        },
      };

      setNodes((nds) => nds.concat(newNode));
      setContextMenu(null);
    },
    [commitNodeText, handleTextChange, setNodes]
  );

  const deselectAllNodes = useCallback(() => {
    setNodes((nds) => nds.map((n) => ({ ...n, selected: false })));
  }, [setNodes]);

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

  const onConnectStart = useCallback(() => {
    deselectAllNodes();
    setEdges((eds) => eds.map((e) => ({ ...e, selected: false })));
  }, [deselectAllNodes, setEdges]);

  const onEdgeClick = useCallback(
    (_, clickedEdge) => {
      deselectAllNodes();
      setEdges((eds) =>
        eds.map((e) => ({
          ...e,
          selected: e.id === clickedEdge.id ? !e.selected : false,
        }))
      );
    },
    [deselectAllNodes, setEdges]
  );

  const onSelectionStart = useCallback(() => {
    deselectAllNodes();
    setEdges((eds) => eds.map((e) => ({ ...e, selected: false })));
  }, [deselectAllNodes, setEdges]);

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
    [setNodes, GRID_SIZE]
  );

  const handleAddBox = () => {
    const xPos = Math.round((100 + boxCount * 24) / GRID_SIZE) * GRID_SIZE;
    const yPos = Math.round((100 + boxCount * 24) / GRID_SIZE) * GRID_SIZE;

    const newBox = {
      id: `box-${boxCount}`,
      type: 'cleanBox',
      position: { x: xPos, y: yPos },
      data: {
        text: '',
        isLocked: false,
        onCommit: commitNodeText,
        onTextChange: handleTextChange,
      },
    };

    setNodes((nds) => nds.concat(newBox));
    setBoxCount((prev) => prev + 1);
  };

  const handlePrune = useCallback(() => {
    setNodes((nds) =>
      nds.filter((n) => {
        const isLocked = n.data?.isLocked;
        const text = n.data?.text;
        const hasText = text && text.trim().length > 0;
        return isLocked || hasText;
      })
    );
  }, [setNodes]);

  const handleCleanupRouting = useCallback(() => {
    const selectedNodes = nodes.filter((n) => n.selected);
    const targetNodes = selectedNodes.length > 1 ? selectedNodes : nodes;

    if (targetNodes.length <= 1) return;

    const targetNodeIds = new Set(targetNodes.map((n) => n.id));

    const parentMap = new Map();
    const inDegreeMap = new Map();

    targetNodes.forEach((n) => {
      parentMap.set(n.id, []);
      inDegreeMap.set(n.id, 0);
    });

    edges.forEach((edge) => {
      if (targetNodeIds.has(edge.source) && targetNodeIds.has(edge.target)) {
        parentMap.get(edge.target).push(edge.source);
        inDegreeMap.set(edge.target, (inDegreeMap.get(edge.target) || 0) + 1);
      }
    });

    let rootNodes = targetNodes.filter((n) => inDegreeMap.get(n.id) === 0);
    if (rootNodes.length === 0) rootNodes = [...targetNodes];

    rootNodes.sort((a, b) => {
      if (a.position.x !== b.position.x) return a.position.x - b.position.x;
      return a.position.y - b.position.y;
    });

    const anchorNode = rootNodes[0];
    const anchorOriginalPos = { ...anchorNode.position };

    const levelMap = new Map();
    targetNodes.forEach((n) => levelMap.set(n.id, 0));

    for (let i = 0; i < targetNodes.length; i++) {
      let changed = false;
      targetNodes.forEach((n) => {
        const parents = parentMap.get(n.id) || [];
        if (parents.length > 0) {
          const maxParentLevel = Math.max(...parents.map((pId) => levelMap.get(pId) ?? 0));
          if (levelMap.get(n.id) !== maxParentLevel + 1) {
            levelMap.set(n.id, maxParentLevel + 1);
            changed = true;
          }
        }
      });
      if (!changed) break;
    }

    const maxLevel = Math.max(...Array.from(levelMap.values()));
    const levels = Array.from({ length: maxLevel + 1 }, () => []);
    targetNodes.forEach((n) => {
      const lvl = levelMap.get(n.id) || 0;
      levels[lvl].push(n);
    });

    const levelMaxHeights = levels.map((levelNodes) => {
      const maxH = Math.max(
        ...levelNodes.map((n) => n.measured?.height || 160)
      );
      return Math.max(maxH, 120);
    });

    const levelYPositions = [0];
    const VERTICAL_GAP = 56;
    for (let lvl = 0; lvl < maxLevel; lvl++) {
      const currentY = levelYPositions[lvl];
      const nextY = currentY + levelMaxHeights[lvl] + VERTICAL_GAP;
      levelYPositions.push(nextY);
    }

    const X_GAP = 360; 
    const computedPosMap = new Map();

    levels[0].sort((a, b) => {
      if (a.id === anchorNode.id) return -1;
      if (b.id === anchorNode.id) return 1;
      return a.position.x - b.position.x;
    });

    let currentL0X = 0;
    levels[0].forEach((n) => {
      computedPosMap.set(n.id, { x: currentL0X, y: levelYPositions[0] });
      currentL0X += X_GAP;
    });

    for (let lvl = 1; lvl <= maxLevel; lvl++) {
      const levelNodes = levels[lvl];

      const nodesWithPrefX = levelNodes.map((n) => {
        const parents = parentMap.get(n.id) || [];
        const parentXSum = parents.reduce((sum, pId) => {
          const pPos = computedPosMap.get(pId);
          return sum + (pPos ? pPos.x : 0);
        }, 0);
        const prefX = parents.length > 0 ? parentXSum / parents.length : 0;
        return { node: n, prefX };
      });

      nodesWithPrefX.sort((a, b) => a.prefX - b.prefX);

      let currentX = 0;
      nodesWithPrefX.forEach(({ node, prefX }, index) => {
        if (index === 0) {
          currentX = prefX;
        } else {
          currentX = Math.max(prefX, currentX + X_GAP);
        }
        computedPosMap.set(node.id, { x: currentX, y: levelYPositions[lvl] });
      });
    }

    const anchorComputedPos = computedPosMap.get(anchorNode.id) || { x: 0, y: 0 };
    const dx = anchorOriginalPos.x - anchorComputedPos.x;
    const dy = anchorOriginalPos.y - anchorComputedPos.y;

    setNodes((nds) =>
      nds.map((n) => {
        if (targetNodeIds.has(n.id) && computedPosMap.has(n.id)) {
          if (n.id === anchorNode.id) {
            return { ...n, position: anchorOriginalPos };
          }

          const pos = computedPosMap.get(n.id);
          const rawX = pos.x + dx;
          const rawY = pos.y + dy;

          return {
            ...n,
            position: {
              x: Math.round(rawX / GRID_SIZE) * GRID_SIZE,
              y: Math.round(rawY / GRID_SIZE) * GRID_SIZE,
            },
          };
        }
        return n;
      })
    );
  }, [nodes, edges, setNodes, GRID_SIZE]);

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

      <div
        style={{
          position: 'absolute',
          top: 20,
          left: 20,
          zIndex: 10,
          display: 'flex',
          gap: '12px',
        }}
      >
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

        <button
          onClick={handlePrune}
          style={{
            backgroundColor: '#ef4444',
            color: '#ffffff',
            padding: '10px 18px',
            border: 'none',
            borderRadius: '6px',
            fontWeight: '600',
            cursor: 'pointer',
            fontSize: '14px',
          }}
        >
          Prune
        </button>

        <button
          onClick={handleCleanupRouting}
          style={{
            backgroundColor: '#374151',
            color: '#ffffff',
            padding: '10px 18px',
            border: '1px solid #4b5563',
            borderRadius: '6px',
            fontWeight: '600',
            cursor: 'pointer',
            fontSize: '14px',
          }}
        >
          Cleanup Routing
        </button>
      </div>

      <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          connectionLineComponent={ConnectionLine}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onConnectStart={onConnectStart}
          onEdgeClick={onEdgeClick}
          onPaneClick={handlePaneClick}
          onPaneContextMenu={handlePaneContextMenu}
          onSelectionStart={onSelectionStart}
          onNodeDragStop={onNodeDragStop}
          edgesSelectable={true}
          snapToGrid={false}
          deleteKeyCode={['Delete', 'Backspace']}
          selectionOnDrag={true}
          selectionMode="partial"
          panOnDrag={[2]}
          panOnScroll={true}
          style={{ backgroundColor: '#111827' }} // Attach dark background directly to canvas
        >
          <Background
            variant={BackgroundVariant.Dots}
            color="#6b7280" // Brighter gray for visible contrast
            gap={24}
            size={2}        // Slightly larger dot radius
          />
        </ReactFlow>

        {contextMenu && (
          <div
            style={{
              position: 'fixed',
              top: contextMenu.screenY,
              left: contextMenu.screenX,
              zIndex: 1000,
              backgroundColor: '#1f2937',
              border: '1px solid #374151',
              borderRadius: '8px',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.5)',
              padding: '4px 0',
              minWidth: '130px',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => handleAddBoxAtPosition(contextMenu.flowPosition)}
              style={{
                width: '100%',
                padding: '8px 14px',
                textAlign: 'left',
                background: 'none',
                border: 'none',
                color: '#f3f4f6',
                fontSize: '13px',
                fontWeight: '500',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#374151')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <span style={{ color: '#22c55e', fontWeight: 'bold' }}>+</span> Add box
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function MindMapCanvas() {
  return (
    <ReactFlowProvider>
      <CanvasContent />
    </ReactFlowProvider>
  );
}