import { useDraggable, useDroppable } from '@dnd-kit/core';
import NoRecord from '@/images/NoRecord.jpg';
import React, { useEffect, useState } from 'react';
import styles from '@/styles/components/slot.module.css';
import cStyles from '@/styles/components/commentBox.module.css';
import {
  Box,
  Button,
  CircularProgress,
  Collapse,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Modal,
  Stack,
  TextareaAutosize,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { toast } from 'react-toastify';
import { editDocumentSlot, uploadSlotDocumentApi } from '@/services/api';

import { generateSignedUrl, uploadViaSignedUrl } from '@/services/api/private';
import { useDispatch, useSelector } from 'react-redux';
import {
  decrementApprovedDocCount,
  decrementRejectedDocCount,
  incrementApprovedDocCount,
  incrementRejectedDocCount,
  setDocumentList,
  setFetchLoading,
  setRolesModal
} from '@/redux/slices/documentSlice';
import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';
import MuiModal from '@/views/components/molecules/MuiModal';
import ModalHeader from '@/views/components/molecules/ModalHeader';
import MoveAllDocument from './MoveAllDocument';
import MoveDocumentToCustomer from './MoveDocumentToCustomer';
import Image from 'next/image';
import { companyUserEnum } from '@/utils/LoanAppEnums';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/router';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  bgcolor: 'background.paper',
  boxShadow: 24,
  // p: '1.5rem',
  borderRadius: '4px',
  background: 'rgb(255, 255, 255)',
  borderRadius: '14px',
  width: '82vw',
  maxWidth: '980px',
  height: '82vh',
  display: 'flex',
  flexDirection: 'column',
  boxShadow: 'rgba(0, 0, 0, 0.28) 0px 24px 70px',
  overflow: 'hidden'
};
const style1 = {
  position: 'absolute',
  top: '40%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  bgcolor: 'background.paper',
  boxShadow: 24,
  // p: '1.5rem',
  borderRadius: '4px',
  background: 'rgb(255, 255, 255)',
  borderRadius: '14px',
  width: '52vw',
  maxWidth: '760px',
  // height: '52vh',
  display: 'flex',
  flexDirection: 'column',
  boxShadow: 'rgba(0, 0, 0, 0.28) 0px 24px 70px',
  overflow: 'hidden'
};

const CustomerDoc = ({
  isDragging,
  id,
  active,
  activeDragItem,
  name,
  data,
  removeSlotItem,
  categoryId,
  presetId,
  status,
  contextMenu,
  setContextMenu,
  border,
  pages,
  customerDocumentList,
  setCustomerDocumentList
}) => {
  const { user } = useAuth();
  const route = useRouter();
  const containerRef = React.useRef(null);
  const [editSlot, setEditSlot] = useState(null);
  const [editSlotValue, setEditSlotValue] = useState(name);
  const dispatch = useDispatch();
  const customerDetails = useSelector((state) => state.document.customerDetails);
  const participantsList = useSelector((state) => state.document.participantsList);
  const [activeDoc, setActiveDoc] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showCommnet, setShowComment] = useState(false);
  const [currentStatus, setCurrentStatus] = useState(status || '');
  const [moveDocumentModal, setMoveDocumentModal] = useState(false);
  const [moveToCustomer, setMoveToCustomer] = useState(false);
  const bid = React.useId();
  const buttonId = `${bid}-button`;
  const menuId = `${bid}-menu`;
  const [anchorEl, setAnchorEl] = React.useState(null);
  const open = Boolean(anchorEl);

  useEffect(() => {
    if (isDragging) {
      setShowComment(false);
    }
  }, [isDragging]);

  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const commentHandler = (e) => {
    e.stopPropagation();
    setShowComment((prev) => !prev);
  };
  const openMoveDocument = (d) => {
    setActiveDoc(d);
    setMoveDocumentModal(true);
  };
  const closeMoveDocument = () => {
    setActiveDoc(null);
    setMoveDocumentModal(false);
  };
  const openMoveCustomerDocument = (d) => {
    setActiveDoc(d);
    setMoveToCustomer(true);
  };
  const closeMoveCustomerDocument = () => {
    setActiveDoc(null);
    setMoveToCustomer(false);
  };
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
        setCustomerDocumentList((prev) => {
          return prev.map((group) => ({
            ...group,
            documentSlots: group.documentSlots.map((slot) => {
              if (slot.id === data?.id) {
                return {
                  ...slot,
                  name: editSlotValue
                };
              }

              return slot;
            })
          }));
        });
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

  const handleUploadDocumentOnSlot = (e) => {
    // e.stopPropagation();
    let files = e.target.files;

    if (files && files.length > 0) {
      if (!['image/jpg', 'image/jpeg', 'image/png', 'application/pdf'].includes(files[0].type)) {
        toast.error("Unsupported file (only accepts 'jpg','jpeg','png','pdf')");
      } else {
        let formData = new FormData();
        formData.append('documentCaseId', files[0]);
        uploadSlotDocument(files[0]);
      }
    }
    e.target.value = null; // Reset the input value to allow re-uploading the same
  };

  const uploadSlotDocument = async (formData) => {
    try {
      setLoading((prev) => ({ ...prev, [data?.id]: true }));

      let key = `media/${user?.roleData?.companyId}/cases/${id}/document/${Date.now().toString()}`;
      let contentType = formData?.type;
      let type = 'BANK_DOCUMENT';
      console.log('route.query.id', route.query.id);
      let resUrl = await generateSignedUrl({
        key,
        contentType,
        type,
        caseId: route.query.id
      });

      if (resUrl && resUrl.success && resUrl?.data) {
        let upload = await uploadViaSignedUrl({
          file: formData,
          contentType: contentType,
          url: resUrl?.data?.signedUrl
        });

        if (upload && upload?.status === 200) {
          let res = await uploadSlotDocumentApi(data?.caseId, data?.id, {
            name: formData.name,
            path: resUrl?.data?.key,
            fileSize: formData.size,
            fileType: formData?.type
          });
          if (res && res?.data?.success) {
            // setIsDocument(false);
            dispatch(setFetchLoading(true));
            toast.success('Successfully Uploaded');
          } else {
            toast.error('Failed to save media');
          }
        } else {
          toast.error('Failed to upload document');
        }
      } else {
        toast.error('Failed to get aws signed URL');
      }
    } catch (error) {
      toast.error(error?.message || error);
    } finally {
      setLoading((prev) => ({ ...prev, [data?.id]: false }));
      //   setIsDraggingFile(false);
    }
  };

  const documentSlotStatusHandler = (e, status) => {
    e.stopPropagation();
    // if (actionLoading) return;
    if (
      data?.documentPages &&
      Array.isArray(data?.documentPages) &&
      data?.documentPages.length > 0 &&
      data?.status !== 'APPROVED' &&
      status === 'APPROVED'
    ) {
      setCurrentStatus(status);

      updateSlotDocument({ fileName: active?.documentSlot?.fileName || name, status });
    } else {
      if (
        data?.documentPages &&
        Array.isArray(data?.documentPages) &&
        data?.documentPages.length > 0
      ) {
        if (status === 'REJECTED' && data?.status !== 'REJECTED') {
          setCurrentStatus(status);
          updateSlotDocument({ status });
        }
      }
    }
  };

  const updateSlotDocument = async (sentData) => {
    try {
      setLoading(true);
      let res = await editDocumentSlot(data?.id, sentData); // TODO: dynamic companyid from user logging details

      if (res && res?.data?.success && !res?.data?.error) {
        setCustomerDocumentList((prev) => {
          const updatedDocumentList = prev.map((group) => ({
            ...group,
            documentSlots: group.documentSlots.map((slot) => {
              if (slot.id === data?.id) {
                return {
                  ...slot,
                  status: sentData?.status
                };
              }

              return slot;
            })
          }));

          dispatch(setDocumentList(updatedDocumentList));

          return updatedDocumentList;
        });
        // if (sentData?.status === 'APPROVED') {
        //   dispatch(incrementApprovedDocCount(1));

        //   if (data.status === 'REJECTED') {
        //     dispatch(decrementRejectedDocCount(1));
        //   }
        // }
        // if (sentData?.status === 'REJECTED') {
        //
        //   dispatch(incrementRejectedDocCount(1));
        //   if (data.status === 'APPROVED') {
        //     dispatch(decrementApprovedDocCount(1));
        //   }
        // }
        toast.success('Updated successfully');
      } else {
        toast.error(res?.data?.error?.message || 'Failed to fetch catalog');
      }
    } catch (error) {
      toast.error(error?.message || error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box className={border ? 'customer_doc_main_box active' : 'customer_doc_main_box'}>
      <Box className="box_items" sx={{ flexWrap: 'nowrap !important' }}>
        <Box className="box_items" sx={{ padding: 'unset !important', flex: '1 1 0%' }}>
          <Box className="drag_handler">
            <svg xmlns="http://www.w3.org/2000/svg" width={14} height={14} viewBox="0 0 48 48">
              <path
                fill="#bdbdbd"
                fillRule="evenodd"
                d="M19 10a4 4 0 1 1-8 0a4 4 0 0 1 8 0m-4 18a4 4 0 1 0 0-8a4 4 0 0 0 0 8m0 14a4 4 0 1 0 0-8a4 4 0 0 0 0 8m22-32a4 4 0 1 1-8 0a4 4 0 0 1 8 0m-4 18a4 4 0 1 0 0-8a4 4 0 0 0 0 8m0 14a4 4 0 1 0 0-8a4 4 0 0 0 0 8"
                clipRule="evenodd"></path>
            </svg>
          </Box>
          <Box className="status_box">
            {currentStatus === 'APPROVED' ? (
              <svg xmlns="http://www.w3.org/2000/svg" width={24} height={24} viewBox="0 0 24 24">
                <path
                  fill="#006b6e"
                  fillRule="evenodd"
                  d="M12 21a9 9 0 1 0 0-18a9 9 0 0 0 0 18m-.232-5.36l5-6l-1.536-1.28l-4.3 5.159l-2.225-2.226l-1.414 1.414l3 3l.774.774z"
                  clipRule="evenodd"></path>
              </svg>
            ) : Array.isArray(data?.documentPages) && data?.documentPages.length > 0 ? (
              <svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} viewBox="0 0 512 512">
                <path
                  fill="none"
                  stroke="#1a83cb"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={32}
                  d="M208 64h66.75a32 32 0 0 1 22.62 9.37l141.26 141.26a32 32 0 0 1 9.37 22.62V432a48 48 0 0 1-48 48H192a48 48 0 0 1-48-48V304"></path>
                <path
                  fill="none"
                  stroke="#1a83cb"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={32}
                  d="M288 72v120a32 32 0 0 0 32 32h120"></path>
                <path
                  fill="none"
                  stroke="#1a83cb"
                  strokeLinecap="round"
                  strokeMiterlimit={10}
                  strokeWidth={32}
                  d="M160 80v152a23.69 23.69 0 0 1-24 24c-12 0-24-9.1-24-24V88c0-30.59 16.57-56 48-56s48 24.8 48 55.38v138.75c0 43-27.82 77.87-72 77.87s-72-34.86-72-77.87V144"></path>
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width={14} height={14} viewBox="0 0 512 512">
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
            )}
          </Box>
          <Box className="doc_name">
            <Stack direction={'row'} alignItems={'center'}>
              {!editSlot && (
                <Tooltip title={editSlotValue} placement="top" arrow>
                  <Typography as="p" variant="label4">
                    {editSlotValue}
                  </Typography>
                </Tooltip>
              )}
              {editSlot && (
                <Stack direction={'row'} gap={1} alignItems={'center'}>
                  <div>
                    <TextField
                      size="small"
                      onChange={slotEditTextChnageHandler}
                      value={editSlotValue}
                      sx={{
                        maxWidth: '135px',
                        '& .MuiOutlinedInput-root': {
                          minHeight: '24px'
                        },
                        '& .MuiInputBase-input': {
                          padding: '3px 7px',
                          fontSize: '11px'
                        }
                      }}
                    />
                  </div>
                  <div>
                    <Stack direction={'row'} alignItems={'center'}>
                      <IconButton size="small" onClick={saveEditSlotValue}>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width={16}
                          height={16}
                          viewBox="0 0 24 24">
                          <path
                            fill="#06d6a0"
                            d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10s10-4.5 10-10S17.5 2 12 2m-2 15l-5-5l1.41-1.41L10 14.17l7.59-7.59L19 8z"></path>
                        </svg>
                      </IconButton>
                      <IconButton size="small" onClick={cancelSlotEditHandler}>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width={18}
                          height={18}
                          viewBox="0 0 24 24">
                          <path
                            fill="#fe5f55"
                            fillRule="evenodd"
                            d="M21 12a9 9 0 1 1-18 0a9 9 0 0 1 18 0M7.293 16.707a1 1 0 0 1 0-1.414L10.586 12L7.293 8.707a1 1 0 0 1 1.414-1.414L12 10.586l3.293-3.293a1 1 0 1 1 1.414 1.414L13.414 12l3.293 3.293a1 1 0 0 1-1.414 1.414L12 13.414l-3.293 3.293a1 1 0 0 1-1.414 0"
                            clipRule="evenodd"></path>
                        </svg>
                      </IconButton>
                    </Stack>
                  </div>
                </Stack>
              )}
              {!editSlot && (
                <IconButton size="small" onClick={() => slotEdithandler(id, name)}>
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
                </IconButton>
              )}
            </Stack>
          </Box>
          <Box className="comment" ml="auto">
            <Tooltip title="Comment" placement="top" arrow>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={14}
                height={14}
                viewBox="0 0 24 24"
                style={{ cursor: 'pointer' }}
                onClick={commentHandler}>
                <path
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 4H5a2 2 0 0 0-2 2v15l3.467-2.6a2 2 0 0 1 1.2-.4H19a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2"></path>
              </svg>
            </Tooltip>
          </Box>
          <Box className="approve">
            <Tooltip title="Approve" placement="top" arrow>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={14}
                height={14}
                viewBox="0 0 24 24"
                style={
                  currentStatus === 'APPROVED' ||
                  (Array.isArray(data?.documentPages) && data?.documentPages.length === 0)
                    ? { cursor: 'not-allowed' }
                    : { cursor: 'pointer' }
                }
                onClick={(e) =>
                  currentStatus !== 'APPROVED' && documentSlotStatusHandler(e, 'APPROVED')
                }>
                <g fill="none" fillRule="evenodd">
                  <path d="m12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z"></path>
                  <path
                    fill={
                      currentStatus === 'APPROVED'
                        ? '#006b6e'
                        : Array.isArray(data?.documentPages) && data?.documentPages.length > 0
                          ? 'currentColor'
                          : '#bdbdbd'
                    }
                    d="M21.192 5.465a1 1 0 0 1 0 1.414L9.95 18.122a1.1 1.1 0 0 1-1.556 0l-5.586-5.586a1 1 0 1 1 1.415-1.415l4.95 4.95L19.777 5.465a1 1 0 0 1 1.414 0Z"></path>
                </g>
              </svg>
            </Tooltip>
          </Box>
          <Box className="decline">
            <Tooltip title="Reject" placement="top" arrow>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={12}
                height={12}
                viewBox="0 0 24 24"
                style={
                  (Array.isArray(data?.documentPages) && data?.documentPages.length === 0) ||
                  currentStatus === 'REJECTED'
                    ? { cursor: 'not-allowed' }
                    : { cursor: 'pointer' }
                }
                onClick={(e) =>
                  currentStatus !== 'REJECTED' && documentSlotStatusHandler(e, 'REJECTED')
                }>
                <path
                  fill="none"
                  stroke={
                    currentStatus === 'REJECTED'
                      ? 'rgb(198,40,40)'
                      : Array.isArray(data?.documentPages) && data?.documentPages.length > 0
                        ? 'currentColor'
                        : '#bdbdbd'
                  }
                  strokeLinecap="round"
                  strokeWidth={2}
                  d="M20 20L4 4m16 0L4 20"></path>
              </svg>
            </Tooltip>
          </Box>
          <Box className="upload">
            <Stack style={{ justifyContent: 'center', height: '100%' }} align="center">
              <label htmlFor={`inputFileUpload_${data?.id}`}>
                <div className={'upload_btn'} style={{ cursor: 'pointer', zIndex: 1000 }}>
                  {loading[data?.id] ? (
                    <CircularProgress size={12} sx={{ color: '#fff', marginRight: '4px' }} />
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={14}
                      height={14}
                      viewBox="0 0 24 24"
                      style={{ marginRight: '4px' }}>
                      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth={1.5}>
                        <path d="M17 9.002c2.175.012 3.353.109 4.121.877C22 10.758 22 12.172 22 15v1c0 2.829 0 4.243-.879 5.122C20.243 22 18.828 22 16 22H8c-2.828 0-4.243 0-5.121-.878C2 20.242 2 18.829 2 16v-1c0-2.828 0-4.242.879-5.121c.768-.768 1.946-.865 4.121-.877"></path>
                        <path strokeLinejoin="round" d="M12 15V2m0 0l3 3.5M12 2L9 5.5"></path>
                      </g>
                    </svg>
                  )}

                  <Typography variant="label4" color={'inherit'}>
                    Hochladen
                  </Typography>
                </div>
                <input
                  type="file"
                  id={`inputFileUpload_${data?.id}`}
                  style={{ display: 'none' }}
                  // {...getInputProps()}
                  onChange={(e) => handleUploadDocumentOnSlot(e)}
                />
              </label>
            </Stack>
          </Box>
        </Box>
        <Box ml={'auto'}>
          <IconButton
            size="small"
            id={buttonId}
            aria-controls={open ? menuId : undefined}
            aria-haspopup="true"
            aria-expanded={open}
            onClick={handleMenuClick}>
            <svg xmlns="http://www.w3.org/2000/svg" width={15} height={15} viewBox="0 0 16 16">
              <g
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}>
                <circle cx={8} cy={2.5} r={0.75}></circle>
                <circle cx={8} cy={8} r={0.75}></circle>
                <circle cx={8} cy={13.5} r={0.75}></circle>
              </g>
            </svg>
          </IconButton>
          <Menu
            id={menuId}
            anchorEl={anchorEl}
            open={open}
            onClose={handleMenuClose}
            slotProps={{
              list: {
                'aria-labelledby': buttonId
              }
            }}
            sx={{ '& .MuiMenu-paper': { width: 200 } }}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'right'
            }}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right'
            }}>
            {/* <MenuItem
              onClick={() => {
                handleMenuClose();
              }}
              sx={{ margin: 0, padding: '5px 10px' }}>
              <Stack
                style={{ justifyContent: 'center', height: '100%', flexDirection: 'row' }}
                align="center">
                <label htmlFor={`inputFileUpload_${data?.id}`}>
                  <Stack
                    direction={'row'}
                    gap={1}
                    className={'upload_btn'}
                    style={{ cursor: 'pointer', zIndex: 1000 }}>
                    {loading[data?.id] ? (
                      <CircularProgress size={12} sx={{ color: '#fff', marginRight: '4px' }} />
                    ) : (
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
                    )}

                    <Typography variant="label4" color={'inherit'}>
                      Hochladen
                    </Typography>
                  </Stack>
                  <input
                    type="file"
                    id={`inputFileUpload_${data?.id}`}
                    style={{ display: 'none' }}
                    // {...getInputProps()}
                    onChange={(e) => handleUploadDocumentOnSlot(e)}
                  />
                </label>
              </Stack>
            </MenuItem> */}
            <MenuItem
              onClick={() => {
                openMoveDocument(data);
                handleMenuClose();
              }}
              sx={{ margin: 0, padding: '5px 10px' }}>
              <Stack direction={'row'} alignItems={'center'} gap={2} color={'primary'}>
                <Box>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={15}
                    height={15}
                    viewBox="0 0 24 24"
                    style={{ cursor: 'pointer', marginTop: '-5px' }}>
                    <path
                      fill="#1a83cb"
                      d="M3 11c0 2.45 1.76 4.47 4.08 4.91l-1.49-1.49L7 13l4 4.01L7 21l-1.41-1.41l1.58-1.58v-.06A7.007 7.007 0 0 1 1 11c0-3.87 3.13-7 7-7h3v2H8c-2.76 0-5 2.24-5 5m19 0V4h-9v7zm-2-2h-5V6h5zm-7 4h9v7h-9z"></path>
                  </svg>
                </Box>
                <Box>
                  <Typography variant="label5" fontSize={'12px'}>
                    Zuordnung
                  </Typography>
                </Box>
              </Stack>
            </MenuItem>
            <MenuItem
              onClick={() => {
                openMoveCustomerDocument(data);
                handleMenuClose();
              }}
              sx={{ margin: 0, padding: '5px 10px' }}>
              <Stack direction={'row'} alignItems={'center'} gap={2} color={'primary'}>
                <Box>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={15}
                    height={15}
                    viewBox="0 0 24 24">
                    <path d="M0 0h24v24H0z" fill="none" />
                    <path
                      fill="#1a83cb"
                      d="M14 2H6c-1.1 0-2 .9-2 2v16c0 .41.12.8.34 1.12c.07.11.16.21.25.29c.36.37.86.59 1.41.59h7.53c-.53-.58-.92-1.25-1.18-2H6V4h7v5h5v3c.7 0 1.37.12 2 .34V8zm4 21l5-4.5l-3-2.7l-2-1.8v3h-4v3h4z"
                    />
                  </svg>
                </Box>
                <Box>
                  <Typography variant="label5" fontSize={'12px'}>
                    Ins Kundenarchiv
                  </Typography>
                </Box>
              </Stack>
            </MenuItem>
            <MenuItem
              onClick={() => {
                removeSlotItem(categoryId, presetId);
                handleMenuClose();
              }}
              sx={{ margin: 0, padding: '5px 10px' }}>
              <Stack direction={'row'} alignItems={'center'} gap={2}>
                <Box>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={14}
                    height={14}
                    viewBox="0 0 24 24"
                    style={{ cursor: 'pointer', marginTop: '-5px' }}>
                    <path
                      fill="none"
                      stroke="#f96b6d"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"></path>
                  </svg>
                </Box>
                <Box>
                  <Typography variant="label5" fontSize={'12px'}>
                    <Translations text="DELETE" />
                  </Typography>
                </Box>
              </Stack>
            </MenuItem>
          </Menu>
        </Box>
      </Box>
      <Collapse in={showCommnet}>
        <Box className="comment_box">
          <CommentBox
            commentHandler={commentHandler}
            active={active}
            data={data}
            updateSlotDocument={updateSlotDocument}
            participantsList={participantsList}
          />
        </Box>
      </Collapse>

      <Modal
        open={moveDocumentModal}
        onClose={closeMoveDocument}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description">
        <Box sx={style}>
          <Box className="move_document_modal_header">
            <Box>
              <Typography className="title" as="h3">
                Dokument verschieben
              </Typography>
              <Typography as="p" className="subtitle">
                Ausgewählte Dokumentseite
              </Typography>
            </Box>
            <button className="close_btn" onClick={closeMoveDocument}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#757575"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </Box>

          <MoveAllDocument
            activeDocumetSlot={activeDoc}
            close={closeMoveDocument}
            customerDocumentList={customerDocumentList}
          />
        </Box>
      </Modal>

      <Modal
        open={moveToCustomer}
        onClose={closeMoveCustomerDocument}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description">
        <Box sx={style1}>
          <Box className="move_document_modal_header">
            <Box>
              <Typography className="title" as="h3">
                Ins Kundenarchiv
              </Typography>
              <Typography as="p" className="subtitle">
                blaudirekt Ameise · Ausweisdokument, Reisepass
              </Typography>
            </Box>
            <button className="close_btn" onClick={closeMoveCustomerDocument}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#757575"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </Box>
          {activeDoc &&
          activeDoc.documentPages &&
          Array.isArray(activeDoc.documentPages) &&
          activeDoc.documentPages.length > 0 ? (
            <MoveDocumentToCustomer
              activeDocumetSlot={activeDoc}
              close={closeMoveCustomerDocument}
              customerDetails={customerDetails}
            />
          ) : (
            <Stack
              direction={'column'}
              justifyContent={'center'}
              alignItems={'center'}
              height={'450px'}>
              <Image src={NoRecord} width={200} height={200} alt="No_document" />
              <Typography as="p" variant="h6">
                Es wurde kein Dokument zum Verschieben gefunden
              </Typography>
            </Stack>
          )}
        </Box>
      </Modal>
    </Box>
  );
};

export default CustomerDoc;

const CommentBox = ({ commentHandler, active, data, updateSlotDocument, participantsList }) => {
  const [loading, setLoading] = useState(false);
  const [activeComment, setActiveComment] = useState('internal');
  const [anchorEl, setAnchorEl] = React.useState(null);
  const dispatch = useDispatch();
  const open = Boolean(anchorEl);
  const [comment, setComment] = useState({
    internal: data?.internalNote || '',
    customer: data?.clientInformation || ''
  });

  useEffect(() => {
    if (participantsList && Array.isArray(participantsList) && participantsList.length > 0) {
      const initialComments = participantsList.reduce((acc, item) => {
        acc[item.role] = '';
        return acc;
      }, {});

      data?.comments?.forEach((comment) => {
        if (initialComments.hasOwnProperty(comment.role)) {
          initialComments[comment.role] = comment.message;
        }
      });

      setComment(initialComments);
    }
  }, [participantsList, data]);

  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const commentActiveHandler = (e, t) => {
    e.stopPropagation();
    setActiveComment(t);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault(); // stop newline

      switch (activeComment) {
        case 'internal':
          internalNoteHandle(comment);
          break;
        case 'customer':
          customerHandle(comment);
          break;

        default:
          participantsCommonetHandler(comment);
          break;
      }
    }
  };

  const customerHandle = (value) => {
    if (!value.customer.trim()) return;
    let data = {
      clientInformation: value.customer
    };
    updateSlotDocument(data);
  };

  const participantsCommonetHandler = (value) => {
    if (!value[activeComment].trim()) return;
    let data = {
      comments: {
        role: activeComment,
        message: value[activeComment]
      }
    };
    updateSlotDocument(data);
  };

  const internalNoteHandle = (value) => {
    if (!value.internal.trim()) return;

    let data = {
      internalNote: value.internal
    };
    updateSlotDocument(data);
  };

  const internalClass = () => {
    switch (activeComment) {
      case 'internal':
        return 'comment_area internal';
      case 'customer':
        return 'comment_area customer';

      default:
        return 'comment_area internal';
        break;
    }
  };

  const roleIcon = (role) => {
    switch (role) {
      case 'NOTER':
        return '⚖️';

      case 'ARCHITECT':
        return '📐';

      case 'MAKLER':
        return '🏠';

      case 'LAWYER':
        return '👨‍⚖️';

      case 'TAX_EDITOR':
        return '📊';

      default:
        return '👤';
    }
  };
  const { t } = useTranslation();

  const placeholder =
    activeComment && participantsList.some((item) => item.role === activeComment)
      ? `Kommentar eingeben - ${t(`EASY_DOCS.COMPANY_USER.${activeComment}`)}`
      : 'Kommentar eingeben…';

  return (
    <>
      <Stack direction={'column'} gap={2}>
        <Stack direction={'row'} alignItems={'center'} gap={2}>
          <Box>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width={14}
              height={14}
              viewBox="0 0 24 24"
              style={{ cursor: 'pointer' }}
              onClick={commentHandler}>
              <path
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 4H5a2 2 0 0 0-2 2v15l3.467-2.6a2 2 0 0 1 1.2-.4H19a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2"></path>
            </svg>
          </Box>
          <Box>
            <Typography as="p" className="comment_title">
              Kommentar
            </Typography>
          </Box>
          <Box ml="auto">
            <button
              className={activeComment === 'internal' ? 'comment_btn internal' : 'comment_btn'}
              onClick={(e) => commentActiveHandler(e, 'internal')}>
              <svg xmlns="http://www.w3.org/2000/svg" width={14} height={14} viewBox="0 0 48 48">
                <path
                  fill="#424242"
                  d="M24 4c-5.5 0-10 4.5-10 10v4h4v-4c0-3.3 2.7-6 6-6s6 2.7 6 6v4h4v-4c0-5.5-4.5-10-10-10"></path>
                <path
                  fill="#fb8c00"
                  d="M36 44H12c-2.2 0-4-1.8-4-4V22c0-2.2 1.8-4 4-4h24c2.2 0 4 1.8 4 4v18c0 2.2-1.8 4-4 4"></path>
                <circle cx={24} cy={31} r={3} fill="#c76e00"></circle>
              </svg>
              <Typography as="p" fontSize={'inherit'}>
                Intern
              </Typography>
              {activeComment === 'internal' && (
                <Box className="active">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={14}
                    height={14}
                    viewBox="0 0 24 24"
                    style={{ cursor: 'pointer' }}>
                    <g fill="none" fillRule="evenodd">
                      <path d="m12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z"></path>
                      <path
                        fill={'currentColor'}
                        d="M21.192 5.465a1 1 0 0 1 0 1.414L9.95 18.122a1.1 1.1 0 0 1-1.556 0l-5.586-5.586a1 1 0 1 1 1.415-1.415l4.95 4.95L19.777 5.465a1 1 0 0 1 1.414 0Z"></path>
                    </g>
                  </svg>
                </Box>
              )}
            </button>
          </Box>
          <Box>
            <button
              className={activeComment === 'customer' ? 'comment_btn customer' : 'comment_btn'}
              onClick={(e) => commentActiveHandler(e, 'customer')}>
              <svg xmlns="http://www.w3.org/2000/svg" width={14} height={14} viewBox="0 0 32 32">
                <path
                  fill="currentColor"
                  d="M20.77 12.364s.85-3.51 0-4.7c-.85-1.188-1.188-1.98-3.057-2.547s-1.188-.454-2.547-.396s-2.492.793-2.492 1.19c0 0-.85.056-1.188.396c-.34.34-.906 1.924-.906 2.32s.283 3.06.566 3.625l-.337.114c-.284 3.283 1.13 3.68 1.13 3.68c.51 3.058 1.02 1.756 1.02 2.548s-.51.51-.51.51s-.452 1.245-1.584 1.698s-7.416 2.886-7.927 3.396c-.512.51-.454 2.888-.454 2.888h26.947s.06-2.377-.452-2.888c-.51-.51-6.795-2.944-7.927-3.396c-1.132-.453-1.584-1.698-1.584-1.698s-.51.282-.51-.51s.51.51 1.02-2.548c0 0 1.413-.397 1.13-3.68h-.34z"></path>
              </svg>
              Kunde
              {activeComment === 'customer' && (
                <Box className="active">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={14}
                    height={14}
                    viewBox="0 0 24 24"
                    style={{ cursor: 'pointer' }}>
                    <g fill="none" fillRule="evenodd">
                      <path d="m12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z"></path>
                      <path
                        fill={'currentColor'}
                        d="M21.192 5.465a1 1 0 0 1 0 1.414L9.95 18.122a1.1 1.1 0 0 1-1.556 0l-5.586-5.586a1 1 0 1 1 1.415-1.415l4.95 4.95L19.777 5.465a1 1 0 0 1 1.414 0Z"></path>
                    </g>
                  </svg>
                </Box>
              )}
            </button>
          </Box>

          <Box>
            <button
              className={
                activeComment && participantsList.map((item) => item?.role).includes(activeComment)
                  ? 'comment_btn customer'
                  : 'comment_btn'
              }
              onClick={handleMenuClick}>
              {activeComment &&
              participantsList.map((item) => item?.role).includes(activeComment) ? (
                <Stack direction={'row'} alignItems={'center'} gap={1}>
                  <Box>{roleIcon(activeComment)}</Box>
                  <Box>{companyUserEnum[activeComment]}</Box>
                </Stack>
              ) : (
                'Weitere'
              )}
            </button>
          </Box>
        </Stack>
        <Box>
          <textarea
            placeholder={placeholder}
            className={internalClass()}
            value={comment[activeComment]}
            onChange={(e) => setComment((prev) => ({ ...prev, [activeComment]: e.target.value }))}
            onKeyDown={handleKeyDown}></textarea>
        </Box>
      </Stack>
      <Menu
        id={'Comment_menu'}
        anchorEl={anchorEl}
        open={open}
        onClose={handleMenuClose}
        sx={{ '& .MuiMenu-paper': { width: 250 } }}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right'
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right'
        }}>
        <Typography
          as="p"
          sx={{
            padding: '6px 12px 3px',
            fontSize: '9px',
            fontWeight: 800,
            color: 'rgb(189, 189, 189)',
            textTransform: 'uppercase',
            letterSpacing: '0.07em'
          }}>
          Beteiligte Parteien{' '}
        </Typography>
        {participantsList.map((item) => {
          return (
            <MenuItem
              onClick={(e) => {
                commentActiveHandler(e, item?.role);
                handleMenuClose();
              }}>
              <Stack direction={'row'} alignItems={'center'} gap={3}>
                <Box>{roleIcon(item?.role)}</Box>
                <Box>
                  <Typography
                    as="p"
                    sx={{ fontSize: '12px', fontWeight: 700, color: 'rgb(66,66,66)' }}>
                    {item?.role && companyUserEnum[item?.role]}
                  </Typography>
                  <Typography as="p" sx={{ fontSize: '10px', color: 'rgb(189,189,189)' }}>
                    Sichtbar für den {item?.role && companyUserEnum[item?.role]}
                  </Typography>
                </Box>
              </Stack>
            </MenuItem>
          );
        })}
        <ParticipantSection
          participants={participantsList}
          onManageParticipants={() => {
            dispatch(setRolesModal(true));
            handleMenuClose();
          }}
        />
      </Menu>
    </>
  );
};

function ParticipantSection({ participants = [], onManageParticipants, handleMenuClose }) {
  return (
    <Box className={cStyles.container}>
      <Typography className={cStyles.heading}>Sonstige Beteiligte</Typography>

      {participants.length === 0 && (
        <Typography className={cStyles.emptyText}>Noch keine Beteiligten gepflegt</Typography>
      )}

      <Button fullWidth onClick={onManageParticipants} className={cStyles.manageButton}>
        <Box className={cStyles.iconWrapper}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="1em"
            height="1em"
            viewBox="0 0 24 24"
            className={cStyles.icon}>
            <path d="M0 0h24v24H0z" fill="none" />
            <g fill="none">
              <path d="m12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z" />
              <path
                fill="currentColor"
                d="M10.5 20a1.5 1.5 0 0 0 3 0v-6.5H20a1.5 1.5 0 0 0 0-3h-6.5V4a1.5 1.5 0 0 0-3 0v6.5H4a1.5 1.5 0 0 0 0 3h6.5z"
              />
            </g>
          </svg>
        </Box>

        <Typography className={cStyles.buttonText}>Beteiligte verwalten…</Typography>
      </Button>
    </Box>
  );
}
