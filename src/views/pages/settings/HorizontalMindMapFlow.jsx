'use client';
import React, { useCallback, useEffect } from 'react';
import {
  ReactFlow,
  Controls,
  useNodesState,
  useEdgesState,
  addEdge,
  useReactFlow,
  Panel,
  Background
} from '@xyflow/react';

import '@xyflow/react/dist/style.css';
import CustomNode from './MindMapNode';
import dagre from 'dagre';
import { useRef } from 'react';
import { FullscreenControl } from './FullScreen';

const nodeTypes = { custom: CustomNode };

const nodeWidth = 200;
const nodeHeight = 60;

// helper: convert JSON -> nodes/edges
function buildGraphFromTree(data) {
  const nodes = [];
  const edges = [];

  const traverse = (node, parentId = null) => {
    const nodeId = node._id;

    nodes.push({
      id: nodeId,
      type: 'custom',
      data: {
        label: node.user
          ? `${node.user.firstName ?? ''} ${node.user.lastName ?? ''}`.trim()
          : 'No User',
        role: node.role,
        email: node.user?.email
      },
      position: { x: 0, y: 0 }
    });

    if (parentId) {
      edges.push({
        id: `e-${parentId}-${nodeId}`,
        source: parentId,
        target: nodeId,
        type: 'smoothstep',
        animated: true
      });
    }

    if (Array.isArray(node.children)) {
      node.children.forEach((child) => traverse(child, nodeId));
    }
  };

  traverse(data);

  return { nodes, edges };
}
//

// helper: dagre layout
function getLayoutedElements(nodes, edges) {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));

  dagreGraph.setGraph({
    rankdir: 'TB',
    ranksep: 120,
    nodesep: 60
  });

  nodes.forEach((n) => {
    dagreGraph.setNode(n.id, {
      width: nodeWidth,
      height: nodeHeight
    });
  });

  edges.forEach((e) => {
    dagreGraph.setEdge(e.source, e.target);
  });

  dagre.layout(dagreGraph);

  nodes.forEach((n) => {
    const pos = dagreGraph.node(n.id);
    n.position = {
      x: pos.x - nodeWidth / 2,
      y: pos.y - nodeHeight / 2
    };
  });

  return { nodes, edges };
}

export default function HorizontalMindMapFlow({ data }) {
  const { nodes: rawNodes, edges: rawEdges } = buildGraphFromTree(data);
  const { nodes: initialNodes, edges: initialEdges } = getLayoutedElements(rawNodes, rawEdges);
  const wrapperRef = useRef(null);
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge({ ...params, type: 'smoothstep' }, eds)),
    [setEdges]
  );

  useEffect(() => {
    const { nodes: n, edges: e } = getLayoutedElements(rawNodes, rawEdges);
    setNodes(n);
    setEdges(e);
  }, [data]);

  return (
    <div ref={wrapperRef} style={{ width: '100%', height: '80vh' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        minZoom={0.2}>
        <Controls
          position="bottom-left"
          showInteractive={false}
          showFitView={false}
          showZoom={false}
        />
        <Background />
        {/* <ZoomControls minZoom={0.2} maxZoom={1.5} /> */}
      </ReactFlow>
    </div>
  );
}
