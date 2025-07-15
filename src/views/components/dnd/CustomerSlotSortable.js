import { useDraggable, useDroppable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import Slot from '@/views/components/atom/Slot';
import styles from '@/styles/pages/main.module.css';
import { Box, Flex, Button, Text } from '@mantine/core';
import { useSortable } from '@dnd-kit/sortable';
import CustomerSlotBlock from '@/views/pages/customerDocuments/CustomerSlotBlock';
import Presents from '@/views/components/atom/Presents';

const CustomerSlotSortable = ({
  name,
  data,
  id,
  categoryId,
  clickHandler,
  active,
  removeSlotItem,
  activeDragItem,
  overId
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
      categoryId
    }
  });

  const {
    setNodeRef: setDropableRef,
    isOver,
    type
  } = useDroppable({
    id: `customerSlotDocument:${id}`,
    data: {
      slotId: id,
      categoryId,
      accepts: ['slotGroup:presents:uploadedDocument']
    }
  });

  const isAccepted =
    overId &&
    activeDragItem?.type &&
    ['slotGroup:presents:uploadedDocument'].includes(activeDragItem?.type);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    cursor: isAccepted ? 'grab' : 'no-drop'
  };

  const isHighlighted = isAccepted || active?.id === id;

  return (
    <div
      ref={(node) => {
        setSortableRef(node);
        // setDropableRef(node);
      }}
      {...attributes}
      {...listeners}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        cursor: isAccepted ? 'grab' : 'no-drop',
        border: isHighlighted ? '2px solid var(--mantine-color-brand-5)' : '2px solid transparent',
        borderRadius: '8px'
      }}
      onClick={() => clickHandler(id, categoryId, data)}>
      <Presents name={name} removeSlotItem={removeSlotItem} categoryId={categoryId} presetId={id} />
    </div>
  );
};

export default CustomerSlotSortable;
