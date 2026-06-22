import { useDraggable, useDroppable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import Slot from '@/views/components/atom/Slot';
import styles from '@/styles/pages/main.module.css';
import { Box, Flex, Button, Text, Stack, Input } from '@mantine/core';
import { useSortable } from '@dnd-kit/sortable';
import CustomerSlotBlock from '@/views/pages/customerDocuments/CustomerSlotBlock';
import { useState } from 'react';
import { is } from 'date-fns/locale';

const CustomerSlotCategorySortable = ({
  roleTyp,
  itemName,
  slt,
  clickHandler,
  active,
  activeDragItem,
  removeSlotItem,
  overId,
  type
}) => {
  // Sortable behavior for the category
  const [collapeGroup, setCollapseGroup] = useState({});
  const [addNew, setAddnew] = useState(null);
  const [newSlotValue, setNewSlotValue] = useState('');

  const cancelNewSlot = () => {
    setAddnew(null);
    setNewSlotValue(null);
  };

  const saveNewSlot = () => {};

  const addNewSlotHandler = (categoryId) => {
    setAddnew(categoryId);
  };

  // const {
  //   attributes,
  //   listeners,
  //   setNodeRef: setSortableRef,
  //   transform,
  //   transition,
  //   isDragging
  // } = useSortable({
  //   id: slt.id,
  //   data: {
  //     type: 'slotCategorySorting',
  //     categoryId: slt?.presets?.categoryId
  //   }
  // });

  const { setNodeRef: setDropableRef, isOver } = useDroppable({
    id: slt.id,
    data: {
      id: slt.id,
      accepts: ['slotGroup:presents'],
      slotCategory: slt,
      type: type
    }
  });
  console.log({
    id: slt.id,
    accepts: ['slotGroup:presents'],
    slotCategory: slt,
    type: type
  });
  const isAccepted =
    isOver &&
    overId &&
    type === activeDragItem?.categoryId &&
    activeDragItem?.type &&
    ['slotGroup:presents'].includes(activeDragItem?.type);
  // ["slotGroup:presents"].includes(activeDragItem?.type) && active?.documentSlots?.categoryId===slt?.categoryId;

  const style = {
    // transform: CSS.Transform.toString(transform),
    // transition,
    // opacity: isDragging ? 0.5 : 1,
    cursor: 'grab',
    borderRadius: '4px',
    border: isAccepted ? '1px solid var(--mantine-color-brand-5)' : '1px solid transparent'
  };

  return (
    <div
      // ref={(el) => {
      //   setSortableRef(el);
      // }}
      style={style}
      // {...attributes}
      // {...listeners}
      className="Sortable">
      <Stack
        key={slt?.id}
        className={`dropable ${styles.main_cat}`}
        ref={setDropableRef}
        gap={'sm'}
        mb="md">
        <div className="header">
          <Flex
            direction="row"
            alignItems={'cewnter'}
            justify={'space-between'}
            style={{ alignItems: 'center' }}
            onClick={() => setCollapseGroup((prev) => ({ ...prev, [slt?.id]: !prev[slt.id] }))}>
            <Box>
              {/* <Text fw={400} size="xs" style={{ textTransform: 'capitalize' }}>
                {slt?.type}
              </Text> */}
              <Text fw={500} size="sm">
                {slt?.type === 'immobile' ? `${slt?.role?.name}: ` : null}
                {slt?.name}
              </Text>
            </Box>
            <Box style={{ cursor: 'pointer', alignSelf: 'flex-start' }}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={18}
                height={18}
                viewBox="0 0 20 20"
                style={
                  collapeGroup[slt.id]
                    ? { transform: 'rotate(180deg)', marginTop: '-11px' }
                    : { transform: 'rotate(0deg)', marginTop: '-11px' }
                }>
                <g fill="currentColor">
                  <path d="m16.64 8.268l-6 5c-1.024.854-2.304-.683-1.28-1.536l6-5c1.024-.854 2.305.683 1.28 1.536"></path>
                  <path d="m4.64 6.732l6 5c1.024.853-.256 2.39-1.28 1.536l-6-5c-1.024-.853.256-2.39 1.28-1.536"></path>
                </g>
              </svg>
            </Box>
          </Flex>
        </div>
        <Stack gap={'0px'} style={collapeGroup[slt.id] ? { display: 'none' } : { display: 'flex' }}>
          {slt && !Array.isArray(slt?.documentSlots) && (
            <Box
              style={{
                border: '2px dashed var(--mantine-color-grey-3)',
                padding: '18px',
                borderRadius: '4px'
              }}>
              <Text size="sm" fw={400}>
                Ziehen Sie einen Slot hierhin
              </Text>
            </Box>
          )}
          {/* <Box style={{ border: '1px solid blue' }}> */}
          <CustomerSlotBlock
            activeDragItem={activeDragItem}
            slot={slt}
            itemName={itemName}
            roleTyp={roleTyp}
            clickHandler={clickHandler}
            active={active}
            removeSlotItem={removeSlotItem}
            overId={overId}
            type={type}
          />
          {/* </Box> */}
          {/* <div className={styles.list_footer}>
            {!addNew && (
              <Button
                variant="transparent"
                size="sm"
                color="var(--mantine-color-grey-5)"
                // onClick={() => addNewSlotHandler(slt)}
              >
                + Eigenen Slot erstellen
              </Button>
            )}
            {addNew && (
              <Flex gap={2}>
                <div>
                  <Input
                    size="sm"
                    onChange={slotEditTextChnageHandler}
                    value={newSlotValue}
                    style={{ maxWidth: '135px' }}
                  />
                </div>
                <div>
                  <Flex direction={'row'} align={'center'}>
                    <Button variant="transparent" p={0} onClick={cancelNewSlot}>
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
                    <Button variant="transparent" p={0} onClick={saveNewSlot}>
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
          </div> */}
        </Stack>
      </Stack>
    </div>
  );
};

export default CustomerSlotCategorySortable;
