'use client';
import React, { useEffect, useState } from 'react';
import { deleteSlotDocument, getDocumentById, getSlotCatogories } from '@/services/api';
import { toast, ToastContainer } from 'react-toastify';
import Loading from '@/views/components/atom/Loading';
import { Box, Input, Stack, CloseButton, Menu, Button, Flex, Text } from '@mantine/core';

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
  overId
}) => {
  const [loading, setLoading] = useState(false);
  const route = useParams();
  const id = route?.id;
  const fetchLoading = useSelector((state) => state.document.loading.fetch);
  const fileUploaded = useSelector((state) => state.document.fileUploaded);
  const dispath = useDispatch();
  const previousLoading = usePrevious(fetchLoading);

  const fetchDocument = async (data) => {
    let pages;
    // dispath(setFetchLoading(true));
    if (data?.documentSlot?.documentPages && Array.isArray(data?.documentSlot?.documentPages)) {
      pages = data?.documentSlot?.documentPages.map((item) => item._id);
    }
    console.log(pages, data?.documentSlot?.documentPages);
    try {
      let response = await getDocumentById(data?.id, pages);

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
      console.log({
        id: activeCustomerSlotItem?.id,
        categoryId: activeCustomerSlotItem?.categoryId,
        documentSlot: activeCustomerSlotItem?.documentSlot
      });
      fetchDocument({
        id: activeCustomerSlotItem?.id,
        categoryId: activeCustomerSlotItem?.categoryId,
        documentSlot: activeCustomerSlotItem?.documentSlot
      });
    }
  }, [fileUploaded, activeCustomerSlotItem]);

  const clickHandler = (id, catId, data) => {
    setActiveCustomerSlotItem({
      id: id,
      categoryId: catId,
      documentSlot: data
    });
    if (activeCustomerSlotItem?.id != id) {
      fetchDocument({
        id: id,
        categoryId: catId,
        documentSlot: data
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

  return (
    <>
      <SortableContext
        items={slotCategories.map((slt) => slt.id)}
        strategy={verticalListSortingStrategy}>
        {slotCategories.map((slt) => {
          return (
            <CustomerSlotCategorySortable
              key={slt?.id}
              slt={slt}
              clickHandler={clickHandler}
              active={activeCustomerSlotItem}
              activeDragItem={activeDragItem}
              removeSlotItem={removeSlotItem}
              overId={overId}
            />
          );
        })}
      </SortableContext>
      <ToastContainer position="bottom-left" />
    </>
  );
};

export default CustomerDocumetList;
