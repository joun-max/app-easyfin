import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import Slot from '../atom/Slot';

const CatalaogSlotDragable = ({ id, name, categoryId, data }) => {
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
    id: id,
    data: {
      type: 'slotGroup:presents',
      categoryId: categoryId,
      data
    }
  });

  const style = {
    // transform: CSS.Transform.toString(transform),
    // transition,
    // opacity: isDragging ? 0.5 : 1,
    cursor: activeDragItem?.categoryId === overCategoryId ? 'grab' : 'not-allowed'
  };

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      <Slot name={name} />
    </div>
  );
};

export default CatalaogSlotDragable;
