import { useDraggable, useDroppable } from '@dnd-kit/core';

import React, { useState } from 'react';
import styles from '@/styles/components/slot.module.css';
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { toast } from 'react-toastify';
import { editDocumentSlot, uploadSlotDocumentApi } from '@/services/api';

import { generateSignedUrl, uploadViaSignedUrl } from '@/services/api/private';
import { useDispatch, useSelector } from 'react-redux';
import { setFetchLoading, setPageDocuments, setUploadLoading } from '@/redux/slices/documentSlice';
import { useAuth } from '@/hooks/useAuth';

const CustomerDoc = ({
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
  pages
}) => {
  const { user } = useAuth();
  const containerRef = React.useRef(null);
  const [editSlot, setEditSlot] = useState(null);
  const [editSlotValue, setEditSlotValue] = useState(name);
  const pageDocument = useSelector((state) => state.document.pageDocuments);
  const dispatch = useDispatch();
  const documents = useSelector((state) => state.document.pageDocuments);
  const uploadLoading = useSelector((state) => state.document.loading.upload);
  const [loading, setLoading] = useState(false);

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

  const handleUploadDocumentOnSlot = (e) => {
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
    debugger;
    try {
      dispatch(setUploadLoading(true));

      setLoading(true);

      let key = `media/${user?.roleData?.companyId}/cases/${id}/document/${Date.now().toString()}`;
      let contentType = formData?.type;
      let type = 'BANK_DOCUMENT';

      let resUrl = await generateSignedUrl({
        key,
        contentType,
        type
      });

      if (resUrl && resUrl.success && resUrl?.data) {
        let upload = await uploadViaSignedUrl({
          file: formData,
          contentType: contentType,
          url: resUrl?.data?.signedUrl
        });
        console.log(id, data);
        if (upload && upload?.status === 200) {
          let res = await uploadSlotDocumentApi(data?.caseId, data?.id, {
            name: formData.name,
            path: key,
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
      setLoading(false);
      //   setIsDraggingFile(false);
      dispatch(setUploadLoading(false));
    }
  };

  return (
    <Box className="customer_doc_main_box">
      <Box className="box_items">
        <Box className="drag_handler">
          <svg xmlns="http://www.w3.org/2000/svg" width={14} height={14} viewBox="0 0 48 48">
            <path
              fill="currentColor"
              fillRule="evenodd"
              d="M19 10a4 4 0 1 1-8 0a4 4 0 0 1 8 0m-4 18a4 4 0 1 0 0-8a4 4 0 0 0 0 8m0 14a4 4 0 1 0 0-8a4 4 0 0 0 0 8m22-32a4 4 0 1 1-8 0a4 4 0 0 1 8 0m-4 18a4 4 0 1 0 0-8a4 4 0 0 0 0 8m0 14a4 4 0 1 0 0-8a4 4 0 0 0 0 8"
              clipRule="evenodd"></path>
          </svg>
        </Box>
        <Box className="status_box">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width={18}
            height={18}
            viewBox="0 0 24 24"
            style={{ flexShrink: 0 }}>
            <g
              fill={
                status === 'APPROVED' ? '#29d429' : status === 'REJECTED' ? '#f00' : 'currentColor'
              }>
              <path
                fillRule="evenodd"
                d="M5.625 1.5H9a3.75 3.75 0 0 1 3.75 3.75v1.875c0 1.036.84 1.875 1.875 1.875H16.5a3.75 3.75 0 0 1 3.75 3.75v7.875c0 1.035-.84 1.875-1.875 1.875H5.625a1.875 1.875 0 0 1-1.875-1.875V3.375c0-1.036.84-1.875 1.875-1.875M12.75 12a.75.75 0 0 0-1.5 0v2.25H9a.75.75 0 0 0 0 1.5h2.25V18a.75.75 0 0 0 1.5 0v-2.25H15a.75.75 0 0 0 0-1.5h-2.25z"
                clipRule="evenodd"></path>
              <path d="M14.25 5.25a5.23 5.23 0 0 0-1.279-3.434a9.77 9.77 0 0 1 6.963 6.963A5.23 5.23 0 0 0 16.5 7.5h-1.875a.375.375 0 0 1-.375-.375z"></path>
            </g>
          </svg>
        </Box>
        <Box className="doc_name">
          <Typography as="p" variant="label4">
            {name}
          </Typography>
        </Box>
        <Box className="comment">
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
            viewBox="0 0 24 24"
            style={{ cursor: 'pointer' }}>
            <g fill="none" fillRule="evenodd">
              <path d="m12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z"></path>
              <path
                fill="#58ee81"
                d="M21.192 5.465a1 1 0 0 1 0 1.414L9.95 18.122a1.1 1.1 0 0 1-1.556 0l-5.586-5.586a1 1 0 1 1 1.415-1.415l4.95 4.95L19.777 5.465a1 1 0 0 1 1.414 0Z"></path>
            </g>
          </svg>
        </Box>
        <Box className="decline">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width={14}
            height={14}
            viewBox="0 0 24 24"
            style={{ cursor: 'pointer' }}>
            <path
              fill="none"
              stroke="#ee5858"
              strokeLinecap="round"
              strokeWidth={2}
              d="M20 20L4 4m16 0L4 20"></path>
          </svg>
        </Box>
        <Box className="upload">
          <Stack style={{ justifyContent: 'center', height: '100%' }} align="center">
            <label htmlFor="inputFileUpload">
              <div className={'upload_btn'} style={{ cursor: 'pointer', zIndex: 1000 }}>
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

                <Typography variant="label4" color={'inherit'}>
                  Hochladen
                  {uploadLoading && (
                    <CircularProgress size={17} sx={{ color: '#fff', marginLeft: '10px' }} />
                  )}
                </Typography>
              </div>
              <input
                type="file"
                id="inputFileUpload"
                style={{ display: 'none' }}
                // {...getInputProps()}
                onChange={(e) => handleUploadDocumentOnSlot(e)}
              />
            </label>
          </Stack>
        </Box>
        <Box>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width={14}
            height={14}
            viewBox="0 0 24 24"
            style={{ cursor: 'pointer' }}
            onClick={() => removeSlotItem(categoryId, presetId)}>
            <path
              fill="none"
              stroke="#f96b6d"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"></path>
          </svg>
        </Box>
      </Box>
    </Box>
  );
};

export default CustomerDoc;
