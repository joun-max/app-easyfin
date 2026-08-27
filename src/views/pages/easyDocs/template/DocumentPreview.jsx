'use client';
// import { Button, Flex, Stack, Text } from '@mantine/core';
import React, { useEffect, useState } from 'react';
import Styles from '@/styles/pages/main.module.css';
import { useDropzone } from 'react-dropzone';
import FloatingAction from '@/views/components/atom/FloatingAction';
import ScrollTo from 'react-scroll-into-view';
// import Image from "next/image";
import {
  SortableContext,
  verticalListSortingStrategy,
  rectSortingStrategy
} from '@dnd-kit/sortable';

import { useDroppable } from '@dnd-kit/core';
import {
  deleteSlotDocumentPage,
  downloadPageApi,
  rotateDocumentPage,
  uploadFileToCaseId,
  uploadRotatedImage,
  uploadSlotDocumentApi
} from '@/services/api';
import { toast } from 'react-toastify';
import {
  Backdrop,
  Box,
  CircularProgress,
  ClickAwayListener,
  Stack,
  Typography
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { setFetchLoading, setPageDocuments, setUploadLoading } from '@/redux/slices/documentSlice';
import { useRouter } from 'next/router';
import configs from '@/configs/config';
import { useAuth } from '@/hooks/useAuth';
import { generateSignedUrl, uploadViaSignedUrl } from '@/services/api/private';

import SideList from '../molecules/SideList';
import GridList from '../molecules/GridList';

const DocumentPreview = ({
  // documents,
  activeDocument,
  setActiveDocument,
  activeCustomerSlotItem,
  setCustomerDocumentList
}) => {
  const { user } = useAuth();
  const router = useRouter();
  const { id } = router.query;
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [singleLoading, setSingleLoading] = useState(null);
  const [isDocument, setIsDocument] = useState(false);
  const [gridColumns, setGridColumns] = useState(1);
  const [pageWidth, setPageWidth] = useState(100);
  const [rotateAngle, setRotateAngle] = useState({});
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [files, setFiles] = useState([]);
  const { getRootProps, getInputProps, acceptedFiles } = useDropzone();
  const [callRotation, setCallRotation] = useState(false);
  const dispatch = useDispatch();
  const documents = useSelector((state) => state.document.pageDocuments);
  const uploadLoading = useSelector((state) => state.document.loading.upload);
  const [downloadLoading, setDownloadLoading] = useState(false);
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const isFile = e.dataTransfer?.types?.includes && event.dataTransfer.types.includes('Files');

    if (isFile) {
      setIsDraggingFile(true);
    }
  };

  useEffect(() => {
    if (documents && Array.isArray(documents)) {
      documents.map((document) => {
        setRotateAngle((prev) => ({ ...prev, [document?.id]: document?.rotation }));
      });
    }
  }, [documents]);

  const removePage = async () => {
    if (!activeDocument) return false;
    try {
      let res = await deleteSlotDocumentPage(activeDocument?._id);

      if (res && res?.data?.success && !res?.data?.error) {
        dispatch(setFetchLoading(true));
        toast.success('Deleted successfully');
      } else {
        toast.error(res?.data?.error?.message || 'Failed to upload attachment');
      }
    } catch (error) {
      toast.error(error?.message || error);
    }
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const isFile = e.dataTransfer?.types?.includes && event.dataTransfer.types.includes('Files');

    if (isFile) {
      setIsDraggingFile(true);
    }
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();

    setIsDraggingFile(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDraggingFile(false);
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setIsDraggingFile(true);
    }
    const files = Array.from(e.dataTransfer.files);

    if (!['image/jpg', 'image/jpeg', 'image/png', 'application/pdf'].includes(files[0].type)) {
      toast.error("Unsupported file (only accepts 'jpg','jpeg','png','pdf')");
    }

    if (files[0].size > configs.maxFileSizeInKB) {
      toast.error('File size is too large. max size 25MB');
      return false;
    }

    if (activeCustomerSlotItem && files && files.length > 0) {
      setIsDraggingFile(false);
      uploadSlotDocument(files[0]);
    }
    if (!activeCustomerSlotItem && files && files.length > 0) {
      let formData = new FormData();

      setIsDraggingFile(false);
      uploadToCase(files[0]);
    }
    setIsDraggingFile(false);
    // process files
  };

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
    dispatch(setUploadLoading(true));
    try {
      if (!activeCustomerSlotItem) {
        return false;
      }
      setLoading(true);

      let key = `media/${user?.roleData?.companyId}/cases/${id}/document/${Date.now().toString()}`;
      let contentType = formData?.type;
      let type = 'BANK_DOCUMENT';

      let resUrl = await generateSignedUrl({
        key,
        contentType,
        type,
        caseId: id
      });

      if (resUrl && resUrl.success && resUrl?.data) {
        let upload = await uploadViaSignedUrl({
          file: formData,
          contentType: contentType,
          url: resUrl?.data?.signedUrl
        });

        if (upload && upload?.status === 200) {
          let res = await uploadSlotDocumentApi(
            activeCustomerSlotItem?.documentSlot?.caseId,
            activeCustomerSlotItem?.documentSlot?.id,
            {
              name: formData.name,
              path: resUrl?.data?.key,
              fileSize: formData.size,
              fileType: formData?.type
            }
          );
          if (res && res?.data?.success) {
            setIsDocument(false);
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
      setIsDraggingFile(false);
      dispatch(setUploadLoading(false));
    }
  };

  const uploadToCase = async (formData) => {
    try {
      setLoading(true);

      let key = `media/${user?.roleData?.companyId}/cases/${id}/document/${Date.now().toString()}`;
      let contentType = formData?.type;
      let type = 'BANK_DOCUMENT';

      let resUrl = await generateSignedUrl({
        key,
        contentType,
        type,
        caseId: id
      });

      if (resUrl && resUrl.success && resUrl?.data) {
        let upload = await uploadViaSignedUrl({
          file: formData,
          contentType: contentType,
          url: resUrl?.data?.signedUrl
        });

        if (upload && upload?.status === 200) {
          let res = await uploadFileToCaseId(id, {
            name: formData.name,
            path: resUrl?.data?.key,
            fileSize: formData.size,
            fileType: formData?.type
          });
          if (res && res?.data?.success) {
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
      toast.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (documents && Array.isArray(documents) && documents.length > 0) {
      setIsDocument(true);
      // setLoading(true);

      // setTimeout(() => {
      //   setLoading(false);
      // }, 3000);
    } else {
      setIsDocument(false);
    }
  }, [documents]);

  const documentSeclectionHandler = (doc) => {
    setActiveDocument(doc);
  };
  const handleClickAway = () => {
    setActiveDocument(null);
  };

  const downloadDocuments = async (e) => {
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

  const handleIncreament = () => {
    if (gridColumns !== 1) {
      setGridColumns((prev) => prev - 1);
    } else {
      if (pageWidth <= 150) {
        setPageWidth((prev) => prev + 10);
      }
    }
  };
  const handleDecrement = () => {
    if (pageWidth !== 100) {
      setPageWidth((prev) => prev - 10);
    } else {
      if (gridColumns !== 6) {
        setGridColumns((prev) => prev + 1);
      }
    }
  };

  const handleRotateToRight = () => {
    if (activeDocument) {
      setSingleLoading(activeDocument?.id);
      // setTimeout(() => {

      setRotateAngle((prev) => {
        if (prev[activeDocument?.id] === 270) {
          return { ...prev, [activeDocument?.id]: 0 };
          0;
        } else {
          return {
            ...prev,
            [activeDocument?.id]: (prev[activeDocument?.id] || 0) + 90
          };
        }
      });
      setCallRotation((prev) => !prev);
      // }, [3000]);
    }
  };
  const handleRotateToLeft = () => {
    if (activeDocument) {
      setSingleLoading(activeDocument?.id);

      setRotateAngle((prev) => {
        if (prev[activeDocument?.id] === 90) {
          return { ...prev, [activeDocument?.id]: 360 };
        } else {
          return {
            ...prev,
            [activeDocument?.id]: (prev[activeDocument?.id] || 0) - 90
          };
        }
      });
      setCallRotation((prev) => !prev);
    }
  };

  useEffect(() => {
    let angle = rotateAngle[activeDocument?.id];

    if (angle || angle === 0) {
      let sentAngle;
      if (angle < 0) {
        sentAngle = angle + 360;
      } else if (angle > 0 && angle < 360) {
        sentAngle = angle;
      } else if (angle === 360) {
        sentAngle = 0;
      } else {
        sentAngle = 0;
      }
      const timeout = setTimeout(() => {
        updateRotationHandler(sentAngle);
      }, 50); // ← short delay avoids race conditions

      return () => clearTimeout(timeout);
    }
  }, [callRotation]);

  const updateRotationHandler = async (rotateAng) => {
    setSingleLoading(activeDocument?.id);
    try {
      let res = await rotateDocumentPage(activeDocument?.id, {
        rotation: rotateAng
      });
      if (res && res?.data?.success && !res?.data?.error) {
        // setActiveDocument(null);
        let newDoc = res?.data?.data;

        // let newPages = documents.map((item) => (item._id === newDoc?._id ? newDoc : item));
        let newPages = documents.map((item) => {
          if (item._id === newDoc?._id) return { ...item, ...newDoc };
          return item;
        });

        dispatch(setPageDocuments(newPages));
        // dispatch(setFetchLoading(true));
        // logic if any this needed
      } else {
        toast.error(res?.data?.error?.message || 'Failed to fetch catalog');
      }
    } catch (error) {
      toast.error(error?.message || 'An error occurred while fetching catalog');
    } finally {
      setSingleLoading(null);
    }
  };

  return (
    <Stack
      direction="column"
      className={Styles.file_drop_zone}
      // onDrop={handleDrop}
      // onDragOver={handleDragOver}
      // onDragEnter={handleDragEnter}
      // onDragLeave={handleDragLeave}
    >
      {/* {isDraggingFile && (
        <div className={Styles.overlay}>
          <div className={Styles.drop_button}>
            <Typography as="p" color="#fff" variant="subtitle1">
              Datei hochladen{' '}
            </Typography>
          </div>
        </div>
      )} */}

      <ClickAwayListener onClickAway={handleClickAway}>
        <Box>
          {!isDocument && activeCustomerSlotItem && (
            <Stack style={{ justifyContent: 'center', height: '100%' }} align="center">
              <label htmlFor="inputFileUpload">
                <div
                  className={Styles.drop_button_visible}
                  style={{ cursor: 'pointer', zIndex: 1000 }}>
                  <Typography as="p" color="#fff" variant="subtitle1">
                    Datei hochladen{' '}
                    {uploadLoading && (
                      <CircularProgress size={17} sx={{ color: '#fff', marginLeft: '10px' }} />
                    )}
                  </Typography>
                </div>
                <input
                  type="file"
                  id="inputFileUpload"
                  style={{ display: 'none' }}
                  {...getInputProps()}
                  onChange={handleUploadDocumentOnSlot}
                />
              </label>
            </Stack>
          )}

          {isDocument && (
            <>
              <Stack direction="row" className={Styles.document_preview_container}>
                <div
                  className={Styles.doc_pages_of_view}
                  style={{
                    height: '65vh',
                    overflowY: 'auto'
                  }}>
                  {/* <SortableContext
                    items={documents && Array.isArray(documents) && documents.map((doc) => doc?.id)}
                    strategy={verticalListSortingStrategy}> */}
                  {isDocument &&
                    documents &&
                    Array.isArray(documents) &&
                    documents.map((doc, index) => {
                      return (
                        <SideList
                          key={doc?.id}
                          doc={doc}
                          loading={loading}
                          isDocument={isDocument}
                          index={index}
                          totalDoc={documents.length}
                        />
                      );
                    })}
                  {/* </SortableContext> */}
                </div>

                <SortableContext
                  items={documents && Array.isArray(documents) && documents.map((doc) => doc.id)}
                  strategy={rectSortingStrategy}>
                  <div
                    className={Styles.doc_pages_view}
                    style={{
                      gridTemplateColumns: `repeat(${gridColumns}, 1fr)`,
                      gap: '1.5vw 0.5vw',
                      height: '65vh',
                      overflowY: 'auto'
                    }}>
                    {isDocument &&
                      documents &&
                      Array.isArray(documents) &&
                      documents.map((doc, index) => {
                        return (
                          <GridList
                            key={doc?.mediaId?.id}
                            doc={doc}
                            loading={loading}
                            singleLoading={singleLoading}
                            activeDocument={activeDocument}
                            setActiveDocument={setActiveDocument}
                            rotateAngle={rotateAngle}
                            pageWidth={pageWidth}
                            gridColumns={gridColumns}
                            isDocument={isDocument}
                            index={index}
                            documentSeclectionHandler={documentSeclectionHandler}
                          />
                        );
                      })}
                  </div>
                </SortableContext>
              </Stack>
              {isDocument && documents && Array.isArray(documents) && documents.length > 0 && (
                <FloatingAction
                  handleIncreament={handleIncreament}
                  handleDecrement={handleDecrement}
                  handleRotateToLeft={handleRotateToLeft}
                  handleRotateToRight={handleRotateToRight}
                  activeDocument={activeDocument}
                  pageWidth={pageWidth}
                  gridColumns={gridColumns}
                  rotateAngle={rotateAngle}
                  deleteAction={removePage}
                  downloadLoading={downloadLoading}
                  downloadPage={downloadDocuments}
                />
              )}
            </>
          )}
          {/* <Backdrop open={loading}>
        <CircularProgress />
      </Backdrop> */}
        </Box>
      </ClickAwayListener>
    </Stack>
  );
};

export default DocumentPreview;
