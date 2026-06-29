import React from 'react';

import { useDndContext, useDroppable } from '@dnd-kit/core';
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
  customerDocumentList,
  setCustomerDocumentList
}) {
  const { over } = useDndContext();
  const { setNodeRef: setDropableRef, isOver } = useDroppable({
    id: slt.id,
    data: {
      id: slt.id,
      accepts: ['slotGroup:presents'],
      slotCategory: slt,
      type: type
    }
  });

  const isAccepted =
    isOver &&
    overId &&
    type === activeDragItem?.categoryId &&
    activeDragItem?.type &&
    ['slotGroup:presents'].includes(activeDragItem?.type);

  // console.log('isAccepted', isAccepted);

  const style = {
    // transform: CSS.Transform.toString(transform),
    // transition,
    // opacity: isDragging ? 0.5 : 1,
    cursor: 'grab',
    borderRadius: '4px',
    border: isAccepted ? '2px solid #1a83cb !important' : '1px solid transparent'
  };

  return (
    <>
      <Box
        mb={4}
        ref={setDropableRef}
        className="document_slot_items"
        sx={
          isAccepted
            ? {
                border: '2px dashed #1a83cb !important',
                background: 'rgb(230, 239, 245) !important'
              }
            : {}
        }>
        <Typography as="p" variant="subtitle2" m={'0 0 3px 5px'}>
          {/* {slt?.type === 'immobile' ? `${slt?.role?.name}: ` : null} */}
          {slt?.name}
        </Typography>

        {slt?.documentSlots &&
          Array.isArray(slt?.documentSlots) &&
          slt?.documentSlots.length === 0 && (
            <Box className="empty_document_slot">
              <Typography as="p" variant="label2">
                Ziehen Sie einen Slot hierhin
              </Typography>
            </Box>
          )}

        {slt?.documentSlots &&
          Array.isArray(slt?.documentSlots) &&
          slt?.documentSlots.length > 0 && (
            <>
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
                setCustomerDocumentList={setCustomerDocumentList}
              />
              <Box className="empty_document_slot" sx={{ gap: 2 }}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="25px"
                  height="25px"
                  viewBox="0 0 24 24">
                  <path d="M0 0h24v24H0z" fill="none" />
                  <g fill="none">
                    <path d="m12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z" />
                    <path
                      fill="#1a83cb"
                      d="M10.5 20a1.5 1.5 0 0 0 3 0v-6.5H20a1.5 1.5 0 0 0 0-3h-6.5V4a1.5 1.5 0 0 0-3 0v6.5H4a1.5 1.5 0 0 0 0 3h6.5z"
                    />
                  </g>
                </svg>

                <Typography as="p" variant="label2" fontSize={'11px'}>
                  Hier loslassen, um das Dokument am Ende hinzuzufügen
                </Typography>
              </Box>
            </>
          )}
      </Box>
    </>
  );
}

export default DropableGroup;
