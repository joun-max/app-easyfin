'use client';
import { Button, Flex, Text } from '@mantine/core';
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
import SideList from './documetPreview/SideList';
import GridList from './documetPreview/GridList';
import { useDroppable } from '@dnd-kit/core';
import {
  deleteSlotDocumentPage,
  rotateDocumentPage,
  uploadRotatedImage,
  uploadSlotDocumentApi
} from '@/services/api';
import { toast } from 'react-toastify';
import { Backdrop, CircularProgress } from '@mui/material';
import { useDispatch } from 'react-redux';
import { setFetchLoading } from '@/redux/slices/documentSlice';
import { useClickOutside } from '@mantine/hooks';

const DocumentPreview = ({
  documents,
  activeDocument,
  setActiveDocument,
  activeCustomeSlotItem,
  setCustomerDocumentList
}) => {
  const [loading, setLoading] = useState(false);
  const [singleLoading, setSingleLoading] = useState(null);
  const [isDocument, setIsDocument] = useState(false);
  const [gridColumns, setGridColumns] = useState(6);
  const [pageWidth, setPageWidth] = useState(100);
  const [rotateAngle, setRotateAngle] = useState({});
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [files, setFiles] = useState([]);
  const { getRootProps, getInputProps, acceptedFiles } = useDropzone();
  const dispatch = useDispatch();
  const outClickRef = useClickOutside(() => clickAwayHandler());

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingFile(true);
  };

  const removePage = async () => {
    if (!activeDocument) return false;
    try {
      let res = await deleteSlotDocumentPage(activeDocument?._id);

      if (res && res?.data?.success && !res?.data?.error) {
        setCustomerDocumentList((prev) => {
          return prev.map((list) => ({
            ...list,
            documentSlot:
              list?.documentSlot &&
              list.documentSlot.map((slot) => ({
                ...slot,
                documentPages:
                  slot.documentPages &&
                  slot.documentPages.filter((page) => page._id !== activeDocument?._id)
              }))
          }));
        });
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
    setIsDraggingFile(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();

    // Avoid flicker when hovering child elements
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setIsDraggingFile(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDraggingFile(false);

    const files = Array.from(e.dataTransfer.files);
    if (activeCustomeSlotItem) {
      let formData = new FormData();
      formData.append('documentCaseId', files[0]);

      uploadSlotDocument(formData);
    }
    // process files
  };

  const uploadSlotDocument = async (formData) => {
    try {
      setLoading(true);
      let res = await uploadSlotDocumentApi(
        activeCustomeSlotItem?.documentSlot?.caseId,
        activeCustomeSlotItem?.documentSlot?.id,
        formData
      ); // TODO: dynamic companyid from user logging details

      if (res && res?.data?.success && !res?.data?.error) {
        dispatch(setFetchLoading(true));
        toast.success('Updated successfully');
      } else {
        toast.error(res?.data?.error?.message || 'Failed to upload attachment');
      }
    } catch (error) {
      toast.error(error?.message || error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (documents && Array.isArray(documents) && documents.length > 0) {
      setIsDocument(true);
      setLoading(true);

      setTimeout(() => {
        setLoading(false);
      }, 3000);
    }
  }, [documents]);

  const documentSeclectionHandler = (doc) => {
    setActiveDocument(doc);
  };
  const clickAwayHandler = () => {
    setActiveDocument(null);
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
    }
  };

  useEffect(() => {
    let angle = rotateAngle[activeDocument?.id];
    let imageUrl = activeDocument?.rotationMedia[`_${activeDocument?.rotation}`]?.mediaId?.url;

    if (activeDocument?.rotationMedia[`_${angle}`]?.mediaId?.url) {
      updateRotationHandler(angle);
    } else {
      if (angle) {
        updateRotationHandler(angle);
      }
    }
  }, [rotateAngle]);

  const updateRotationHandler = async (rotateAng) => {
    try {
      let rotation;
      if (rotateAng < 0) {
        rotation = rotateAng - 360;
      } else if (rotateAng > 0) {
        rotateAng = rotateAng;
      } else {
        rotateAng = 0;
      }
      let res = await rotateDocumentPage(activeDocument?.id, {
        rotation: rotateAng
      });
      if (res && res?.data?.success && !res?.data?.error) {
        setActiveDocument(null);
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

  const { setNodeRef: setDropableRef } = useDroppable({
    id: `unCategoried:document`,
    data: {
      type: 'unCategoried:document'
    }
  });

  return (
    <Flex
      ref={outClickRef}
      direction="column"
      className={Styles.file_drop_zone}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}>
      {isDraggingFile && activeCustomeSlotItem && (
        <div className={Styles.overlay}>
          <div className={Styles.drop_button}>
            <Text c="#fff">Datei hochladen</Text>
          </div>
        </div>
      )}
      {isDocument && (
        <>
          <Flex direction="row" className={Styles.document_preview_container}>
            <div className={Styles.doc_pages_of_view}>
              <SortableContext
                items={documents && Array.isArray(documents) && documents.map((doc) => doc?.id)}
                strategy={verticalListSortingStrategy}>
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
              </SortableContext>
            </div>

            <SortableContext
              items={documents && Array.isArray(documents) && documents.map((doc) => doc.id)}
              strategy={rectSortingStrategy}>
              <div
                className={Styles.doc_pages_view}
                style={{
                  gridTemplateColumns: `repeat(${gridColumns}, 1fr)`,
                  gap: '1.5vw 0.5vw'
                }}>
                {isDocument &&
                  documents &&
                  Array.isArray(documents) &&
                  documents.map((doc, index) => {
                    return (
                      <GridList
                        key={doc?.id}
                        doc={doc}
                        loading={loading}
                        singleLoading={singleLoading}
                        activeDocument={activeDocument}
                        rotateAngle={rotateAngle}
                        pageWidth={pageWidth}
                        gridColumns={gridColumns}
                        isDocument={isDocument}
                        index={index}
                        documentSeclectionHandler={documentSeclectionHandler}
                        clickAwayHandler={clickAwayHandler}
                      />
                    );
                  })}
              </div>
            </SortableContext>
          </Flex>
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
          />
        </>
      )}
      {/* <Backdrop open={loading}>
        <CircularProgress />
      </Backdrop> */}
    </Flex>
  );
};

export default DocumentPreview;
