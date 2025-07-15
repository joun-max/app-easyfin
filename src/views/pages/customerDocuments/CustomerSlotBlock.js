import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import React from 'react';
import Presents from '@/views/components/atom/Presents';
import CustomerSlotSortable from '@/views/components/dnd/CustomerSlotSortable';

const CustomerSlotBlock = ({
  slot = [],
  clickHandler,
  active,
  removeSlotItem,
  activeDragItem,
  overId
}) => {
  let items =
    slot && Array.isArray(slot?.documentSlots) && slot?.documentSlots.map((slt) => slt.id);

  return (
    <>
      <SortableContext items={items || []} strategy={verticalListSortingStrategy}>
        {slot &&
          Array.isArray(slot?.documentSlots) &&
          slot?.documentSlots.map((slotItem) => {
            return (
              <CustomerSlotSortable
                name={slotItem?.name}
                id={slotItem?.id}
                data={slotItem}
                key={slotItem?.id}
                categoryId={slot?.id}
                clickHandler={clickHandler}
                active={active}
                removeSlotItem={removeSlotItem}
                activeDragItem={activeDragItem}
                overId={overId}
              />
            );
          })}
      </SortableContext>
    </>
  );
};

export default CustomerSlotBlock;
