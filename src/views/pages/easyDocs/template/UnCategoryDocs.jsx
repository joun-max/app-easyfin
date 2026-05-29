import { Box, Collapse, Stack, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';
import UploadedFile from '@/views/components/atom/UploadedFile';
import { useParams } from 'next/navigation';
import { toast } from 'react-toastify';
import { getDocumentWithoutSlot, getUncategoryDocument } from '@/services/api';
import { useDispatch, useSelector } from 'react-redux';
import {
  setFetchLoading,
  setPageDocuments,
  setUploadedDocument
} from '@/redux/slices/documentSlice';
import { usePrevious } from '@/hooks/usePrevious';
import { useClickOutside } from '@mantine/hooks';
import UncatUploadedFiles from '../molecules/UncatUploadedFiles';

const UnCategoryDocs = ({ setActiveCustomerSlotItem }) => {
  // const [documents, setDocuments] = React.useState([]);
  const param = useParams();

  // const [loading, setLoading] = React.useState(true);
  const dispatch = useDispatch();
  const fetchLoading = useSelector((state) => state.document.loading.fetch);
  const documents = useSelector((state) => state.document.uploadedDocument);
  const prevLoading = usePrevious(fetchLoading); // use the custom hookmn
  const [activeDoc, setActiveDoc] = useState(null);
  const [open, setOpen] = useState(false);
  const ref = useClickOutside(() => {
    (setActiveDoc(null), ['mouseup', 'touchend']);
    // dispatch(setPageDocuments([]));
  });
  const fetchDocument = async () => {
    dispatch(setFetchLoading(true));
    try {
      if (param?.id) {
        let res = await getDocumentWithoutSlot(param?.id);
        if (res && res?.data?.success) {
          // setDocuments(res?.data?.data);
          dispatch(setUploadedDocument(res?.data?.data));
          // useDispatch(setFetchLoading(false));
        } else {
          toast.error(res?.data?.error?.message || 'Failed to fetch documents');
        }
      }
    } catch (error) {
      toast.error(error?.message || error);
    }
  };

  const getDocumemtPage = async (id) => {
    let pages;
    // dispatch(setFetchLoading(true));
    setActiveDoc(id);
    try {
      let response = await getUncategoryDocument(id, param?.id);

      if (response && response?.data?.success) {
        setActiveCustomerSlotItem(null);
        dispatch(setPageDocuments(response?.data?.data?.documentByIds));

        // setDocumentById(response?.data?.data?.documentByIds);
      } else {
        toast.error(response?.data?.error?.message || 'Failed to fetch catalog');
      }
    } catch (error) {
      toast.error(error?.message || error);
    }
  };

  useEffect(() => {
    if (!prevLoading) {
      fetchDocument();
    }
  }, [fetchLoading]);
  useEffect(() => {
    fetchDocument();
  }, []);

  return (
    <>
      <Stack
        direction={'row'}
        sx={{ cursor: 'pointer' }}
        onClick={() => setOpen((prev) => !prev)}
        alignItems={'center'}
        pr={3}>
        <Box>
          <Stack direction={'row'} gap={2} alignItems={'center'}>
            <Box>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={10}
                height={10}
                viewBox="0 0 24 24"
                style={open ? { transform: 'rotate(270deg)' } : { transform: 'rotate(90deg)' }}>
                <path
                  fill="rgb(189, 189, 189)"
                  d="M4.8 21.57L7.222 24L19.2 12L7.222 0L4.8 2.43L14.347 12z"></path>
              </svg>
            </Box>
            <Box>
              <Typography className="uncta_title">Nicht kategorisiert</Typography>
            </Box>
          </Stack>
        </Box>
        <Box ml="auto">
          {Array.isArray(documents) && documents.length === 0 ? (
            <Typography className="uncta_title" sx={{ textTransform: 'lowercase !important' }}>
              Leer
            </Typography>
          ) : (
            <Typography className="uncta_title" sx={{ textTransform: 'lowercase !important' }}>
              {Array.isArray(documents) && documents.length}
            </Typography>
          )}
        </Box>
      </Stack>
      <Collapse in={open}>
        <Stack gap={'2'} ref={ref} px={2}>
          {Array.isArray(documents) &&
            documents.map((doc) => {
              return (
                <UncatUploadedFiles
                  key={doc?._id}
                  type={doc?.mediaId?.fileType}
                  documentName={doc?.mediaId?.name}
                  id={doc?._id}
                  clickHandler={getDocumemtPage}
                  activeDoc={activeDoc}
                  ref={ref}
                />
              );
            })}
        </Stack>
      </Collapse>
    </>
  );
};

export default UnCategoryDocs;
