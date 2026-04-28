import React from 'react';

import {
  Box,
  Divider,
  FormControl,
  InputAdornment,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { Group, Panel, Separator } from 'react-resizable-panels';
import Katalogs from '../molecules/Katalogs';
import BankDocument from '../molecules/BankDocument';
import DocumentList from '../molecules/DocumentList';
import { createPortal } from 'react-dom';
import {
  DndContext,
  useSensor,
  useSensors,
  PointerSensor,
  DragOverlay,
  pointerWithin,
  closestCorners,
  closestCenter,
  useDroppable
} from '@dnd-kit/core';
import { createEp2DocumentSlot } from '@/services/api';
import { toast } from 'react-toastify';
import { setActionLoading } from '@/redux/slices/settingSlice';
import { useParams, useSearchParams } from 'next/navigation';
import DocumentPreview from './DocumentPreview';
import CustomerDoc from '../molecules/CustomerDoc';

function OutletBody({ bankDocLoading, offers, bankDocuments, activeOffer }) {
  const params = useParams();
  const searchParams = useSearchParams();
  const [activeDragItem, setActiveDragItem] = React.useState(null);
  const [activeDragItemData, setActiveDragItemData] = React.useState(null);
  const [customerDocumentList, setCustomerDocumentList] = React.useState([]);
  const [documentById, setDocumentById] = React.useState([]);

  // Selected document slot or preset from customer document list
  const [activeCustomerSlotItem, setActiveCustomerSlotItem] = React.useState(null);

  // Selected document single page from document preview
  const [activeDocument, setActiveDocument] = React.useState(null);
  const [overId, setOverId] = React.useState(null);
  const [overcategoryId, setOverCategoryId] = React.useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 10
      }
    })
  );

  const [dragType, setDragType] = React.useState(null);

  // Utility: Find target by nested slot id
  const findTargetBySlotId = (slotId) => {
    return customerDocumentList.find(
      (t) => t?.documentSlots && t?.documentSlots.find((s) => s.id === slotId)
    );
  };

  const handleDragStart = (event) => {
    const { active } = event;
    console.log('DRAG START', active);
    setActiveDragItemData(active.data.current);
    setActiveDragItem(active.id); // e.g., catalog:categoryId:presetId
    setDragType(active.data.current?.data?.type);
  };

  const handleDragOver = (event) => {
    const { active, over } = event;
    console.log('DRAG END', active, over);
    if (!over) return;
    let categoryId = active?.data?.current?.categoryId;
    let overCategoryId = over?.data?.current?.type || over?.data?.current?.slotCategory?.categoryId;
    setOverCategoryId(overCategoryId);

    if (categoryId === overCategoryId) {
      if (active?.data?.current?.type !== 'customerSlotSorting') setOverId(over.id);
    }
  };

  // Presets droping update document slot
  const dropDocumentSlot = async (data) => {
    try {
      let res = await createEp2DocumentSlot(params?.id, data);
      if (res && res.data?.success) {
        return res?.data?.data;
        // toast.success('Document slot created');
      } else {
        toast.error(res?.data?.error?.message || 'Failed to update document slot ');
      }
    } catch (error) {
      toast.error(error?.message || 'An error occurred while updating document slot ');
    } finally {
      setActionLoading(false);
    }

    return false;
  };

  // Sorting api call for document slots;
  const updateSortOrderOfDocumentSlots = async (categoryId, SlotList) => {
    try {
      setActionLoading(true);
      let res = await setSortingOfDocSlots(params?.id, {
        categoryId: categoryId,
        list: SlotList
      });
      if (res && res.data?.success) {
        // toast.success('Updated sorting of slots');
        return true;
      } else {
        toast.error(res?.data?.error?.message || 'Failed to update ');
      }
    } catch (error) {
      toast.error(error?.message || 'An error occurred while updating ');
    } finally {
      setActionLoading(false);
    }

    return false;
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;

    if (!active || !over) {
      setActiveDragItem(null);
      setActiveDragItemData(null);
      return;
    }
    // New code

    const activeItem = active.data.current;
    const overId = over.id;
    let owner = findTargetBySlotId(overId);
    if (!owner) {
      owner = customerDocumentList.find((t) => t.id.toString() === overId.toString());
    }

    // Drag n drop of slot on customer slot groups
    if (active?.data?.current?.type === 'slotGroup:presents:uploadedDocument') {
      const allowedTypes = over?.data?.current?.accepts || [];

      if (!allowedTypes.includes('slotGroup:presents:uploadedDocument')) {
        return; //  drop not allowed here, early exit to prevent pull-back
      }
      let categoryId = over?.data?.current?.categoryId; // You may adjust this based on your `over.id` structure
      let documentSlotId = over?.data?.current?.slotId;
      let documentId = active?.data?.current?.docId;

      let refined = documents.filter((item) => item._id !== documentId);
      dispatch(setUploadedDocument(refined));
      let sentData = {
        documentId: documentId,
        documentSlotId: documentSlotId
      };
      dropDocumentToSlot(sentData);
    }

    // drag type source---done
    if (active?.data?.current?.type === 'slotGroup:presents') {
      debugger;
      let categoryId = active?.data?.current?.categoryId; // You may adjust this based on your `over.id` structure
      let overCategoryId =
        over?.data?.current?.type || over?.data?.current?.slotCategory?.categoryId;

      if (categoryId === overCategoryId) {
        const overIndex = owner.documentSlots.findIndex((s) => s.id === overId);

        let sentData = {
          categoryId: categoryId,
          customerSlotGroupId: owner?.id,
          preset: {
            id: active?.data?.current?.data?.id,
            name: active?.data?.current?.data?.name
          }
        };
        let newItem = await dropDocumentSlot(sentData);
        console.log('new ITEM', newItem);
        if (newItem) {
          const newSlot =
            overIndex !== -1
              ? [
                  ...owner.documentSlots.slice(0, overIndex),
                  newItem,
                  ...owner.documentSlots.slice(overIndex)
                ]
              : [...owner.documentSlots, newItem];

          let copyCustomerList = [...customerDocumentList];

          let newCustomerList = copyCustomerList.map((t) =>
            t.id === owner.id ? { ...t, documentSlots: newSlot } : t
          );
          setCustomerDocumentList(newCustomerList);

          const newOrderList = newSlot.map((item, index) => {
            item.sortOrder = 100 + index * 100;
            return item;
          });
          updateSortOrderOfDocumentSlots(categoryId, newOrderList);
          // fetchDocumentGroups();
        }
      }

      setActiveDragItemData(null);
    }

    // SORTING customer slot group
    if (active?.data?.current?.type === 'slotCategorySorting') {
      const oldIndex = customerDocumentList.findIndex((item) => item.id === active.id);
      const newIndex = customerDocumentList.findIndex((item) => item.id === over.id);

      if (oldIndex === -1 || newIndex === -1) return;

      // Clone the list
      const updatedList = [...customerDocumentList];

      // Rearrange array to reflect visual order
      const newList = arrayMove(updatedList, oldIndex, newIndex);
      let NewOrderList = newList.map((item, index) => {
        item.sortOrder = 100 + index * 100;
        return item;
      });
      setCustomerDocumentList(newList);
      updateCustmerSlotGroup(NewOrderList);
    }
    // SORTING docujmtn preview images side wise
    if (active?.data?.current?.type === 'documentPreviewSortingSide') {
      const oldIndex = pageDocument.findIndex((item) => item.id === active.id);
      const newIndex = pageDocument.findIndex((item) => item.id === over.id);
      const newList = arrayMove(pageDocument, oldIndex, newIndex);
      const newOrderList = newList.map((item, index) => ({
        ...item, // clone the frozen item
        sortOrder: 100 + index * 100
      }));
      dispatch(setPageDocuments(newList));
      // setDocumentById(newList);
      updateSortOrderOfPages(newOrderList);
    }
    // SORTING docujmtn preview images grid view
    if (active?.data?.current?.type === 'documentPreviewSortingGrid') {
      const oldIndex = pageDocument.findIndex((item) => item.id === active.id);
      const newIndex = pageDocument.findIndex((item) => item.id === over.id);
      const newList = arrayMove(pageDocument, oldIndex, newIndex);

      const newOrderList = newList.map((item, index) => ({
        ...item, // clone the frozen item
        sortOrder: 100 + index * 100
      }));
      dispatch(setPageDocuments(newList));
      // setDocumentById(newList);
      updateSortOrderOfPages(newOrderList);
    }
    // SORTING of presets inside slot group

    if (active?.data?.current?.type === 'customerSlotSorting') {
      const owner = findTargetBySlotId(active.id);
      if (owner) {
        const slots = owner.documentSlots;
        const oldIndex = slots.findIndex((s) => s.id === active.id);
        const newIndex = slots.findIndex((s) => s.id === over.id);

        if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
          const newSlots = arrayMove(slots, oldIndex, newIndex);
          setCustomerDocumentList((prev) =>
            prev.map((t) => (t.id === owner.id ? { ...t, documentSlots: newSlots } : t))
          );
          const newOrderList = newSlots.map((item, index) => {
            item.sortOrder = 100 + index * 100;
            return item;
          });
          updateSortOrderOfDocumentSlots(active?.data?.current?.categoryId, newOrderList);
        }
      }
    }

    setActiveDragItem(null);
    setActiveDragItemData(null);
    setDragType(null);
    setOverId(null);
  };

  return (
    <DndContext
      // collisionDetection={closestCorners}
      // strategy={closestCenter}
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragOver={handleDragOver}>
      <Group>
        <Panel defaultSize="15%" className="border_right">
          <Stack direction={'column'} height={'100%'}>
            <Box p={3}>
              <Box>
                <Typography as="p" variant="label3" mb="8px">
                  Katalog
                </Typography>
              </Box>
              <Box>
                <FormControl fullWidth>
                  <TextField
                    size="small"
                    placeholder="Suchen"
                    sx={{
                      height: '30px',
                      '& .MuiInputBase-root': {
                        height: '30px',
                        fontSize: '13px'
                      }
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width={16}
                            height={16}
                            viewBox="0 0 24 24">
                            <path
                              fill="currentColor"
                              d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5A6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5S14 7.01 14 9.5S11.99 14 9.5 14"></path>
                          </svg>
                        </InputAdornment>
                      )
                    }}
                  />
                </FormControl>
              </Box>
            </Box>
            <Box
              borderTop={'1px solid #e0e0e0'}
              sx={{
                overflowY: 'auto',
                flex: '1 1 0%'
              }}>
              <Katalogs />
            </Box>
          </Stack>
        </Panel>
        <Separator />
        <Panel defaultSize="15%" className="border_right">
          <Stack direction={'column'} height={'100%'}>
            <Box p={3}>
              <Box>
                <Typography as="p" variant="label3">
                  Benötigte Unterlagen
                </Typography>
              </Box>
              <Box></Box>
            </Box>
            <Box
              borderTop={'1px solid #e0e0e0'}
              sx={{
                overflowY: 'auto',
                flex: '1 1 0%',
                padding: '8px 12px'
              }}>
              <BankDocument />
            </Box>
          </Stack>
        </Panel>
        <Separator />
        <Panel defaultSize="30%" className="border_right">
          <Stack direction={'column'} sx={{ height: '100%' }}>
            <Box p={3}>
              <Box>
                <Typography as="p" variant="label3">
                  Unterlagenliste
                </Typography>
              </Box>
              <Box></Box>
            </Box>
            <Box
              borderTop={'1px solid #e0e0e0'}
              sx={{
                overflowY: 'auto',
                flex: '1 1 0%',
                padding: '8px 12px',
                background: 'rgb(250, 250, 250)',
                height: '100%'
              }}>
              <DocumentList
                activeCustomerSlotItem={activeCustomerSlotItem}
                setActiveCustomerSlotItem={setActiveCustomerSlotItem}
                activeDragItem={activeDragItemData}
                setCustomerDocumentList={setCustomerDocumentList}
                customerDocumentList={customerDocumentList}
                overId={overId}
              />
            </Box>
          </Stack>
        </Panel>
        <Separator />
        <Panel defaultSize="45%">
          <Stack direction={'column'} sx={{ height: '100%' }}>
            <Box p={3}>
              <Box>
                <Typography as="p" variant="label3">
                  Dokumenteneditor
                </Typography>
              </Box>
              <Box></Box>
            </Box>
            <Box
              borderTop={'1px solid #e0e0e0'}
              sx={{
                overflowY: 'auto',
                flex: '1 1 0%',
                padding: '8px 12px'
              }}>
              <DocumentPreview
                documents={documentById}
                activeDocument={activeDocument}
                setActiveDocument={setActiveDocument}
                activeCustomerSlotItem={activeCustomerSlotItem}
                setCustomerDocumentList={setCustomerDocumentList}
              />
            </Box>
          </Stack>
        </Panel>
      </Group>
      {createPortal(
        <DragOverlay dropAnimation={null}>
          {activeDragItemData && activeDragItemData.type === 'slotGroup:presents' ? (
            <Stack
              direction={'row'}
              alignItems={'center'}
              sx={{ border: '2px dotted #e0e0e0', borderRadius: '4px', padding: '5px 10px' }}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={16}
                height={16}
                viewBox="0 0 20 20"
                className="icon">
                <path
                  fill="currentColor"
                  d="M6 2a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7.414a1.5 1.5 0 0 0-.44-1.06l-3.914-3.915A1.5 1.5 0 0 0 10.586 2zM5 4a1 1 0 0 1 1-1h4v3.5A1.5 1.5 0 0 0 11.5 8H15v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1zm9.793 3H11.5a.5.5 0 0 1-.5-.5V3.207z"></path>
              </svg>
              <Typography variant="label5">
                {activeDragItemData?.data?.name || 'NO-NAME'}
              </Typography>
            </Stack>
          ) : null}

          {activeDragItemData && activeDragItemData.type === 'customerSlotSorting' ? (
            <>
              <CustomerDoc name={activeDragItemData?.name} />
            </>
          ) : null}
          {activeDragItemData && activeDragItemData.type === 'documentPreviewSortingGrid' ? (
            <>
              <div style={{ width: '40px', height: '40px' }}>
                <img
                  alt="sort_image"
                  src={activeDragItemData?.data?.doc?.mediaId?.url}
                  style={{ objectFit: 'contain' }}
                />
              </div>
            </>
          ) : null}
          {activeDragItemData &&
          activeDragItemData.type === 'slotGroup:presents:uploadedDocument' ? (
            <div
              style={{
                padding: '5px',
                borderRadius: '6px',
                border: '1px solid #ccc',
                background: '#f7f7f7'
              }}>
              <p style={{ fontSize: '12px' }}>{activeDragItemData?.docName}</p>
            </div>
          ) : null}
        </DragOverlay>,
        document.body
      )}
    </DndContext>
  );
}

export default OutletBody;
