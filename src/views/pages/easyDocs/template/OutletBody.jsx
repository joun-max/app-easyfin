import React, { useState } from 'react';
import { categories } from '@/data/catalog';
import { arrayMove } from '@dnd-kit/sortable';
import configs from '@/configs/config';
import {
  Box,
  Button,
  CircularProgress,
  Divider,
  FormControl,
  InputAdornment,
  Stack,
  TextField,
  Tooltip,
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
import {
  createEp2DocumentSlot,
  downloadDocumentSlotApi,
  downloadPageApi,
  removeArchives,
  saveDropedDocument,
  sendEmail,
  setSortingOfDocPages,
  setSortingOfDocSlots
} from '@/services/api';
import { toast } from 'react-toastify';
import { setActionLoading } from '@/redux/slices/settingSlice';
import { useParams, useSearchParams } from 'next/navigation';
import DocumentPreview from './DocumentPreview';
import CustomerDoc from '../molecules/CustomerDoc';
import { useDispatch, useSelector } from 'react-redux';
import { navigatorCheck } from '@/utils/hepler';
import Link from 'next/link';
import { useRouter } from 'next/router';
import BankCountDocument from '../molecules/bankCountDocument';
import DocListCount from '../molecules/DocListCount';
import {
  incrementTotalDocCount,
  setArchievDocuments,
  setFetchLoading,
  setPageDocuments,
  setUploadedDocument
} from '@/redux/slices/documentSlice';
import CustomerArchive from './CustomerArchive';
import CustomerDocumentPreview from './CustomerDocumentPreview';
import AccordianComp from '@/views/components/AccordianComp';
import ErrorBoundary from '@/services/ErrorBoundary';
import UnCategoryDocs from './UnCategoryDocs';
import Archive from './Archive';
import AlertDialog from '@/views/components/AlertDialog';
import Translations from '@/layouts/components/Translations';

function OutletBody({
  bankDocLoading,
  offers,
  bankDocuments,
  activeOffer,
  activeOfferDetails,
  viewSwitch
}) {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const [activeDragItem, setActiveDragItem] = React.useState(null);
  const [activeDragItemData, setActiveDragItemData] = React.useState(null);
  const [customerDocumentList, setCustomerDocumentList] = React.useState([]);
  const [expanded, setExpanded] = React.useState('Haushaltsrechnung');
  const handleChange = (panel) => (event, newExpanded) => {
    setExpanded(newExpanded ? panel : false);
  };
  const [deleteAlert, setDeleteAlert] = useState(false);
  const documents = useSelector((state) => state.document.uploadedDocument);
  const [documentById, setDocumentById] = React.useState([]);
  const [search, setSearch] = React.useState('');
  const [filteredCategories, setFilteredCategories] = React.useState(categories);
  const [downloadLoading, setDownloadLoading] = React.useState(false);
  const pageDocument = useSelector((state) => state.document.pageDocuments);
  const dispatch = useDispatch();
  const archiveDocuments = useSelector((state) => state.document.archiveDocuments);
  const [emptyLoading, setEmptyLoading] = useState(false);
  const [isArchiveActive, setIsArchiveActive] = useState(false);
  const [bankDocCount, setBankDockCount] = useState({
    total: 0,
    confirmed: 0
  });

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

  const emptyArchive = async (e) => {
    e.stopPropagation();
    try {
      setEmptyLoading(true);
      dispatch(setUploadedDocument(true));
      let res = await removeArchives(params?.id);
      if (res && res?.data?.success) {
        dispatch(setArchievDocuments([]));
      } else {
        toast.error('Failed to empty trash');
      }
    } catch (error) {
      console.log(error);
    } finally {
      setEmptyLoading(false);
      setDeleteAlert(false);
    }
  };

  const downloadDocuments = async (e) => {
    e.stopPropagation();
    setDownloadLoading(true);
    try {
      let res;

      if (activeDocument) {
        res = await downloadPageApi(activeDocument?.id);
        if (res?.data) {
          const blob = new Blob([res.data], { type: 'application/pdf' });
          const url = window.URL.createObjectURL(blob);

          const link = document.createElement('a');
          link.href = url;
          link.download = res.fileName || 'download.pdf';
          document.body.appendChild(link);
          link.click();
          link.remove();

          window.URL.revokeObjectURL(url);
        }
      } else if (activeCustomerSlotItem) {
        res = await downloadDocumentSlotApi(
          params?.id,
          activeCustomerSlotItem?.id,
          activeCustomerSlotItem?.documentSlot?.fileName
        );

        if (res?.data) {
          if (res?.data?.data?.url) {
            navigatorCheck(res?.data?.data?.url);
          } else {
            toast.error('Download url missing');
          }
        }
      } else {
        toast.error('Nothing to download');
        return;
      }

      if (!res?.data) {
        toast.error(res?.error?.message || 'Failed to fetch document');
      }
    } catch (error) {
      toast.error(error?.message || 'An error occurred');
    } finally {
      setDownloadLoading(false);
    }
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
        dispatch(incrementTotalDocCount(1));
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

  const dropDocumentToSlot = async (data) => {
    try {
      setActionLoading(true);
      let res = await saveDropedDocument(params?.id, data);
      if (res && res.data?.success) {
        toast.success('Document Moved successfully');

        dispatch(setFetchLoading(true));
        return true;
      } else {
        toast.error(res?.data?.error?.message || 'Failed to update document slot');
      }
    } catch (error) {
      toast.error(error?.message || 'An error occurred while updating document slot ');
    } finally {
      setActionLoading(false);
    }

    return false;
  };

  const updateSortOrderOfPages = async (pagesList) => {
    try {
      setActionLoading(true);
      let res = await setSortingOfDocPages(params?.id, {
        documentSlotId: activeCustomerSlotItem?.documentSlot?.id,
        list: pagesList
      });
      if (res && res.data?.success) {
        // toast.success('Updated sorting of pages');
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
      owner = customerDocumentList.find((t) => t?._id?.toString() === overId?.toString());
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

  React.useEffect(() => {
    if (!search || search.length < 3) {
      setFilteredCategories(categories);
      return;
    }

    const lower = search.toLowerCase();

    const filtered = categories
      .map((cat) => {
        const matchedPresets = cat.presets.filter((item) =>
          item.name.toLowerCase().includes(lower)
        );

        if (matchedPresets.length > 0) {
          return {
            ...cat,
            presets: matchedPresets
          };
        }

        return null;
      })
      .filter(Boolean);

    setFilteredCategories(filtered);
  }, [search]);

  const sendLinkToCustomer = async () => {
    try {
      let res = await sendEmail(router?.query?.id);
      if (res && res?.data?.success && !res?.data?.error) {
        toast.success('Email sent');
      } else {
        toast.error(res?.data?.error?.message || error);
      }
    } catch (error) {
      toast.error(error);
    } finally {
    }
  };

  let customerUrl;

  customerUrl = `${configs.publicURL}/case-documents/${router?.query?.id}`;

  return (
    <DndContext
      // collisionDetection={closestCorners}
      // strategy={closestCenter}
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragOver={handleDragOver}>
      <Group>
        {viewSwitch === 'easyDocs' && (
          <>
            <Panel
              defaultSize="15%"
              className="border_right"
              style={{ background: 'rgb(255,255,255)' }}>
              <Stack direction={'column'} height={'92%'}>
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
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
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
                  <Katalogs categories={filteredCategories} />
                </Box>
              </Stack>
            </Panel>
            <Separator className="seperator" />
            {activeOffer && (
              <>
                <Panel
                  defaultSize="15%"
                  className="border_right"
                  style={{ background: 'rgb(255,255,255)' }}>
                  <Stack direction={'column'} height={'92%'}>
                    <Box p={3}>
                      <Box>
                        <Typography as="p" variant="label3">
                          Benötigte Unterlagen
                        </Typography>
                      </Box>
                      <Box>
                        <BankCountDocument />
                      </Box>
                    </Box>
                    <Box
                      borderTop={'1px solid #e0e0e0'}
                      sx={{
                        overflowY: 'auto',
                        flex: '1 1 0%',
                        padding: '8px 12px'
                      }}>
                      <BankDocument
                        bankDocuments={bankDocuments}
                        activeOffer={activeOffer}
                        bankDocCount={bankDocCount}
                        setBankDockCount={setBankDockCount}
                      />
                    </Box>
                  </Stack>
                </Panel>
                <Separator className="seperator" />
              </>
            )}

            <Panel
              defaultSize="30%"
              className="border_right"
              style={{ background: 'rgb(255,255,255)' }}>
              <Stack
                direction={'column'}
                sx={{ height: 'calc(86dvh - 50px)', position: 'relative' }}>
                <Box p={3}>
                  <Stack direction={'row'} alignItems={'center'} justifyContent={'space-between'}>
                    <Box>
                      <Typography as="p" variant="label3">
                        Unterlagenliste
                      </Typography>
                    </Box>
                    <Box>
                      <Stack direction="row" align="center" gap="16px">
                        <Box>
                          <Tooltip title="Notify customer" placement="top" arrow>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width={14}
                              height={14}
                              viewBox="0 0 1792 1792"
                              style={{ cursor: 'pointer' }}
                              onClick={sendLinkToCustomer}>
                              <path
                                fill="currentColor"
                                d="M1764 11q33 24 27 64l-256 1536q-5 29-32 45q-14 8-31 8q-11 0-24-5l-453-185l-242 295q-18 23-49 23q-13 0-22-4q-19-7-30.5-23.5T640 1728v-349l864-1059l-1069 925l-395-162q-37-14-40-55q-2-40 32-59L1696 9q15-9 32-9q20 0 36 11"
                                strokeWidth={45}
                                stroke="currentColor"></path>
                            </svg>
                          </Tooltip>
                        </Box>
                        {/* CUSTOMER LINK */}
                        <Tooltip title="Customer document upload link" placement="top" arrow>
                          <Link href={customerUrl ?? '#'} target="_blank" rel="noopener noreferrer">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width={14}
                              height={14}
                              viewBox="0 0 512 512">
                              <path
                                fill="currentColor"
                                d="M152.1 38.2c9.9 8.9 10.7 24 1.8 33.9l-72 80c-4.4 4.9-10.6 7.8-17.2 7.9s-12.9-2.4-17.6-7L7 113c-9.3-9.4-9.3-24.6 0-34s24.6-9.4 33.9 0L63 101.1l55.1-61.2c8.9-9.9 24-10.7 33.9-1.8zm0 160c9.9 8.9 10.7 24 1.8 33.9l-72 80c-4.4 4.9-10.6 7.8-17.2 7.9s-12.9-2.4-17.6-7L7 273c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0L63 261.2l55.1-61.2c8.9-9.9 24-10.7 33.9-1.8zM224 96c0-17.7 14.3-32 32-32h224c17.7 0 32 14.3 32 32s-14.3 32-32 32H256c-17.7 0-32-14.3-32-32m0 160c0-17.7 14.3-32 32-32h224c17.7 0 32 14.3 32 32s-14.3 32-32 32H256c-17.7 0-32-14.3-32-32m-64 160c0-17.7 14.3-32 32-32h288c17.7 0 32 14.3 32 32s-14.3 32-32 32H192c-17.7 0-32-14.3-32-32M48 368a48 48 0 1 1 0 96a48 48 0 1 1 0-96"
                                strokeWidth={13}
                                stroke="currentColor"></path>
                            </svg>
                          </Link>
                        </Tooltip>
                      </Stack>
                    </Box>
                  </Stack>
                  <Box>
                    <DocListCount customerDocumentList={customerDocumentList} />
                  </Box>
                  <Box
                    sx={{
                      marginTop: '8px',
                      borderTop: '1px solid rgb(245, 245, 245)',
                      paddingTop: '6px',
                      maxHeight: '180px',
                      overflowY: 'auto',
                      overflowX: 'hidden'
                    }}>
                    <ErrorBoundary>
                      <UnCategoryDocs />
                    </ErrorBoundary>
                  </Box>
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
                <Box className="archive_btn" onClick={() => setIsArchiveActive((prev) => !prev)}>
                  {isArchiveActive ? (
                    <>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="14px"
                        height="14px"
                        viewBox="0 0 1024 1024">
                        <path d="M0 0h1024v1024H0z" fill="none" />
                        <path
                          fill="currentColor"
                          d="M704 192h160v736H160V192h160v64h384zM288 512h448v-64H288zm0 256h448v-64H288zm96-576V96h256v96z"
                        />
                      </svg>

                      <Typography as="p">Dokumenteneditor</Typography>
                    </>
                  ) : (
                    <>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="14px"
                        height="14px"
                        viewBox="0 0 24 24">
                        <path d="M0 0h24v24H0z" fill="none" />
                        <path
                          fill="currentColor"
                          d="m12 18l4-4l-1.4-1.4l-1.6 1.6V10h-2v4.2l-1.6-1.6L8 14zm-7 3q-.825 0-1.412-.587T3 19V6.525q0-.35.113-.675t.337-.6L4.7 3.725q.275-.35.687-.538T6.25 3h11.5q.45 0 .863.188t.687.537l1.25 1.525q.225.275.338.6t.112.675V19q0 .825-.587 1.413T19 21zm.4-15h13.2l-.85-1H6.25z"
                        />
                      </svg>

                      <Typography as="p">Archiv</Typography>
                    </>
                  )}
                </Box>
              </Stack>
            </Panel>
          </>
        )}
        {viewSwitch === 'archive' && (
          <>
            <Panel
              defaultSize="55%"
              className="border_right"
              style={{ background: 'rgb(255,255,255)' }}>
              <CustomerArchive customerDocumentList={customerDocumentList} />
            </Panel>
          </>
        )}

        <Separator className="seperator" />
        {!isArchiveActive && (
          <Panel defaultSize="45%" style={{ background: 'rgb(255,255,255)' }}>
            <Stack direction={'column'} sx={{ height: '100%' }}>
              <Box p={3}>
                <Stack direction={'row'} alignItems={'center'} justifyContent={'space-between'}>
                  <Box>
                    <Typography as="p" variant="label3">
                      Dokumenteneditor
                    </Typography>
                  </Box>
                  {viewSwitch === 'easyDocs' && (
                    <Box>
                      <Stack gap="4" align="center" direction="row">
                        {!downloadLoading ? (
                          <Button
                            variant="text"
                            size="xs"
                            p={0}
                            onClick={downloadDocuments}
                            style={
                              (activeDocument || activeCustomerSlotItem) &&
                              pageDocument &&
                              pageDocument.length > 0
                                ? //   activeCustomerSlotItem?.documentSlot?.documentPages &&
                                  //   Array.isArray(activeCustomerSlotItem?.documentSlot?.documentPages) &&
                                  //   activeCustomerSlotItem?.documentSlot?.documentPages.length > 0
                                  { display: 'block' }
                                : { display: 'none' }
                            }>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width={22}
                              height={22}
                              viewBox="0 0 256 256"
                              style={{ color: 'var(--mantine-color-grey-4)' }}>
                              <path
                                fill="currentColor"
                                d="M74.34 85.66a8 8 0 0 1 11.32-11.32L120 108.69V24a8 8 0 0 1 16 0v84.69l34.34-34.35a8 8 0 0 1 11.32 11.32l-48 48a8 8 0 0 1-11.32 0ZM240 136v64a16 16 0 0 1-16 16H32a16 16 0 0 1-16-16v-64a16 16 0 0 1 16-16h52.4a4 4 0 0 1 2.83 1.17L111 145a24 24 0 0 0 34 0l23.8-23.8a4 4 0 0 1 2.8-1.2H224a16 16 0 0 1 16 16m-40 32a12 12 0 1 0-12 12a12 12 0 0 0 12-12"></path>
                            </svg>
                          </Button>
                        ) : (
                          <CircularProgress size={17} />
                        )}
                      </Stack>
                    </Box>
                  )}
                </Stack>
              </Box>
              <Box
                borderTop={'1px solid #e0e0e0'}
                sx={{
                  overflowY: 'auto',
                  flex: '1 1 0%',
                  padding: '8px 12px'
                }}>
                {activeCustomerSlotItem && viewSwitch === 'easyDocs' && (
                  <DocumentPreview
                    documents={documentById}
                    activeDocument={activeDocument}
                    setActiveDocument={setActiveDocument}
                    activeCustomerSlotItem={activeCustomerSlotItem}
                    setCustomerDocumentList={setCustomerDocumentList}
                  />
                )}
                {viewSwitch === 'archive' && <CustomerDocumentPreview />}
              </Box>
            </Stack>
          </Panel>
        )}
        {isArchiveActive && (
          <Panel defaultSize="45%" style={{ background: 'transparent' }}>
            <Stack direction={'column'} sx={{ height: '100%' }}>
              <Box p={3} sx={{ background: '#fff' }}>
                <Stack direction={'row'} alignItems={'center'} justifyContent={'space-between'}>
                  <Box>
                    <Typography as="p" variant="label3">
                      Archiv
                    </Typography>
                  </Box>
                  <Box ml="auto">
                    <Button
                      variant="outlined"
                      size="small"
                      color="error"
                      onClick={() => setDeleteAlert(true)}
                      disabled={
                        archiveDocuments &&
                        Array.isArray(archiveDocuments) &&
                        archiveDocuments.length === 0
                      }>
                      Leeres Archiv{' '}
                      {emptyLoading && <CircularProgress size={15} sx={{ marginLeft: '5px' }} />}
                    </Button>
                  </Box>
                </Stack>
              </Box>
              <Box
                borderTop={'1px solid #e0e0e0'}
                sx={{
                  overflow: 'hidden',
                  flex: '1 1 0%',
                  padding: '8px 12px'
                }}>
                <Archive
                  activeDocument={activeDocument}
                  setActiveDocument={setActiveDocument}
                  activeCustomerSlotItem={activeCustomerSlotItem}
                  setCustomerDocumentList={setCustomerDocumentList}
                />
              </Box>
            </Stack>
          </Panel>
        )}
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

          {/* {activeDragItemData && activeDragItemData.type === 'customerSlotSorting' ? (
            <>
              <CustomerDoc name={activeDragItemData?.name} />
            </>
          ) : null} */}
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
      <AlertDialog
        save={emptyArchive}
        open={deleteAlert}
        close={() => setDeleteAlert(false)}
        title={<Translations text="EASY_DOCS.EMTY_ARCHIVE_CONFIRM_TITLE" />}
        content={<Translations text="EASY_DOCS.EMTY_ARCHIVE_CONFIRM_CONTENT" />}
      />
    </DndContext>
  );
}

export default OutletBody;
