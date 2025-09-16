import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import styles from '@/styles/pages/main.module.css';
import { Box, Button, Flex, LoadingOverlay, Text } from '@mantine/core';
import {
  createDocumentSlot,
  createEp2DocumentSlot,
  downloadDocumentSlotApi,
  downloadPageApi,
  fetchBankDocumentsList,
  getCustomerDucumentList,
  getSlotCatogories,
  removeArchives,
  saveDropedDocument,
  setCustomerSlotGroup,
  setSortingOfDocPages,
  setSortingOfDocSlots
} from '@/services/api';
import Catalog from './Catalog';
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
import { arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import UploadedDoc from './UploadedDoc';
import CustomerDocumetList from './CustomerDocumetList';
import Slot from '@/views/components/atom/Slot';
import UploadedFile from '@/views/components/atom/UploadedFile';
import DocumentPreview from './DocumentPreview';
import Actions from './Actions';
import { toast, ToastContainer } from 'react-toastify';
import { useParams, useSearchParams } from 'next/navigation';

import { useDispatch, useSelector } from 'react-redux';
import {
  setFetchLoading,
  setUploadedDocument,
  setFileUploaded,
  setPageDocuments,
  setDocumentListLoading,
  setArchievDocuments
} from '@/redux/slices/documentSlice';
import { CircularProgress } from '@mui/material';
import Presents from '@/views/components/atom/Presents';
import { usePrevious } from '@/hooks/usePrevious';
import { useClickOutside } from '@mantine/hooks';
import { categories } from '@/data/catalog';
import Archive from './Archive';

const Ep2ManageDocument = () => {
  const params = useParams();
  const searchParams = useSearchParams();
  const [loading, setLoading] = React.useState(false);
  const [bankDocuments, setBankDocuments] = React.useState(null);
  const [downloadLoading, setDownloadLoading] = React.useState(false);
  const [actionLoading, setActionLoading] = React.useState(false);
  const [slotCategories, setSlotCategories] = React.useState(categories);
  const [customerDocumentList, setCustomerDocumentList] = React.useState([]);
  const [documentById, setDocumentById] = useState([]);
  const [currentSlot, setCurrentSlot] = React.useState(categories[0]);
  const [overId, setOverId] = useState(null);
  const [overcategoryId, setOverCategoryId] = useState(null);
  const [isArchiveActive, setIsArchiveActive] = useState(false);
  const [sectionsState, setSectionState] = React.useState({
    catalog: 'open',
    documentList: 'open',
    documentEdit: 'open',
    actions: 'open',
    trash: 'closed'
  });
  const [activeDragItem, setActiveDragItem] = React.useState(null);
  const [activeDragItemData, setActiveDragItemData] = React.useState(null);

  // Selected document slot or preset from customer document list
  const [activeCustomerSlotItem, setActiveCustomerSlotItem] = React.useState(null);

  // Selected document single page from document preview
  const [activeDocument, setActiveDocument] = React.useState(null);
  const [reload, setReload] = React.useState(false);
  const dispatch = useDispatch();
  const documents = useSelector((state) => state.document.uploadedDocument);
  const pageDocument = useSelector((state) => state.document.pageDocuments);
  const fetchLoading = useSelector((state) => state.document.loading.fetch);
  const uploadLoading = useSelector((state) => state.document.loading.upload);
  const archiveDocuments = useSelector((state) => state.document.archiveDocuments);
  const modalRef = React.useRef(null);
  const moveSinglePageBtnRef = React.useRef(null);
  const outClickRef = React.useRef(null);
  useClickOutside(
    () => {
      clickAwayHandler();
    },
    ['mousedown', 'touchstart'],
    [moveSinglePageBtnRef.current, outClickRef.current, modalRef.current]
  );
  const customerDocumentListRef = React.useRef([]);
  useEffect(() => {
    customerDocumentListRef.current = customerDocumentList;
  }, [customerDocumentList]);

  // Utility: Find target by nested slot id
  const findTargetBySlotId = (slotId) => {
    // return customerDocumentList.find((t) => console.log(t));

    return customerDocumentList.find((t) => t.documentSlots.find((s) => s.id === slotId));
  };

  const clickAwayHandler = React.useCallback(() => {
    // close stuff here
    setActiveDocument(null);
  }, []);

  const prevLoading = usePrevious(fetchLoading);
  const toggleSection = (section) => {
    setSectionState((prevState) => ({
      ...prevState,
      [section]: prevState[section] === 'open' ? 'closed' : 'open'
    }));
  };

  const toggleTrash = (e = false) => {
    if (e === true) {
      setIsArchiveActive(false);
      setSectionState((prev) => ({
        ...prev,
        documentEdit: 'open',
        action: 'open',
        trash: 'closed'
      }));
    } else {
      setIsArchiveActive((prev) => !prev);
      setSectionState((prev) => ({
        ...prev,
        documentEdit: prev['trash'],
        action: prev['trash'],
        trash: prev['trash'] === 'closed' ? 'open' : 'closed'
      }));
    }
  };

  const emptyArchive = async (e) => {
    e.stopPropagation();
    try {
      dispatch(setUploadedDocument(true));
      let res = await removeArchives(params?.id);
      if (res && res?.data?.success) {
        dispatch(setArchievDocuments([]));
      } else {
        toast.error('Failed to empty trash');
      }
    } catch (error) {
      console.log(error);
    }
  };

  const fetchCatalog = async () => {
    try {
      let res = await getSlotCatogories(params?.id); // TODO: dynamic companyid from user logging details

      if (res && res?.data?.success && !res?.data?.error) {
        setSlotCategories(res?.data?.data?.slotCategories || []);
        let copy = res?.data?.data?.slotCategories;
        // Remove `presets` key from each item
        // const slotCategoriesOnly = copy.map(({ presets, ...rest }) => rest);
        // setCustomerDocumentList(slotCategoriesOnly);
        setCurrentSlot(res?.data?.data?.slotCategories[0]);
      } else {
        toast.error(res?.data?.error?.message || 'Failed to fetch catalog');
      }
    } catch (error) {
      toast.error(error?.message || 'An error occurred while fetching catalog');
    } finally {
      setLoading(false);
    }
  };

  // Sorting api call for customer slot group
  const updateCustmerSlotGroup = async (slotGroupList) => {
    try {
      setActionLoading(true);
      let res = await setCustomerSlotGroup(params?.id, slotGroupList);
      if (res && res.data?.success) {
        // toast.success('Updated slot group');
        return true;
      } else {
        toast.error(res?.data?.error?.message || 'Failed to update slot group');
      }
    } catch (error) {
      toast.error(error?.message || 'An error occurred while updating slot group');
    } finally {
      setActionLoading(false);
    }

    return false;
  };

  // Sorting api call for document pages;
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

  const dropDocumentToSlot = async (data) => {
    try {
      setActionLoading(true);
      let res = await saveDropedDocument(params?.id, data);
      if (res && res.data?.success) {
        toast.success('Document Moved successfully');

        fetchDocumentGroups(false);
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
  const getBankDocumentsList = async () => {
    try {
      setActionLoading(true);
      let data = {
        integrationId: searchParams.get('integrationId'),
        caseId: searchParams.get('caseId'),
        offerListId: searchParams.get('offerListId'),
        offerNumber: searchParams.get('offerNumber'),
        offerId: searchParams.get('offerId')
      };
      let res = await fetchBankDocumentsList(params?.id, data);
      if (res && res.data?.success) {
        setBankDocuments(res?.data?.data?.bankDocumentList);
        // toast.success('Bank Documents successfully fetched');

        return true;
      } else {
        toast.error(res?.data?.error?.message || 'Failed to get bank document list');
      }
    } catch (error) {
      console.log(error);
      toast.error(error?.message || 'An error occurred while updating document slot ');
    } finally {
      setActionLoading(false);
    }

    return false;
  };

  const fetchDocumentGroups = async (isNeedLoading = true) => {
    try {
      if (isNeedLoading) {
        dispatch(setDocumentListLoading(true));
      }
      let data = {
        integrationId: searchParams.get('integrationId'),
        caseId: searchParams.get('caseId'),
        offerListId: searchParams.get('offerListId'),
        offerNumber: searchParams.get('offerNumber'),
        offerId: searchParams.get('offerId')
      };

      let response = await getCustomerDucumentList(params?.id, data);

      if (response && response?.data?.success) {
        if (activeCustomerSlotItem) {
          if (!prevLoading) {
            let dat = {
              id: activeCustomerSlotItem?.id,
              categoryId: activeCustomerSlotItem?.categoryId
            };

            let activeFreshdata = response?.data?.data.documentList
              .find((catId) => catId?.id === dat?.categoryId)
              ?.documentSlots.find((sid) => sid?.id === dat?.id);

            setActiveCustomerSlotItem({
              categoryId: activeFreshdata?.preset?.categoryId,
              documentSlot: activeFreshdata,
              id: activeFreshdata?.id
            });

            // setReload((prev) => !prev);
          }
        }

        setCustomerDocumentList(response?.data?.data?.documentList || []);
      } else {
        if (response?.error?.message !== 'ALREADY_PROCESSING') {
          toast.error(response?.data?.error?.message || 'Failed to fetch catalog');
        }
      }
    } catch (error) {
      toast.error(error?.message || error);
    } finally {
      dispatch(setDocumentListLoading(false));
      dispatch(setFetchLoading(false));
    }
  };

  // useEffect(() => {
  //   dispatch(setFileUploaded());
  // }, [reload]);

  React.useEffect(() => {
    getBankDocumentsList();
  }, [params, fetchLoading]);
  React.useEffect(() => {
    if (!prevLoading) {
      setTimeout(() => {
        fetchDocumentGroups();
      }, 1000);
    }
  }, [params, fetchLoading]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 10
      }
    })
  );

  const [dragType, setDragType] = useState(null);

  const handleDragStart = (event) => {
    const { active } = event;
    setActiveDragItemData(active.data.current);
    setActiveDragItem(active.id); // e.g., catalog:categoryId:presetId
    setDragType(active.data.current?.data?.type);
  };

  const handleDragOver = (event) => {
    const { active, over } = event;

    if (!over) return;
    let categoryId = active?.data?.current?.categoryId;
    let overCategoryId = over?.data?.current?.type || over?.data?.current?.slotCategory?.categoryId;
    setOverCategoryId(overCategoryId);

    if (categoryId === overCategoryId) {
      if (active?.data?.current?.type !== 'customerSlotSorting') setOverId(over.id);
    }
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
      // const catId = active?.data?.current?.categoryId;
      // const currentList = customerDocumentListRef.current;
      // console.log(currentList);
      // const slotIndex = currentList.findIndex((item) => item?.id === catId);
      // if (slotIndex === -1) return;

      // const sortArray = currentList[slotIndex]?.documentSlots ?? [];

      // if (Array.isArray(sortArray)) {
      //   const oldIndex = sortArray.findIndex((item) => item.id === active.id);
      //   const newIndex = sortArray.findIndex((item) => item.id === over.id);

      //   if (oldIndex === -1 || newIndex === -1) return;

      //   const newSortedArray = arrayMove(sortArray, oldIndex, newIndex);

      //   const updatedList = [...currentList];
      //   updatedList[slotIndex] = {
      //     ...updatedList[slotIndex],
      //     documentSlots: newSortedArray //  update the actual rendered field
      //   };
      //   setCustomerDocumentList(updatedList);
      //   const newOrderList = newSortedArray.map((item, index) => {
      //     item.sortOrder = 100 + index * 100;
      //     return item;
      //   });

      //   updateSortOrderOfDocumentSlots(catId, newOrderList);
      // }
    }

    setActiveDragItem(null);
    setActiveDragItemData(null);
    setDragType(null);
    setOverId(null);
  };

  function generateId() {
    /* Generate a random number between 0 and 10000 */
    return Math.floor(Math.random() * 10001);
  }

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
        res = await downloadDocumentSlotApi(params?.id, activeCustomerSlotItem?.id);

        if (res?.data) {
          if (res?.data?.data?.url) {
            window.open(res?.data?.data?.url, '_blank');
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

  return (
    <DndContext
      // collisionDetection={closestCorners}
      // strategy={closestCenter}
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragOver={handleDragOver}>
      <main className={styles.case_file_container}>
        <div
          className={`${styles.section_container} ${
            sectionsState.catalog === 'open' ? styles.state_open : styles.state_closed
          }`}
          style={{ border: '1px solid var(--mantine-color-grey-3)' }}>
          <div className={styles.head} onClick={() => toggleSection('catalog')}>
            <div
              className={`${styles.header_inner} ${
                sectionsState.catalog === 'open' ? styles.header_inner_open : styles.header_closed
              }`}>
              <Flex gap="xs" align="center">
                <div className={`${styles.title}`}>Katalog</div>
              </Flex>
              <Flex gap="xs" align="center">
                <svg
                  className={styles.handler_svg}
                  xmlns="http://www.w3.org/2000/svg"
                  width={18}
                  height={18}
                  viewBox="0 0 24 24">
                  <path
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1}
                    d="m9 18l6-6l-6-6"></path>
                </svg>
              </Flex>
            </div>
          </div>
          <div
            className={`${styles.body}  ${
              sectionsState.catalog === 'open' ? styles.body_open : styles.body_closed
            }`}>
            <Catalog
              slotCategories={slotCategories}
              currentSlot={currentSlot}
              setCurrentSlot={setCurrentSlot}
              loading={loading}
              setLoading={setLoading}
              activeDragItem={activeDragItem}
              activeDragItemData={activeDragItemData}
              overCategoryId={overcategoryId}
              bankDocuments={bankDocuments}
            />
          </div>
        </div>
        <div
          className={`${styles.section_container} ${
            sectionsState.documentList === 'open' ? styles.state_open : styles.state_closed
          }`}
          style={{ borderBottom: '1px solid var(--mantine-color-grey-3)' }}>
          <div className={styles.head} onClick={() => toggleSection('documentList')}>
            <div
              className={`${styles.header_inner} ${
                sectionsState.documentList === 'open'
                  ? styles.header_inner_open
                  : styles.header_closed
              }`}>
              <Flex gap="xs" align="center">
                <div className={`${styles.title}`}>Unterlagenliste</div>
              </Flex>
              <Flex gap="xs" align="center">
                <svg
                  className={styles.handler_svg}
                  xmlns="http://www.w3.org/2000/svg"
                  width={18}
                  height={18}
                  viewBox="0 0 24 24">
                  <path
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1}
                    d="m9 18l6-6l-6-6"></path>
                </svg>
              </Flex>
            </div>
          </div>
          <div
            className={`${styles.body}  ${
              sectionsState.documentList === 'open' ? styles.body_open : styles.body_closed
            }`}>
            <div className={styles.uploaded_files}>
              <UploadedDoc />
            </div>
            <div className={styles.slot_group_list}>
              <CustomerDocumetList
                slotCategories={customerDocumentList}
                documentById={documentById}
                setDocumentById={setDocumentById}
                activeCustomerSlotItem={activeCustomerSlotItem}
                setActiveCustomerSlotItem={setActiveCustomerSlotItem}
                activeDragItem={activeDragItemData}
                setCustomerDocumentList={setCustomerDocumentList}
                overId={overId}
                toggleTrash={toggleTrash}
                sectionsState={sectionsState}
              />
            </div>
            <div className={`${styles.trash_can}`} onClick={() => toggleTrash(false)}>
              <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 32 32">
                <path fill="#f73535" d="M12 12h2v12h-2zm6 0h2v12h-2z"></path>
                <path
                  fill="#f73535"
                  d="M4 6v2h2v20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8h2V6zm4 22V8h16v20zm4-26h8v2h-8z"></path>
              </svg>
              <Text size="sm" fw={500}>
                Archiv
              </Text>
            </div>
          </div>
        </div>
        {Object.values(sectionsState).every((state) => state === 'closed') && (
          <div
            style={{
              flexGrow: 1,
              borderRight: '1px solid var(--mantine-color-grey-3)'
            }}></div>
        )}

        {!isArchiveActive && (
          <>
            <div
              ref={outClickRef}
              className={`${styles.section_container} ${
                sectionsState.documentEdit === 'open'
                  ? `${styles.state_open} ${styles.state_open_documenEditor}`
                  : styles.state_closed
              }`}
              style={{ borderBottom: '1px solid var(--mantine-color-grey-3)' }}>
              <div className={styles.head} onClick={() => toggleSection('documentEdit')}>
                <div
                  className={`${styles.header_inner} ${
                    sectionsState.documentEdit === 'open'
                      ? styles.header_inner_open
                      : styles.header_closed
                  }`}>
                  <Flex gap="xs" align="center">
                    <div className={`${styles.title}`}>Dokumenteneditor</div>
                  </Flex>

                  <Flex gap="xs" align="center" direction="row">
                    {uploadLoading && <CircularProgress size={17} />}
                    {!downloadLoading ? (
                      <Button
                        variant="transparent"
                        size="xs"
                        p={0}
                        onClick={downloadDocuments}
                        style={
                          sectionsState.documentEdit === 'open' &&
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

                    <svg
                      className={styles.handler_svg}
                      xmlns="http://www.w3.org/2000/svg"
                      width={18}
                      height={18}
                      viewBox="0 0 24 24">
                      <path
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1}
                        d="m9 18l6-6l-6-6"></path>
                    </svg>
                  </Flex>
                </div>
              </div>
              <div
                className={`${styles.body}  ${
                  sectionsState.documentEdit === 'open'
                    ? `${styles.body_open} `
                    : styles.body_closed
                }`}>
                <DocumentPreview
                  documents={documentById}
                  activeDocument={activeDocument}
                  setActiveDocument={setActiveDocument}
                  activeCustomerSlotItem={activeCustomerSlotItem}
                  setCustomerDocumentList={setCustomerDocumentList}
                />
              </div>
            </div>
            <div
              ref={moveSinglePageBtnRef}
              className={`${styles.section_container} ${
                sectionsState.actions === 'open'
                  ? `${styles.state_open} ${styles.style_large}`
                  : styles.state_closed
              }`}
              style={{ borderBottom: '1px solid var(--mantine-color-grey-3)' }}>
              <div className={styles.head} onClick={() => toggleSection('actions')}>
                <div
                  className={`${styles.header_inner} ${
                    sectionsState.actions === 'open'
                      ? styles.header_inner_open
                      : styles.header_closed
                  }`}>
                  <Flex gap="xs" align="center">
                    <div className={`${styles.title}`}>Aktionen</div>
                  </Flex>
                  <Flex gap="xs" align="center">
                    <svg
                      className={styles.handler_svg}
                      xmlns="http://www.w3.org/2000/svg"
                      width={18}
                      height={18}
                      viewBox="0 0 24 24">
                      <path
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1}
                        d="m9 18l6-6l-6-6"></path>
                    </svg>
                  </Flex>
                </div>
              </div>
              <div
                className={`${styles.body}  ${
                  sectionsState.actions === 'open' ? styles.body_open : styles.body_closed
                }`}>
                <Actions
                  activeDocumetSlot={activeCustomerSlotItem}
                  slotCategories={customerDocumentList}
                  activeDocument={activeDocument}
                  moveSinglePageBtnRef={modalRef}
                  documents={documentById}
                />
              </div>
            </div>
          </>
        )}

        {/* Trash section */}
        {isArchiveActive && (
          <div
            className={`${styles.section_container} ${
              sectionsState.trash === 'open'
                ? `${styles.state_open} ${styles.state_open_documenEditor}`
                : styles.state_closed
            }`}
            style={{ borderBottom: '1px solid var(--mantine-color-grey-3)' }}>
            <div className={styles.head} onClick={() => toggleSection('trash')}>
              <div
                className={`${styles.header_inner} ${
                  sectionsState.trash === 'open' ? styles.header_inner_open : styles.header_closed
                }`}>
                <Flex gap="xs" align="center">
                  <div className={`${styles.title}`}>Archiv</div>
                </Flex>

                <Flex gap="xs" align="center" direction="row">
                  {/* {uploadLoading && <CircularProgress size={17} />} */}

                  <Button
                    variant="outline"
                    color="red"
                    onClick={emptyArchive}
                    disabled={
                      archiveDocuments &&
                      Array.isArray(archiveDocuments) &&
                      archiveDocuments.length === 0
                    }>
                    Leeres Archiv {uploadLoading && <CircularProgress size={17} />}
                  </Button>

                  <svg
                    className={styles.handler_svg}
                    xmlns="http://www.w3.org/2000/svg"
                    width={18}
                    height={18}
                    viewBox="0 0 24 24">
                    <path
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1}
                      d="m9 18l6-6l-6-6"></path>
                  </svg>
                </Flex>
              </div>
            </div>
            <div
              className={`${styles.body}  ${
                sectionsState.trash === 'open' ? `${styles.body_open} ` : styles.body_closed
              }`}>
              <Archive
                activeDocument={activeDocument}
                setActiveDocument={setActiveDocument}
                activeCustomerSlotItem={activeCustomerSlotItem}
                setCustomerDocumentList={setCustomerDocumentList}
              />
            </div>
          </div>
        )}

        {/* <LoadingOverlay
          visible={actionLoading}
          zIndex={1000}
          overlayProps={{ radius: 'sm', blur: 2 }}
        /> */}
        <ToastContainer position="bottom-left" />
      </main>

      {createPortal(
        <DragOverlay dropAnimation={null}>
          {activeDragItemData && activeDragItemData.type === 'slotGroup:presents' ? (
            <Slot name={activeDragItemData?.data?.name} />
          ) : null}

          {activeDragItemData && activeDragItemData.type === 'customerSlotSorting' ? (
            <>
              <Presents name={activeDragItemData?.name} />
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
};

export default Ep2ManageDocument;
