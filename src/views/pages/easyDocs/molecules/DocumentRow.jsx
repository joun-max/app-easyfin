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
  customerDocumentList,
  setCustomerDocumentList
}) {
  const { over } = useDndContext();
  const isParentOver = over?.data?.current.type === type;

  return (
    <>
      <Box
        className=""
        >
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
                setCustomerDocumentList={setCustomerDocumentList}
              />
            );
          })}
      </Box>
    </>
  );
}

export default DocumentRow;
