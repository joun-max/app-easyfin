import { useDraggable, useDroppable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import Slot from '@/views/components/atom/Slot';
import styles from '@/styles/pages/main.module.css';

import { useSortable } from '@dnd-kit/sortable';
import CustomerSlotBlock from '@/views/pages/customerDocuments/CustomerSlotBlock';
// import Presents from '@/views/components/atom/Presents';
import DropIndicator from '@/views/pages/customerDocuments/DropIndicator';
import React from 'react';
import CustomerDoc from './CustomerDoc';

const CustomerSlotSortable = ({
  roleTyp,
  itemName,
  name,
  data,
  id,
  categoryId,
  clickHandler,
  active,
  removeSlotItem,
  activeDragItem,
  overId,
  contextMenu,
  setContextMenu,
  type,
  customerDocumentList,
  setCustomerDocumentList,
  index
}) => {
  // Sortable behavior for the category
  const {
    attributes,
    listeners,
    setNodeRef: setSortableRef,
    transform,
    transition,
    isDragging
  } = useSortable({
    id: id,

    data: {
      type: 'customerSlotSorting',
      categoryId,
      name
    }
  });

  const { setNodeRef: setDropableRef, isOver } = useDroppable({
    id: id,
    data: {
      type: type,
      slotId: id,
      categoryId,
      accepts: ['slotGroup:presents:uploadedDocument'],
      depth: 1
    }
  });

  const isAccepted =
    isOver &&
    activeDragItem?.type &&
    ['slotGroup:presents:uploadedDocument'].includes(activeDragItem?.type);
  const isHighlighted = isAccepted || active?.id === id;
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    cursor: true ? 'grab' : 'no-drop',
    borderRadius: '4px'
  };

  return (
    <div
      ref={(node) => {
        setSortableRef(node);
      }}
      style={
        isDragging
          ? {
              // minHeight: '3.15rem',
              // border: '2px solid var(--mantine-color-brand-5)',
              // transform: CSS.Transform.toString(transform),
              // transition,
              opacity: 0.3
            }
          : style
      }
      {...attributes}
      {...listeners}
      onClick={() => {
        clickHandler(id, categoryId, data, itemName, roleTyp);
      }}>
      <div ref={setDropableRef}>
        <div
          style={{
            opacity:
              overId === data.id &&
              activeDragItem?.categoryId === type &&
              activeDragItem?.type &&
              ['slotGroup:presents'].includes(activeDragItem?.type)
                ? 1
                : 0,
            transition: 'opacity 0.2s ease-in-out',
            pointerEvents: 'none'
          }}>
          <DropIndicator isOver={overId === data.id} />
        </div>
        <CustomerDoc
          isDragging={isDragging}
          active={active}
          activeDragItem={activeDragItem}
          id={id}
          name={name}
          removeSlotItem={removeSlotItem}
          categoryId={categoryId}
          presetId={id}
          data={data}
          status={data?.status}
          pages={data?.documentPages}
          contextMenu={contextMenu}
          setContextMenu={setContextMenu}
          border={isHighlighted || isDragging}
          customerDocumentList={customerDocumentList}
          setCustomerDocumentList={setCustomerDocumentList}
        />
      </div>
    </div>
  );
};

export default CustomerSlotSortable;
