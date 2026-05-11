import { useDndContext, useDroppable } from '@dnd-kit/core';
import { Box, Button, Card, IconButton, Typography, Stack } from '@mui/material';
import React from 'react';
import DropableGroup from './DropableGroup';

function DocumentRow({
  groupItem,
  clickHandler,
  active,
  activeDragItem,
  removeSlotItem,
  type,
  overId,
  customerDocumentList
}) {
  const { over } = useDndContext();
  const isParentOver = over?.data?.current.type === type;

  return (
    <>
      <Box
        className="document_slot_items"
        sx={
          isParentOver
            ? {
                border: '2px dashed rgb(0,107,110) !important',
                background: 'rgb(230,242,242) !important'
              }
            : {}
        }>
        {groupItem &&
          Array.isArray(groupItem) &&
          groupItem.length > 0 &&
          groupItem.map((item, i) => {
            return (
              <DropableGroup
                key={item?.id}
                slt={item}
                itemName={item?.name}
                roleTyp={item?.role?.typ}
                clickHandler={clickHandler}
                active={active}
                activeDragItem={activeDragItem}
                removeSlotItem={removeSlotItem}
                type={type}
                overId={overId}
                customerDocumentList={customerDocumentList}
              />
            );
          })}
      </Box>
    </>
  );
}

export default DocumentRow;
