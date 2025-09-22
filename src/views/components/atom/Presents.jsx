import { Box, Button, Center, Flex, Grid, Input, Text } from '@mantine/core';
import { useDraggable, useDroppable } from '@dnd-kit/core';

import React, { useState } from 'react';
import styles from '@/styles/components/slot.module.css';
import { TextField } from '@mui/material';
import { toast } from 'react-toastify';
import { editDocumentSlot } from '@/services/api';
import { useSelector } from 'react-redux';

const Presents = ({
  id,
  active,
  activeDragItem,
  name,
  removeSlotItem,
  categoryId,
  presetId,
  status,
  contextMenu,
  setContextMenu,
  border,
  pages
}) => {
  const containerRef = React.useRef(null);
  const [editSlot, setEditSlot] = useState(null);
  const [editSlotValue, setEditSlotValue] = useState(name);
  const pageDocument = useSelector((state) => state.document.pageDocuments);

  const slotEdithandler = (slotId, value) => {
    if (slotId) {
      setEditSlot(slotId);
      setEditSlotValue(value);
    }
  };
  const slotEditTextChnageHandler = (e) => {
    setEditSlotValue(e.target.value);
  };
  const cancelSlotEditHandler = () => {
    setEditSlot(null);
    setEditSlotValue(name);
  };

  const saveEditSlotValue = async () => {
    try {
      if (!editSlotValue || !editSlot) return;
      let sentData = {
        name: editSlotValue
      };
      let res = await editDocumentSlot(editSlot, sentData);

      if (res && res?.data?.success) {
        setEditSlot(null);
      } else {
        toast.error('Failed to update name');
      }
    } catch (error) {
      toast.error(error?.message || error);
    }
  };

  const handleContextMenu = (event) => {
    event.preventDefault();
    setContextMenu({
      visible: true,
      x: event.clientX,
      y: event.clientY - 50,
      id
    });
  };

  // Close context on outside click
  // Close context on outside click
  React.useEffect(() => {
    const handleClick = () => {
      if (contextMenu?.visible) {
        setContextMenu({ visible: false, x: 0, y: 0, id: null });
      }
    };

    window.addEventListener('click', handleClick);
    return () => {
      window.removeEventListener('click', handleClick);
    };
  }, [contextMenu?.visible]);

  const isContextOpen = contextMenu?.visible && contextMenu?.id === id;

  return (
    <div className={styles.fixed_slot} style={{ border: border }}>
      <Box px={'sm'} py={'sm'} onContextMenu={handleContextMenu}>
        <Grid
          className={styles.Custome_grid}
          align={'center'}
          grow
          gutter={{ base: 5, xs: 5, md: 5, xl: 5 }}
          style={{ flexWrap: 'nowrap !important' }}>
          <Grid.Col span={1}>
            <Flex align={'center'}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={18}
                height={18}
                viewBox="0 0 24 24"
                style={{ flexShrink: 0 }}>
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
          </Grid.Col>
          <Grid.Col span={9}>
            {!editSlot && <Text size="sm">{editSlotValue}</Text>}
            {editSlot && (
              <Flex gap={2}>
                <div>
                  <Input
                    size="sm"
                    onChange={slotEditTextChnageHandler}
                    value={editSlotValue}
                    style={{ maxWidth: '135px' }}
                  />
                </div>
                <div>
                  <Flex direction={'row'} align={'center'}>
                    <Button variant="transparent" p={0} onClick={cancelSlotEditHandler}>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={22}
                        height={22}
                        viewBox="0 0 24 24">
                        <path
                          fill="#fe5f55"
                          fillRule="evenodd"
                          d="M21 12a9 9 0 1 1-18 0a9 9 0 0 1 18 0M7.293 16.707a1 1 0 0 1 0-1.414L10.586 12L7.293 8.707a1 1 0 0 1 1.414-1.414L12 10.586l3.293-3.293a1 1 0 1 1 1.414 1.414L13.414 12l3.293 3.293a1 1 0 0 1-1.414 1.414L12 13.414l-3.293 3.293a1 1 0 0 1-1.414 0"
                          clipRule="evenodd"></path>
                      </svg>
                    </Button>
                    <Button variant="transparent" p={0} onClick={saveEditSlotValue}>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={20}
                        height={20}
                        viewBox="0 0 24 24">
                        <path
                          fill="#06d6a0"
                          d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10s10-4.5 10-10S17.5 2 12 2m-2 15l-5-5l1.41-1.41L10 14.17l7.59-7.59L19 8z"></path>
                      </svg>
                    </Button>
                  </Flex>
                </div>
              </Flex>
            )}
          </Grid.Col>
          {!editSlot && (
            <Grid.Col span={1}>
              <>
                <div className={styles.presents_edit}>
                  <Button
                    variant="transparent"
                    onClick={() => slotEdithandler(id, name)}
                    style={{ padding: 0 }}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={12}
                      height={12}
                      viewBox="0 0 24 24">
                      <path
                        fill="currentColor"
                        fillRule="evenodd"
                        d="M14.757 2.621a4.682 4.682 0 0 1 6.622 6.622l-9.486 9.486c-.542.542-.86.86-1.216 1.137q-.628.492-1.35.835c-.406.193-.834.336-1.56.578l-3.332 1.11l-.802.268a1.81 1.81 0 0 1-2.29-2.29l1.378-4.133c.242-.727.385-1.155.578-1.562q.344-.72.835-1.35c.276-.354.595-.673 1.137-1.215zM4.4 20.821l2.841-.948c.791-.264 1.127-.377 1.44-.526q.572-.274 1.073-.663c.273-.214.525-.463 1.115-1.053l7.57-7.57a7.36 7.36 0 0 1-2.757-1.744A7.36 7.36 0 0 1 13.94 5.56l-7.57 7.57c-.59.589-.84.84-1.053 1.114q-.39.5-.663 1.073c-.149.313-.262.649-.526 1.44L3.18 19.6zM15.155 4.343c.035.175.092.413.189.69a5.86 5.86 0 0 0 1.4 2.222a5.86 5.86 0 0 0 2.221 1.4c.278.097.516.154.691.189l.662-.662a3.182 3.182 0 0 0-4.5-4.5z"
                        clipRule="evenodd"></path>
                    </svg>
                  </Button>
                </div>
              </>
            </Grid.Col>
          )}
          <Grid.Col span={1}>
            {status === 'UPLOADED' && pages && pages.length > 0 && (
              <Flex direction={'row'} align={'center'} justify={'center'}>
                <div className={styles.dots}>
                  <div className={styles.ping}></div>
                </div>
              </Flex>
            )}
          </Grid.Col>
        </Grid>
      </Box>
      {/* Right-click context menu */}
      {isContextOpen && (
        <Box
          className={styles.right_context}
          style={{
            top: contextMenu?.y,
            left: contextMenu?.x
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
