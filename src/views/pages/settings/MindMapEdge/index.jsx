import { BaseEdge, getStraightPath } from '@xyflow/react';

function MindMapEdge(props) {
  const { sourceX, sourceY, targetX, targetY, style } = props;

  const [edgePath] = getStraightPath({
    sourceX,
    sourceY: sourceY + 18,
    targetX,
    targetY
  });

  return <BaseEdge path={edgePath} style={style} />;
}

export default MindMapEdge;
