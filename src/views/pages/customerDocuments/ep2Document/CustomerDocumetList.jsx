'use client';
import React, { useEffect, useState } from 'react';
import { deleteSlotDocument, getDocumentById, getSlotCatogories } from '@/services/api';
import { toast, ToastContainer } from 'react-toastify';
import Loading from '@/views/components/atom/Loading';
import { Box, Input, Stack, CloseButton, Menu, Button, Flex, Text, Skeleton } from '@mantine/core';

import styles from '@/styles/pages/main.module.css';
import Slot from '@/views/components/atom/Slot';
import CatalaogSlotDragable from '@/views/components/dnd/CatalogSlotDragable';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors
} from '@dnd-kit/core';
import { SortableContext, arrayMove, verticalListSortingStrategy } from '@dnd-kit/sortable';
import CustomerSlotCategorySortable from '@/views/components/dnd/CustomerSlotCategorySortable';
import { useParams } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { usePrevious } from '@/hooks/usePrevious';
import { setFetchLoading, setPageDocuments } from '@/redux/slices/documentSlice';

const CustomerDocumetList = ({
  slotCategories,
  setDocumentById,
  documentById,
  activeCustomerSlotItem,
  setActiveCustomerSlotItem,
  activeDragItem,
  setCustomerDocumentList,
  overId,
  toggleTrash,
  sectionsState
}) => {
  const [loading, setLoading] = useState(false);
  const route = useParams();
  const id = route?.id;
  const fetchLoading = useSelector((state) => state.document.loading.fetch);
  const fileUploaded = useSelector((state) => state.document.fileUploaded);
  const dispath = useDispatch();
  const previousLoading = usePrevious(fetchLoading);
  const documentListLoading = useSelector((state) => state.document.documentListLoading);

  const fetchDocument = async (data) => {
    try {
      let response = await getDocumentById(data?.id, id);

      if (response && response?.data?.success) {
        dispath(setPageDocuments(response?.data?.data?.documentByIds));

        // setDocumentById(response?.data?.data?.documentByIds);
      } else {
        toast.error(response?.data?.error?.message || 'Failed to fetch catalog');
      }
    } catch (error) {
      toast.error(error?.message || error);
    }
  };

  useEffect(() => {
    if (
      activeCustomerSlotItem &&
      activeCustomerSlotItem?.id &&
      activeCustomerSlotItem?.categoryId
    ) {
      fetchDocument({
        id: activeCustomerSlotItem?.id,
        categoryId: activeCustomerSlotItem?.categoryId,
        documentSlot: activeCustomerSlotItem?.documentSlot
      });
    }
  }, [fileUploaded, activeCustomerSlotItem]);

  const clickHandler = (id, catId, data, itemName, roleTyp) => {
    debugger;
    let fileName;
    if (roleTyp) {
      fileName = `${data?.key}_(${roleTyp}_${itemName})`;
    } else {
      fileName = `${data?.key}_(${itemName})`;
    }

    setActiveCustomerSlotItem({
      id: id,
      categoryId: catId,
      documentSlot: { ...data, fileName: fileName }
    });
    toggleTrash(true);
    if (activeCustomerSlotItem?.id != id) {
      fetchDocument({
        id: id,
        categoryId: catId,
        documentSlot: { ...data, fileName: fileName }
      });
    }
  };

  const removeSlotItem = async (categoryId, presetId) => {
    try {
      let res = await deleteSlotDocument(presetId);
      if (res && res?.data?.success && !res?.data?.error) {
        setCustomerDocumentList((prevList) =>
          prevList.map((category) => {
            // if (category.id === categoryId) {
            return {
              ...category,
              documentSlots: category.documentSlots.filter((preset) => preset.id !== presetId)
            };

            return category;
          })
        );
        setActiveCustomerSlotItem(null);
      } else {
        toast.error(res?.data?.error?.message || 'Failed to delete document slot');
      }
    } catch (error) {
      toast.error(error?.message || error);
    }
  };

  const grouped = slotCategories.reduce((acc, item) => {
    acc[item.type] = acc[item.type] || [];
    acc[item.type].push(item);
    return acc;
  }, {});

  if (documentListLoading) {
    return (
      <Box className={styles.loadingContainer}>
        <Stack gap={'sm'} style={{ marginBottom: '1.5rem' }}>
          <Skeleton height={10} width={'40%'} />
          <Flex gap={'sm'} align={'center'} justify={'space-between'}>
            <Skeleton height={10} width={'70%'} />
            <Skeleton height={10} width={'10%'} />
          </Flex>
          <Skeleton height={50} width={'100%'} />
          <Skeleton height={50} width={'100%'} />
        </Stack>
        <Stack gap={'sm'} style={{ marginBottom: '1.5rem' }}>
          <Skeleton height={10} width={'40%'} />
          <Flex gap={'sm'} align={'center'} justify={'space-between'}>
            <Skeleton height={10} width={'70%'} />
            <Skeleton height={10} width={'10%'} />
          </Flex>
          <Skeleton height={50} width={'100%'} />
          <Skeleton height={50} width={'100%'} />
        </Stack>
        <Stack gap={'sm'} style={{ marginBottom: '1.5rem' }}>
          <Skeleton height={10} width={'40%'} />
          <Flex gap={'sm'} align={'center'} justify={'space-between'}>
            <Skeleton height={10} width={'70%'} />
            <Skeleton height={10} width={'10%'} />
          </Flex>
          <Skeleton height={50} width={'100%'} />
          <Skeleton height={50} width={'100%'} />
        </Stack>
        <Stack gap={'sm'} style={{ marginBottom: '1.5rem' }}>
          <Skeleton height={10} width={'40%'} />
          <Flex gap={'sm'} align={'center'} justify={'space-between'}>
            <Skeleton height={10} width={'70%'} />
            <Skeleton height={10} width={'10%'} />
          </Flex>
          <Skeleton height={50} width={'100%'} />
          <Skeleton height={50} width={'100%'} />
        </Stack>
      </Box>
    );
  }

  return (
    <>
      {/* <SortableContext
        items={slotCategories.map((slt) => slt.id)}
        strategy={verticalListSortingStrategy}> */}
      {Object.keys(grouped).map((group, i) => {
        return (
          <Box
            key={`group_${i}`}
            style={{
              border: '1px solid #b7b7b7',
              marginBottom: '10px',
              padding: '8px',
              borderRadius: '5px'
            }}>
            {grouped[group] && grouped[group].length > 0 && group !== 'unknown' && (
              <Text fw={600} size="md" style={{ textTransform: 'capitalize', marginBottom: '8px' }}>
                {group}
              </Text>
            )}
            {grouped[group].map((slt) => {
              console.log('SSLLLLLLLLTT', slt);
              return (
                // <Box style={{ border: '1px solid red' }}>
                <CustomerSlotCategorySortable
                  key={slt?.id}
                  slt={slt}
                  itemName={slt?.name}
                  roleTyp={slt?.role?.typ}
                  clickHandler={clickHandler}
                  active={activeCustomerSlotItem}
                  activeDragItem={activeDragItem}
                  removeSlotItem={removeSlotItem}
                  type={group}
                  overId={overId}
                />
                // </Box>
              );
            })}
          </Box>
        );
      })}

      {/* </SortableContext> */}
      <ToastContainer position="bottom-left" />
    </>
  );
};

export default CustomerDocumetList;
