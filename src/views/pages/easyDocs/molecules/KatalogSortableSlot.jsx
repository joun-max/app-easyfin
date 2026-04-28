import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { Box, Typography } from '@mui/material';

function KatalogSortableSlot({ preset, groupType }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
    overCategoryId,
    activeDragItem
  } = useDraggable({
    id: preset?.id,
    data: {
      type: 'slotGroup:presents',
      categoryId: groupType,
      data: preset
    }
  });

  const style = {
    // transform: CSS.Transform.toString(transform),
    // transition,
    opacity: isDragging ? 0.5 : 1,
    cursor: 'grab'
    // cursor: activeDragItem?.categoryId === overCategoryId ? 'grab' : 'not-allowed'
  };
  return (
    <Box
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      key={preset?.id}
      className="category_slot">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={12}
        height={12}
        viewBox="0 0 20 20"
        className="icon">
        <path
          fill="currentColor"
          d="M6 2a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7.414a1.5 1.5 0 0 0-.44-1.06l-3.914-3.915A1.5 1.5 0 0 0 10.586 2zM5 4a1 1 0 0 1 1-1h4v3.5A1.5 1.5 0 0 0 11.5 8H15v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1zm9.793 3H11.5a.5.5 0 0 1-.5-.5V3.207z"></path>
      </svg>
      <Typography as="p" className="slot_preset_text">
        {preset?.name}
      </Typography>
    </Box>
  );
}

export default KatalogSortableSlot;
