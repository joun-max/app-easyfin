import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import React, { useState } from 'react';
import Presents from '@/views/components/atom/Presents';
import CustomerSlotSortable from '@/views/components/dnd/CustomerSlotSortable';
import DropIndicator from './DropIndicator';

const CustomerSlotBlock = ({
  slot = [],
  clickHandler,
  active,
  removeSlotItem,
  activeDragItem,
  overId,type
}) => {
  const [contextMenu, setContextMenu] = React.useState({
    visible: false,
    x: 0,
    y: 0,
    id: null,
    categoryId: null
  });

  let items =
    slot && Array.isArray(slot?.documentSlots) && slot?.documentSlots.map((slt) => slt.id);

  return (
    <>{}
      <SortableContext items={items || []}>
       
        {slot &&
          Array.isArray(slot?.documentSlots) &&
          slot?.documentSlots.map((slotItem) => {
            return (
              <React.Fragment key={slotItem.id}>
                <CustomerSlotSortable
                  name={slotItem?.name}
                  id={slotItem?.id}
                  data={slotItem}
                  key={slotItem?.id}
                  categoryId={slotItem?.preset?.categoryId}
                  clickHandler={clickHandler}
                  active={active}
                  removeSlotItem={removeSlotItem}
                  activeDragItem={activeDragItem}
                  overId={overId}
                  contextMenu={contextMenu}
                  setContextMenu={setContextMenu}
                  type={type}
                />
              </React.Fragment>
            );
          })}
      </SortableContext>
    </>
  );
};

export default CustomerSlotBlock;
