'use client';

import React, { useEffect, useState } from 'react';
import Styles from '@/styles/pages/main.module.css';

import { getArchiveDocuments, restoreDocuments } from '@/services/api';
import { toast } from 'react-toastify';

import { useDispatch, useSelector } from 'react-redux';
import { setArchievDocuments, setFetchLoading } from '@/redux/slices/documentSlice';
import { useRouter } from 'next/router';
import { Stack, Button, Typography, Box } from '@mui/material';
import SideList from '../molecules/archivePreview/SideList';
import GridList from '../molecules/archivePreview/GridList';
import FloatingAction from '../molecules/archivePreview/FloatingAction';

const Archive = () => {
  const router = useRouter();
  const { id } = router.query;
  const [loading, setLoading] = useState(false);
  const [singleLoading, setSingleLoading] = useState(null);
  const [isDocument, setIsDocument] = useState(false);
  const [gridColumns, setGridColumns] = useState(4);
  const [pageWidth, setPageWidth] = useState(100);
  const [rotateAngle, setRotateAngle] = useState({});
  const [documents, setDocuments] = useState([]);
  const [activePages, setActivePages] = useState([]);
  const effectRan = React.useRef(false);
  const dispatch = useDispatch();
  const archiveDocuments = useSelector((state) => state.document.archiveDocuments);

  useEffect(() => {
    if (documents && Array.isArray(documents)) {
      documents.map((document) => {
        setRotateAngle((prev) => ({ ...prev, [document?.id]: document?.rotation }));
      });
    }
  }, [documents]);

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
    setActivePages((prev) => {
      if (prev.includes(doc?._id)) {
        // remove
        return prev.filter((id) => id !== doc?._id);
      } else {
        // add
        return [...prev, doc?._id];
      }
    });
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

  const getArchiveDcouments = async () => {
    try {
      let res = await getArchiveDocuments(id);

      if (res && res.data?.success) {
        setDocuments(res?.data?.data);
        dispatch(setArchievDocuments(res?.data?.data));
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (effectRan.current === false) {
      getArchiveDcouments();
      effectRan.current = true;
    }
  }, []);

  useEffect(() => {
    if (archiveDocuments && Array.isArray(archiveDocuments) && archiveDocuments.length === 0) {
      setDocuments([]);
    }
  }, [archiveDocuments]);

  const removePage = () => {};
  const restorePages = async () => {
    if (!activePages) return false;
    if (activePages && Array.isArray(activePages) && activePages.length === 0) return false;
    try {
      let res = await restoreDocuments(id, activePages);
      if (res && res?.data?.success) {
        dispatch(setFetchLoading(true));
        getArchiveDcouments();
        toast.success('Document restored successfully');
      }
    } catch (error) {
      console.log(error);
    }
  };

  const selectAll = () => {
    setActivePages(documents.map((item) => item?._id));
  };
  const deselectAll = () => {
    setActivePages([]);
  };

  return (
    <Stack direction="column" className={Styles.file_drop_zone}>
      {isDocument && (
        <>
          {documents && Array.isArray(documents) && documents.length > 1 && (
            <Stack direction={'row'} justifyContent={'end'} gap={3}>
              <Box>
                {activePages && Array.isArray(activePages) && activePages.length > 0 && (
                  <Stack direction={'row'} gap={3} alignItems={'center'}>
                    <Typography as="p" variant="subtitle2">
                      Select ({activePages.length})
                    </Typography>
                    <Button variant="outlined" size="small" onClick={deselectAll} color="warning">
                      Alle abwählen
                    </Button>
                  </Stack>
                )}
              </Box>

              <Button variant="outlined" size="small" onClick={selectAll} color="success">
                Alle auswählen
              </Button>
            </Stack>
          )}

          <Stack direction="row" className={Styles.document_preview_container}>
            <div
              className={Styles.doc_pages_of_view}
              style={{
                height: '65vh',
                overflowY: 'auto'
              }}>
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
            </div>

            <div
              className={Styles.doc_pages_view}
              style={{
                gridTemplateColumns: `repeat(${gridColumns}, 1fr)`,
                gap: '.5vw 1vw',
                height: '65vh',
                overflowY: 'auto'
              }}>
              {isDocument &&
                documents &&
                Array.isArray(documents) &&
                documents.map((doc, index) => {
                  return (
                    <>
                      <GridList
                        key={doc?.mediaId?.id}
                        doc={doc}
                        loading={loading}
                        singleLoading={singleLoading}
                        activeDocument={activePages}
                        rotateAngle={rotateAngle}
                        pageWidth={pageWidth}
                        gridColumns={gridColumns}
                        isDocument={isDocument}
                        index={index}
                        documentSeclectionHandler={documentSeclectionHandler}
                      />
                    </>
                  );
                })}
            </div>
          </Stack>

          {isDocument && documents && Array.isArray(documents) && documents.length > 0 && (
            <FloatingAction
              handleIncreament={handleIncreament}
              handleDecrement={handleDecrement}
              activeDocument={activePages}
              pageWidth={pageWidth}
              gridColumns={gridColumns}
              rotateAngle={rotateAngle}
              deleteAction={removePage}
              archive={true}
              restoreHandler={restorePages}
            />
          )}
        </>
      )}
      {/* <Backdrop open={loading}>
        <CircularProgress />
      </Backdrop> */}
    </Stack>
  );
};

export default Archive;
