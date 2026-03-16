import { Stack, Text } from '@mantine/core';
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

const UploadedDoc = () => {
  // const [documents, setDocuments] = React.useState([]);
  const param = useParams();

  // const [loading, setLoading] = React.useState(true);
  const dispatch = useDispatch();
  const fetchLoading = useSelector((state) => state.document.loading.fetch);
  const documents = useSelector((state) => state.document.uploadedDocument);
  const prevLoading = usePrevious(fetchLoading); // use the custom hookmn
  const [activeDoc, setActiveDoc] = useState(null);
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
    // dispath(setFetchLoading(true));
    setActiveDoc(id);
    try {
      let response = await getUncategoryDocument(id, param?.id);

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
      <Text size="sm" fw={500}>
        Dokumenteneingang
      </Text>

      <Stack gap={'sm'} ref={ref}>
        {Array.isArray(documents) &&
          documents.map((doc) => {
            return (
              <UploadedFile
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
    </>
  );
};

export default UploadedDoc;
