import React, { useCallback, useEffect, useRef, useState } from 'react';
import { categories } from '@/data/catalog';
import { arrayMove } from '@dnd-kit/sortable';
import configs from '@/configs/config';
import {
  Box,
  Button,
  CircularProgress,
  Divider,
  FormControl,
  IconButton,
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
import ChecklistePanel from '../molecules/ChecklistePanel';
import CheckHinweiseSpalte from '../molecules/CheckHinweiseSpalte';
import KiAuslesenButton from '../molecules/KiAuslesenButton';
import KiScanButton from '../molecules/KiScanButton';
import ClaudeOeffnenButton from '../molecules/ClaudeOeffnenButton';
import { createPortal } from 'react-dom';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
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
import BankCountDocument from '../molecules/BankCountDocument';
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
import BankDocHeader from '../molecules/BankDocHeader';
import EmailHistory from './EmailHistory';

function OutletBody({
  bankDocLoading,
  offers,
  bankDocuments,
  setBankDocuments,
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
  const customerDetails = useSelector((state) => state.document.customerDetails);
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
  const pdfRef = useRef(null);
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
  const [katalogOffen, setKatalogOffen] = useState(false);
   const [checkDaten, setCheckDaten] = useState(null);
   const [checkSpalteOffen, setCheckSpalteOffen] = useState(false);
     const [listeSpalteOffen, setListeSpalteOffen] = useState(true);
   useEffect(() => {
     try {
       setCheckSpalteOffen(localStorage.getItem('easydocs.checkHinweiseSpalte') === '1');
     } catch {
       // Anzeige-Komfort — ohne localStorage bleibt die Spalte einfach zu.
     }
   }, []);
   const checkSpalteSetzen = useCallback((offen) => {
     setCheckSpalteOffen(offen);
     try {
       localStorage.setItem('easydocs.checkHinweiseSpalte', offen ? '1' : '0');
     } catch {
       // s. o.
     }
   }, []);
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

      // if (activeDocument) {
      //   res = await downloadPageApi(activeDocument?.id);
      //   if (res?.data) {
      //     const blob = new Blob([res.data], { type: 'application/pdf' });
      //     const url = window.URL.createObjectURL(blob);

      //     const link = document.createElement('a');
      //     link.href = url;
      //     link.download = res.fileName || 'download.pdf';
      //     document.body.appendChild(link);
      //     link.click();
      //     link.remove();

      //     window.URL.revokeObjectURL(url);
      //   }
      // } else

      if (activeCustomerSlotItem) {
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

  const handleDragStart = (event) => {
    const { active } = event;
    console.log('DRAG START', active);
    setActiveDragItemData(active.data.current);
    setActiveDragItem(active.id); // e.g., catalog:categoryId:presetId
    setDragType(active.data.current?.data?.type);
  };

  const handleDragOver = (event) => {
    const { active, over } = event;
    console.log('DRAG OVER', active, over);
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
    console.log('activeItem', activeItem);
    const overId = over.id;
    console.log('overId', overId);
    let owner = findTargetBySlotId(overId);
    console.log('owener', owner);
    if (!owner) {
      // owner = customerDocumentList.find((t) => t?._id?.toString() === overId?.toString());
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
      let categoryId = active?.data?.current?.categoryId; // You may adjust this based on your `over.id` structure
      let overCategoryId =
        over?.data?.current?.type || over?.data?.current?.slotCategory?.categoryId;

      if (categoryId === overCategoryId) {
        console.log('9876546', owner);
        const overIndex = owner && owner.documentSlots.findIndex((s) => s.id === overId);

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

          const newOrderList = newSlot.map((item, index) => ({
            ...item,
            sortOrder: 100 + index * 100
          }));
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
      console.log(active?.data);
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

          const newOrderList = newSlots.map((item, index) => ({
            ...item,
            sortOrder: 100 + index * 100
          }));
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

  let customerUrl;

  customerUrl = `${configs.publicURL}/case-documents/${
    router?.query?.id
  }${activeOffer ? `?offerId=${encodeURIComponent(activeOffer)}` : ''}`;

  const generateBankDocumentsPdf = () => {
    if (!bankDocuments) return;

    const pdf = new jsPDF('p', 'mm', 'a4');

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    let y = 20;

    const checkPageBreak = (requiredHeight = 10) => {
      if (y + requiredHeight > pageHeight - 15) {
        pdf.addPage();
        y = 15;
      }
    };

    const addLine = (text, fontSize = 10, isBold = false, marginBottom = 2) => {
      pdf.setFont('helvetica', isBold ? 'bold' : 'normal');
      pdf.setFontSize(fontSize);

      const lines = pdf.splitTextToSize(text, pageWidth - 20);

      checkPageBreak(lines.length * 5);

      pdf.text(lines, 10, y);

      y += lines.length * 5 + marginBottom;
    };

    // =====================
    // Header
    // =====================
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(18);

    pdf.text(`Benötigte Unterlagen (${customerDetails?.caseId || ''})`, pageWidth / 2, y, {
      align: 'center'
    });

    y += 10;

    pdf.setDrawColor(180);
    pdf.line(10, y, pageWidth - 10, y);

    y += 8;

    // =====================
    // Categories
    // =====================
    Object.keys(bankDocuments).forEach((ids) => {
      const group = bankDocuments[ids];

      const staticLabel =
        group?.type === 'firstApplicant' || group?.type === 'secondApplicant'
          ? 'Persönliche Unterlagen zu'
          : group?.type === 'object'
            ? 'Unterlagen zur Immobilie:'
            : 'Weitere Unterlagen';

      const heading = `${staticLabel} ${group?.label !== 'Vorhaben' ? group?.label || '' : ''}`;

      checkPageBreak(20);

      // Category divider
      pdf.setDrawColor(220);
      pdf.line(10, y, pageWidth - 10, y);

      y += 6;

      // Category title
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(12);
      pdf.text(heading, 10, y);

      y += 8;

      // Documents
      group?.data?.forEach((doc) => {
        const textLines = pdf.splitTextToSize(doc.text, pageWidth - 35);

        const rowHeight = Math.max(textLines.length * 5, 6);

        checkPageBreak(rowHeight + 5);

        // Checkbox
        const boxX = 10;
        const boxY = y - 3.5;
        const boxSize = 4;

        pdf.rect(boxX, boxY, boxSize, boxSize);

        // Checked mark
        if (doc.status) {
          pdf.setLineWidth(0.6);

          pdf.line(boxX + 0.8, boxY + 2.2, boxX + 1.8, boxY + 3.2);

          pdf.line(boxX + 1.8, boxY + 3.2, boxX + 3.4, boxY + 0.8);

          pdf.setLineWidth(0.2);
        }

        // Document text
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(10);

        pdf.text(textLines, 18, y);

        y += rowHeight + 3;
      });

      y += 4;
    });

    pdf.save(`Benoetigte-Unterlagen-${customerDetails?.caseId || 'export'}.pdf`);
  };

  const copyDocumentList = async () => {
    if (!bankDocuments) return;

    let content = '';

    Object.keys(bankDocuments).forEach((ids) => {
      const group = bankDocuments[ids];

      const staticLabel =
        group?.type === 'firstApplicant' || group?.type === 'secondApplicant'
          ? 'Persönliche Unterlagen zu'
          : group?.type === 'object'
            ? 'Unterlagen zur Immobilie :'
            : 'Weitere Unterlagen';

      content += `${staticLabel} ${group?.label !== 'Vorhaben' ? group?.label || '' : ''}\n`;

      content += `${'-'.repeat(60)}\n`;

      group?.data?.forEach((doc) => {
        content += `${doc.status ? '✓' : '☐'} ${doc.text}\n`;
      });

      content += '\n\n';
    });

    await navigator.clipboard.writeText(content);
    toast.success('Document list copied');
  };

  const katalogSetzen = useCallback((offen) => {
    setKatalogOffen(offen);
    try {
      localStorage.setItem('easydocs.katalogSpalte', offen ? '1' : '0');
    } catch {
      // s. o.
    }
  }, []);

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
            {!katalogOffen && (
              <Box
                onClick={() => katalogSetzen(true)}
                title="Katalog einblenden (für manuelles Hinzufügen)"
                sx={{
                  width: 30,
                  flex: '0 0 30px',
                  borderRight: '1px solid var(--ef-rahmen)',
                  background: 'var(--ef-karte)',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  pt: 3,
                  gap: 2,
                  '&:hover': { background: '#f5f7f9' }
                }}>
                <svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} viewBox="0 0 24 24">
                  <path fill="currentColor" d="M8.59 16.59L13.17 12L8.59 7.41L10 6l6 6l-6 6z" />
                </svg>
                <Typography
                  sx={{
                    writingMode: 'vertical-rl',
                    fontSize: '11px',
                    color: 'var(--ef-text-leise)',
                    letterSpacing: '0.5px'
                  }}>
                  Katalog
                </Typography>
              </Box>
            )}
            {katalogOffen && (
              <Panel
                defaultSize="15%"
                className="border_right"
                style={{ background: 'rgb(255,255,255)' }}>
                <Stack direction={'column'} height={'92%'}>
                  <Box p={3}>
                    <Box>
                      <Stack direction="row" alignItems="center" justifyContent="space-between">
                        <Typography as="p" variant="label3" mb="8px">
                          Katalog
                        </Typography>
                        <Box
                          onClick={() => katalogSetzen(false)}
                          title="Katalog ausblenden"
                          sx={{ cursor: 'pointer', color: 'var(--ef-text-leise)', lineHeight: 0 }}>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width={16}
                            height={16}
                            viewBox="0 0 24 24">
                            <path
                              fill="currentColor"
                              d="M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6l6 6z"
                            />
                          </svg>
                        </Box>
                      </Stack>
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
            )}

            {katalogOffen && <Separator className="seperator" />}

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
                    <Box>
                      <Divider sx={{ borderColor: '#222' }} />
                    </Box>

                    <Box>
                      {bankDocuments && Object.keys(bankDocuments).length > 0 && (
                        <BankDocHeader
                          bankDocuments={bankDocuments}
                          activeOffer={activeOfferDetails}
                          downloadPdf={generateBankDocumentsPdf}
                          copyAsText={copyDocumentList}
                        />
                      )}
                    </Box>
                    <Box
                      borderTop={'1px solid #e0e0e0'}
                      sx={{
                        overflowY: 'auto',
                        flex: '1 1 0%',
                        padding: '8px 12px'
                      }}
                      ref={pdfRef}>
                      <BankDocument
                        bankDocuments={bankDocuments}
                        setBankDocuments={setBankDocuments}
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

            {/* Eigene Checkliste-Spalte (KI-/Wissens-Katalogabgleich) —
                immer vorhanden (Interview-Einstieg auch ohne Angebot),
                zuklappbar über das Icon im Checkliste-Kopf. */}
            {/* {listeSpalteOffen && (
              <>
                <Panel
                  defaultSize="16%"
                  className="border_right"
                  style={{ background: 'var(--ef-karte)' }}>
                  <Box sx={{ height: '92%', minHeight: 0, overflow: 'hidden' }}>
                    <ErrorBoundary>
                      <ChecklistePanel
                        fallId={params?.id}
                        activeOffer={activeOffer}
                        onCheckDaten={setCheckDaten}
                        checkSpalteOffen={checkSpalteOffen}
                        setCheckSpalteOffen={checkSpalteSetzen}
                        onSpalteSchliessen={() => listeSpalteSetzen(false)}
                      />
                    </ErrorBoundary>
                  </Box>
                </Panel>
                <Separator className="seperator" />
              </>
            )} */}

            {/* Optionale Spalte „Check-Hinweise" zwischen „Benötigte
                Unterlagen" und „Unterlagenliste" (Martin 06.08.2026) —
                auf-/zuklappbar über die Auslöserzeile im ChecklistePanel
                bzw. das Einklapp-Icon im Spaltenkopf. */}
            {/* {checkSpalteOffen && (
              <>
                <Panel
                  defaultSize="15%"
                  className="border_right"
                  style={{ background: 'var(--ef-karte)' }}>
                  <ErrorBoundary>
                    <CheckHinweiseSpalte
                      checkDaten={checkDaten}
                      onSchliessen={() => checkSpalteSetzen(false)}
                    />
                  </ErrorBoundary>
                </Panel>
                <Separator className="seperator" />
              </>
            )} */}

            <Panel
              minSize={'30%'}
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
                        {/* CUSTOMER LINK */}
                        {/* <Tooltip title="Customer document upload link" placement="top" arrow>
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
                        </Tooltip> */}
                      </Stack>
                    </Box>
                  </Stack>
                  <Box>
                    <DocListCount
                      customerDocumentList={customerDocumentList}
                      activeOffer={activeOffer}
                    />
                  </Box>
                  <Box
                    sx={{
                      marginTop: '8px',
                      borderTop: '1px solid rgb(245, 245, 245)',
                      paddingTop: '6px',
                      maxHeight: '240px',
                      overflowY: 'auto',
                      overflowX: 'hidden'
                    }}>
                    <ErrorBoundary>
                      <EmailHistory />
                    </ErrorBoundary>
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
                      <UnCategoryDocs setActiveCustomerSlotItem={setActiveCustomerSlotItem} />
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
                    activeOffer={activeOffer}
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
                        width="1em"
                        height="1em"
                        viewBox="0 0 48 48">
                        <path d="M0 0h48v48H0z" fill="none" />
                        <path
                          fill="currentColor"
                          fill-rule="evenodd"
                          d="M24 1a9.05 9.05 0 0 0-8.136 5.095a283 283 0 0 0-8.053.298c-1.421.074-2.963.687-3.77 2.14a9.7 9.7 0 0 0-.954 2.461a3.4 3.4 0 0 0-.087.788c0 1.444.806 2.729 2.033 3.35a660 660 0 0 0 .705 24.004c.185 3.857 3.142 7.026 7.042 7.352C15.816 46.742 19.9 47 24 47s8.184-.258 11.22-.512c3.9-.326 6.857-3.495 7.042-7.352c.248-5.17.596-13.907.705-24.004A3.74 3.74 0 0 0 45 11.782c0-.247-.022-.514-.087-.788a9.7 9.7 0 0 0-.955-2.46c-.806-1.454-2.348-2.067-3.77-2.142a283 283 0 0 0-8.051-.297A9.05 9.05 0 0 0 24 1M9.733 38.944a657 657 0 0 1-.693-23.27c3.23.168 8.104.326 14.96.326s11.73-.158 14.96-.325a656 656 0 0 1-.693 23.27c-.092 1.904-1.531 3.403-3.38 3.557c-2.975.25-6.939.498-10.886.498c-3.948 0-7.912-.249-10.888-.498c-1.849-.154-3.288-1.653-3.38-3.558m13.396-13.81c.426-.738.845-1.378 1.222-1.91a84 84 0 0 1 2.504 3.905c.939 1.56 3.3 1.302 3.853-.458l1.215-3.858a1.875 1.875 0 1 0-3.577-1.126l-.163.517a88 88 0 0 0-.833-1.239c-1.372-1.996-4.366-2.257-5.908-.122a28 28 0 0 0-1.561 2.416a1.875 1.875 0 1 0 3.248 1.875M20.365 29.4c.881-1.593-.522-3.509-2.323-3.109l-3.949.878a1.875 1.875 0 1 0 .814 3.66l.53-.117a71 71 0 0 0-.657 1.34c-1.044 2.186.227 4.91 2.848 5.177c.807.083 1.778.145 2.872.145a1.875 1.875 0 1 0 0-3.75c-.852 0-1.616-.043-2.266-.103a84 84 0 0 1 2.13-4.121m11.754.215a1.875 1.875 0 1 0-3.248 1.875c.426.738.771 1.422 1.044 2.014c-1.987.15-3.77.2-4.634.216c-1.82.033-2.778 2.206-1.53 3.566l2.733 2.98a1.875 1.875 0 1 0 2.764-2.534l-.367-.4c.477-.028.977-.062 1.49-.102c2.414-.189 4.137-2.652 3.059-5.055a28 28 0 0 0-1.311-2.56"
                          clip-rule="evenodd"
                        />
                      </svg>

                      <Typography as="p">Papierkorb</Typography>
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
                {viewSwitch === 'easyDocs' && (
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
              </svg>{' '}
              <Typography variant="label5">
                {activeDragItemData?.data?.name || 'NO-NAME'}
              </Typography>
            </Stack>
          ) : null}

          {activeDragItemData && activeDragItemData.type === 'customerSlotSorting' ? (
            <>
              <Box sx={{ border: '2px dotted #eee ', padding: '5px 10px', width: '100%' }}>
                <Stack direction={'row'} alignItems={'center'} gap={2}>
                  <Box>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={14}
                      height={14}
                      viewBox="0 0 512 512">
                      <path
                        fill="none"
                        stroke="#bbb"
                        strokeLinejoin="round"
                        strokeWidth={32}
                        d="M416 221.25V416a48 48 0 0 1-48 48H144a48 48 0 0 1-48-48V96a48 48 0 0 1 48-48h98.75a32 32 0 0 1 22.62 9.37l141.26 141.26a32 32 0 0 1 9.37 22.62Z"></path>
                      <path
                        fill="none"
                        stroke="#bbb"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={32}
                        d="M256 56v120a32 32 0 0 0 32 32h120"></path>
                    </svg>
                  </Box>
                  <Box>
                    <Typography as="p" fontSize={'12px'}>
                      {activeDragItemData?.name}
                    </Typography>
                  </Box>
                  <Box className="comment" ml="auto">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={14}
                      height={14}
                      viewBox="0 0 24 24"
                      style={{ cursor: 'pointer' }}>
                      <path
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 4H5a2 2 0 0 0-2 2v15l3.467-2.6a2 2 0 0 1 1.2-.4H19a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2"></path>
                    </svg>
                  </Box>
                  <Box className="approve">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={14}
                      height={14}
                      viewBox="0 0 24 24">
                      <g fill="none" fillRule="evenodd">
                        <path d="m12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z"></path>
                        <path
                          fill={'#bdbdbd'}
                          d="M21.192 5.465a1 1 0 0 1 0 1.414L9.95 18.122a1.1 1.1 0 0 1-1.556 0l-5.586-5.586a1 1 0 1 1 1.415-1.415l4.95 4.95L19.777 5.465a1 1 0 0 1 1.414 0Z"></path>
                      </g>
                    </svg>
                  </Box>
                  <Box className="decline">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={12}
                      height={12}
                      viewBox="0 0 24 24">
                      <path
                        fill="none"
                        stroke={'#bdbdbd'}
                        strokeLinecap="round"
                        strokeWidth={2}
                        d="M20 20L4 4m16 0L4 20"></path>
                    </svg>
                  </Box>
                  <Box className="upload">
                    <Button variant="contained" size="small">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={14}
                        height={14}
                        viewBox="0 0 24 24"
                        style={{ marginRight: '4px' }}>
                        <g
                          fill="none"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeWidth={1.5}>
                          <path d="M17 9.002c2.175.012 3.353.109 4.121.877C22 10.758 22 12.172 22 15v1c0 2.829 0 4.243-.879 5.122C20.243 22 18.828 22 16 22H8c-2.828 0-4.243 0-5.121-.878C2 20.242 2 18.829 2 16v-1c0-2.828 0-4.242.879-5.121c.768-.768 1.946-.865 4.121-.877"></path>
                          <path strokeLinejoin="round" d="M12 15V2m0 0l3 3.5M12 2L9 5.5"></path>
                        </g>
                      </svg>

                      <Typography variant="label4" color={'inherit'}>
                        Hochladen
                      </Typography>
                    </Button>
                  </Box>
                </Stack>
              </Box>
            </>
          ) : null}
          {activeDragItemData && activeDragItemData.type === 'documentPreviewSortingGrid' ? (
            <>
              <div style={{ width: '50px', height: '60px', border: '2px dotted #eee' }}>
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
