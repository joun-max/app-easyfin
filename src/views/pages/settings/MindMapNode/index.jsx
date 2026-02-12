import React from 'react';
import { Handle, Position } from '@xyflow/react';

/** role-based colors */
const roleColors = {
  OWNER: '#dbeafe',
  MAKLER: '#ecfeff',
  MANAGEMENT: '#ecfdf5'
};

const CustomNode = ({ data }) => {
  const bgColor = roleColors[data.role] || '#ffffff';

  return (
    <div
      style={{
        minWidth: 200,
        maxWidth: 260,
        padding: '10px 12px',
        borderRadius: 8,
        background: bgColor,
        border: '1px solid #cbd5e1',
        boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
        fontSize: 12,
        lineHeight: 1.4,
        position: 'relative'
      }}>
      {/* Name */}
      <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.label || 'No User'}</div>

      {/* Role */}
      {data.role && (
        <div
          style={{
            fontSize: 11,
            fontWeight: 500,
            color: '#334155',
            marginBottom: 2
          }}>
          {data.role}
        </div>
      )}

      {/* Email */}
      {data.email && (
        <div
          style={{
            fontSize: 10,
            color: '#64748b',
            wordBreak: 'break-all'
          }}>
          {data.email}
        </div>
      )}

      {/* React Flow handles */}
      <Handle type="target" position={Position.Top} style={{ opacity: 0 }} />
      <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} />
    </div>
  );
};

export default CustomNode;
