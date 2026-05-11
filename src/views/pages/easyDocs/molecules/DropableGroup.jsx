import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { Box, Button, Card, IconButton, Typography, Stack } from '@mui/material';

import DocSlots from './DocSlots';

function DropableGroup({
  key,
  slt,
  itemName,
  roleTyp,
  clickHandler,
  active,
  activeDragItem,
  removeSlotItem,
  type,
  overId,
  customerDocumentList
}) {
  const { setNodeRef: setDropableRef, isOver } = useDroppable({
    id: slt.id,
    data: {
      id: slt.id,
      accepts: ['slotGroup:presents'],
      slotCategory: slt,
      type: type
    }
  });

  //   console.log(isOver, overId, type, activeDragItem?.categoryId, activeDragItem?.type);

  const isAccepted =
    isOver &&
    overId &&
    type === activeDragItem?.categoryId &&
    activeDragItem?.type &&
    ['slotGroup:presents'].includes(activeDragItem?.type);
  // ["slotGroup:presents"].includes(activeDragItem?.type) && active?.documentSlots?.categoryId===slt?.categoryId;

  const style = {
    // transform: CSS.Transform.toString(transform),
    // transition,
    // opacity: isDragging ? 0.5 : 1,
    cursor: 'grab',
    borderRadius: '4px',
    border: isAccepted ? '1px solid #1a83cb' : '1px solid transparent'
  };

  return (
    <>
      <Box mb={4} ref={setDropableRef}>
        <Typography as="p" variant="subtitle2" m={'0 0 3px 5px'}>
          {/* {slt?.type === 'immobile' ? `${slt?.role?.name}: ` : null} */}
          {slt?.name}
        </Typography>

        {slt?.documentSlots &&
          Array.isArray(slt?.documentSlots) &&
          slt?.documentSlots.length === 0 && (
            <Box className="document_slot_items empty_document_slot">
              <Typography as="p" variant="label2">
                Ziehen Sie einen Slot hierhin
              </Typography>
            </Box>
          )}

        {slt?.documentSlots &&
          Array.isArray(slt?.documentSlots) &&
          slt?.documentSlots.length > 0 && (
            <DocSlots
              activeDragItem={activeDragItem}
              slot={slt}
              itemName={itemName}
              roleTyp={roleTyp}
              clickHandler={clickHandler}
              active={active}
              removeSlotItem={removeSlotItem}
              overId={overId}
              type={type}
              customerDocumentList={customerDocumentList}
            />
          )}
      </Box>
    </>
  );
}

export default DropableGroup;
