import { Box, Center, Flex, Text } from '@mantine/core';
import { useDraggable, useDroppable } from '@dnd-kit/core';

import React from 'react';
import styles from '@/styles/components/slot.module.css';
const Presents = ({
  id,
  active,
  activeDragItem,
  name,
  removeSlotItem,
  categoryId,
  presetId,
  status
}) => {
  const [contextMenu, setContextMenu] = React.useState({
    visible: false,
    x: 0,
    y: 0
  });

  const containerRef = React.useRef(null);

  const handleContextMenu = (event) => {
    event.preventDefault();
    setContextMenu({
      visible: true,
      x: event.clientX,
      y: event.clientY - 50
    });
  };

  const handleClick = () => {
    if (contextMenu.visible) {
      setContextMenu({ visible: false, x: 0, y: 0 });
    }
  };

  // Close context on outside click
  React.useEffect(() => {
    window.addEventListener('click', handleClick);
    return () => {
      window.removeEventListener('click', handleClick);
    };
  }, [contextMenu]);

  const {
    setNodeRef: setDropableRef,

    isOver,
    type
  } = useDroppable({
    id: `customerSlotDocument:${id}`,
    disabled:
      activeDragItem?.type === 'slotGroup:presents' ||
      activeDragItem?.type === 'customerSlotSorting',
    data: {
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
    cursor: 'grab',
    borderRadius: '4px',
    border: isHighlighted ? '2px solid var(--mantine-color-brand-5)' : '2px solid transparent'
  };
  return (
    <div className={styles.fixed_slot} style={style}>
      <Box px={'md'} py={'sm'} onContextMenu={handleContextMenu} ref={setDropableRef}>
        <Flex direction="row" align={'center'} gap={'md'}>
          <Flex align={'center'}>
            <svg xmlns="http://www.w3.org/2000/svg" width={18} height={18} viewBox="0 0 24 24">
              <g
                fill={
                  status === 'APPROVED'
                    ? '#29d429'
                    : status === 'REJECTED'
                      ? '#f00'
                      : 'currentColor'
                }>
                <path
                  fillRule="evenodd"
                  d="M5.625 1.5H9a3.75 3.75 0 0 1 3.75 3.75v1.875c0 1.036.84 1.875 1.875 1.875H16.5a3.75 3.75 0 0 1 3.75 3.75v7.875c0 1.035-.84 1.875-1.875 1.875H5.625a1.875 1.875 0 0 1-1.875-1.875V3.375c0-1.036.84-1.875 1.875-1.875M12.75 12a.75.75 0 0 0-1.5 0v2.25H9a.75.75 0 0 0 0 1.5h2.25V18a.75.75 0 0 0 1.5 0v-2.25H15a.75.75 0 0 0 0-1.5h-2.25z"
                  clipRule="evenodd"></path>
                <path d="M14.25 5.25a5.23 5.23 0 0 0-1.279-3.434a9.77 9.77 0 0 1 6.963 6.963A5.23 5.23 0 0 0 16.5 7.5h-1.875a.375.375 0 0 1-.375-.375z"></path>
              </g>
            </svg>
          </Flex>
          <Box>
            <Text size="sm">{name}</Text>
          </Box>
          <Box>
            <div className={styles.presents_edit}>
              <svg xmlns="http://www.w3.org/2000/svg" width={12} height={12} viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  fillRule="evenodd"
                  d="M14.757 2.621a4.682 4.682 0 0 1 6.622 6.622l-9.486 9.486c-.542.542-.86.86-1.216 1.137q-.628.492-1.35.835c-.406.193-.834.336-1.56.578l-3.332 1.11l-.802.268a1.81 1.81 0 0 1-2.29-2.29l1.378-4.133c.242-.727.385-1.155.578-1.562q.344-.72.835-1.35c.276-.354.595-.673 1.137-1.215zM4.4 20.821l2.841-.948c.791-.264 1.127-.377 1.44-.526q.572-.274 1.073-.663c.273-.214.525-.463 1.115-1.053l7.57-7.57a7.36 7.36 0 0 1-2.757-1.744A7.36 7.36 0 0 1 13.94 5.56l-7.57 7.57c-.59.589-.84.84-1.053 1.114q-.39.5-.663 1.073c-.149.313-.262.649-.526 1.44L3.18 19.6zM15.155 4.343c.035.175.092.413.189.69a5.86 5.86 0 0 0 1.4 2.222a5.86 5.86 0 0 0 2.221 1.4c.278.097.516.154.691.189l.662-.662a3.182 3.182 0 0 0-4.5-4.5z"
                  clipRule="evenodd"></path>
              </svg>
            </div>
          </Box>
          <Box style={{ marginLeft: 'auto' }}>
            {status === 'UPLOADED' && (
              <Flex direction={'row'} align={'center'} justify={'center'}>
                <div className={styles.dots}>
                  <div className={styles.ping}></div>
                </div>
              </Flex>
            )}
          </Box>
        </Flex>
      </Box>
      {/* Right-click context menu */}
      {contextMenu.visible && (
        <Box
          className={styles.right_context}
          style={{
            top: contextMenu.y,
            left: contextMenu.x
          }}>
          <Text
            className={styles.context_menu_item}
            size="sm"
            onClick={() => removeSlotItem(categoryId, presetId)}
            c={'var(--mantine-color-error-5)'}>
            Dokumentenslot löschen
          </Text>
        </Box>
      )}
    </div>
  );
};

export default Presents;
