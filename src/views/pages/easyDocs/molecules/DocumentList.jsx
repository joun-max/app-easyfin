'use client';
import React, { useEffect, useState } from 'react';

import {
  Box,
  Card,
  Stack,
  Button,
  IconButton,
  Skeleton,
  Divider,
  Typography,
  Collapse
} from '@mui/material';

import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import UploadIcon from '@mui/icons-material/Upload';
import DescriptionIcon from '@mui/icons-material/Description';

import { deleteSlotDocument, getCustomerDucumentList, getDocumentById } from '@/services/api';
import { toast } from 'react-toastify';
import styles from '@/styles/pages/main.module.css';
import { useParams, useSearchParams } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { usePrevious } from '@/hooks/usePrevious';
import {
  setPageDocuments,
  setDocumentListLoading,
  setFetchLoading,
  decrementTotalDocCount,
  setDocumentList,
  setEasyDocsError,
  setEasyDocLoading
} from '@/redux/slices/documentSlice';
import DocumentRow from './DocumentRow';
import DropableGroup from './DropableGroup';
// import {
//   setFetchLoading,
//   setUploadedDocument,
//   setFileUploaded,
//   setPageDocuments,
//   setDocumentListLoading,
//   setArchievDocuments
// } from '@/redux/slices/documentSlice';

export default function DocumentList({
  activeCustomerSlotItem,
  setActiveCustomerSlotItem,
  activeDragItem,
  overId,
  setCustomerDocumentList,
  customerDocumentList,
  activeOffer
}) {
  const [loading, setLoading] = useState(false);
  const route = useParams();
  const id = route?.id;
  const [docGroupOpen, setDocGroupOpen] = useState({
    antragsteller: false,
    immobile: false,
    vorhaben: false
  });
  //   const [customerDocumentList, setCustomerDocumentList] = React.useState([]);
  const fetchLoading = useSelector((state) => state.document.loading.fetch);
  const fileUploaded = useSelector((state) => state.document.fileUploaded);
  const dispatch = useDispatch();
  const previousLoading = usePrevious(fetchLoading);
  const documentListLoading = useSelector((state) => state.document.documentListLoading);
  const params = useParams();
  const searchParams = useSearchParams();

  const groupAccrodianHandle = (type) => {
    setDocGroupOpen((prev) => ({ ...prev, [type]: !prev[type] }));
  };

  const fetchDocumentGroups = async (isNeedLoading = true) => {
    try {
      dispatch(setDocumentListLoading(true));

      let data = {
        integrationId: searchParams.get('integrationId'),
        caseId: searchParams.get('caseId'),
        offerListId: searchParams.get('offerListId'),
        offerNumber: searchParams.get('offerNumber'),
        offerId: activeOffer ? activeOffer : searchParams.get('offerId')
      };

      let response = await getCustomerDucumentList(params?.id, data);

      if (response && response?.data?.success) {
        if (activeCustomerSlotItem) {
          if (!previousLoading) {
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
        dispatch(setDocumentList(response?.data?.data?.documentList || []));
      } else {
        if (response && response.error) {
          if (response.error?.message === 'INVALID_ID') {
            dispatch(setEasyDocsError({ message: 'INVALID_ID' }));
          }
          if (response.error?.message === 'NOT_FOUND') {
            dispatch(setEasyDocsError({ message: 'NOT_FOUND' }));
          }
          if (response.error?.message === 'PERMISSION_DENIED') {
            dispatch(setEasyDocsError({ message: 'PERMISSION_DENIED' }));
          }
        }
        if (response?.error?.message !== 'ALREADY_PROCESSING') {
          toast.error(response?.data?.error?.message || 'Failed to fetch catalog');
        }
      }
    } catch (error) {
      console.log('CATCH ERROR', error);
      toast.error(error?.message || error);
    } finally {
      dispatch(setDocumentListLoading(false));
      dispatch(setEasyDocLoading(false));
      dispatch(setFetchLoading(false));
    }
  };

  const fetchDocument = async (data) => {
    try {
      let response = await getDocumentById(data?.id, id);

      if (response && response?.data?.success) {
        dispatch(setPageDocuments(response?.data?.data?.documentByIds));

        // setDocumentById(response?.data?.data?.documentByIds);
      } else {
        toast.error(response?.data?.error?.message || 'Failed to fetch catalog');
      }
    } catch (error) {
      toast.error(error?.message || error);
    }
  };

  React.useEffect(() => {
    if (!previousLoading || activeOffer) {
      fetchDocumentGroups();
    }
  }, [params, activeOffer, fetchLoading]);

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
    // toggleTrash(true);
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
        setCustomerDocumentList((prevList) => {
          const updatedDocumentList = prevList.map((category) => ({
            ...category,
            documentSlots: category.documentSlots.filter((preset) => preset.id !== presetId)
          }));

          dispatch(setDocumentList(updatedDocumentList));

          return updatedDocumentList;
        });
        dispatch(decrementTotalDocCount(1));
        setActiveCustomerSlotItem(null);
      } else {
        toast.error(res?.data?.error?.message || 'Failed to delete document slot');
      }
    } catch (error) {
      toast.error(error?.message || error);
    }
  };

  const grouped = (customerDocumentList || []).reduce((acc, item) => {
    acc[item.type] = acc[item.type] || [];
    acc[item.type].push(item);
    return acc;
  }, {});

  const categoryIcon = (type) => {
    switch (type) {
      case 'immobile':
        return (
          <svg
            width={12}
            height={12}
            viewBox="0 0 24 24"
            fill="none"
            stroke="#1565C0"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round">
            <rect x={2} y={7} width={20} height={14} rx={1} />
            <path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16" />
          </svg>
        );
      case 'antragsteller':
        return (
          <svg
            width={12}
            height={12}
            viewBox="0 0 24 24"
            fill="none"
            stroke="#006B6E"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
            <circle cx={12} cy={7} r={4} />
          </svg>
        );
      case 'vorhaben':
        return (
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#2E7D32"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <circle cx="12" cy="12" r="6"></circle>
            <circle cx="12" cy="12" r="2"></circle>
          </svg>
        );

      default:
        break;
    }
  };

  const groupName = (type) => {
    switch (type) {
      case 'immobile':
        return 'Immobilien / Bestandsobjekt';
      case 'antragsteller':
        return 'Antragsteller';
      case 'vorhaben':
        return 'Vorhaben';
      default:
        return 'Unknown';
        break;
    }
  };

  if (documentListLoading) {
    return (
      <Box className={styles.loadingContainer}>
        <Stack gap={'sm'} style={{ marginBottom: '1.5rem' }}>
          <Skeleton height={10} width={'40%'} />
          <Stack gap={'sm'} align={'center'} justify={'space-between'}>
            <Skeleton height={10} width={'70%'} />
            <Skeleton height={10} width={'10%'} />
          </Stack>
          <Skeleton height={50} width={'100%'} />
          <Skeleton height={50} width={'100%'} />
        </Stack>
        <Stack gap={'sm'} style={{ marginBottom: '1.5rem' }}>
          <Skeleton height={10} width={'40%'} />
          <Stack gap={'sm'} align={'center'} justify={'space-between'}>
            <Skeleton height={10} width={'70%'} />
            <Skeleton height={10} width={'10%'} />
          </Stack>
          <Skeleton height={50} width={'100%'} />
          <Skeleton height={50} width={'100%'} />
        </Stack>
        <Stack gap={'sm'} style={{ marginBottom: '1.5rem' }}>
          <Skeleton height={10} width={'40%'} />
          <Stack gap={'sm'} align={'center'} justify={'space-between'}>
            <Skeleton height={10} width={'70%'} />
            <Skeleton height={10} width={'10%'} />
          </Stack>
          <Skeleton height={50} width={'100%'} />
          <Skeleton height={50} width={'100%'} />
        </Stack>
        <Stack gap={'sm'} style={{ marginBottom: '1.5rem' }}>
          <Skeleton height={10} width={'40%'} />
          <Stack gap={'sm'} align={'center'} justify={'space-between'}>
            <Skeleton height={10} width={'70%'} />
            <Skeleton height={10} width={'10%'} />
          </Stack>
          <Skeleton height={50} width={'100%'} />
          <Skeleton height={50} width={'100%'} />
        </Stack>
      </Box>
    );
  }

  return (
    <>
      {Object.entries(grouped).map(([groupKey, items], i) => {
        const total = items.reduce((sum, item) => sum + (item.documentSlots?.length || 0), 0);

        const approved = items.reduce(
          (sum, item) =>
            sum + (item.documentSlots?.filter((d) => d.status === 'APPROVED').length || 0),
          0
        );

        return (
          <Box key={`${groupKey}_${i}`} className="document_group">
            <Box
              className="group_header"
              onClick={() => {
                groupAccrodianHandle(groupKey);
              }}>
              <Box>{categoryIcon(groupKey)}</Box>
              <Box>
                <Typography as="p" variant="label3">
                  {groupName(groupKey)}
                </Typography>
              </Box>
              <Box ml="auto">
                <Typography as="p" variant="subtitle1">
                  {approved}/{total}
                </Typography>
              </Box>
              <Box>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={10}
                  height={10}
                  viewBox="0 0 24 24"
                  style={docGroupOpen[groupKey] ? { transform: 'rotate(90deg)' } : {}}>
                  <path
                    fill="currentColor"
                    d="M4.8 21.57L7.222 24L19.2 12L7.222 0L4.8 2.43L14.347 12z"></path>
                </svg>
              </Box>
            </Box>

            <Collapse in={docGroupOpen[groupKey]} unmountOnExit>
              {items && Array.isArray(items) && items.length === 0 && (
                <Box className="empty_document_slot">
                  <Typography as="p" variant="label2">
                    Kein Dokument gefunden
                  </Typography>
                </Box>
              )}
              {items && Array.isArray(items) && items.length > 0 && (
                // <DocumentRow
                //   groupItem={items}
                //   clickHandler={clickHandler}
                //   active={activeCustomerSlotItem}
                //   activeDragItem={activeDragItem}
                //   removeSlotItem={removeSlotItem}
                //   type={groupKey}
                //   overId={overId}
                //   customerDocumentList={customerDocumentList}
                //   setCustomerDocumentList={setCustomerDocumentList}
                // />
                <>
                  {items &&
                    Array.isArray(items) &&
                    items.length > 0 &&
                    items.map((item, i) => {
                      return (
                        <DropableGroup
                          key={item?.id}
                          slt={item}
                          itemName={item?.name}
                          roleTyp={item?.role?.typ}
                          clickHandler={clickHandler}
                          active={activeCustomerSlotItem}
                          activeDragItem={activeDragItem}
                          removeSlotItem={removeSlotItem}
                          type={groupKey}
                          overId={overId}
                          customerDocumentList={customerDocumentList}
                          setCustomerDocumentList={setCustomerDocumentList}
                        />
                      );
                    })}
                </>
              )}
            </Collapse>
          </Box>
        );
      })}
    </>
  );
}
