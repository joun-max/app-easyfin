import { Stack, Text } from '@mantine/core';
import React, { useEffect } from 'react';
import UploadedFile from '@/views/components/atom/UploadedFile';
import { useParams } from 'next/navigation';
import { toast } from 'react-toastify';
import { getDocumentWithoutSlot } from '@/services/api';
import { useDispatch, useSelector } from 'react-redux';
import { setFetchLoading, setUploadedDocument } from '@/redux/slices/documentSlice';
import { usePrevious } from '@/hooks/usePrevious';

const UploadedDoc = () => {
  // const [documents, setDocuments] = React.useState([]);
  const param = useParams();
  // const [loading, setLoading] = React.useState(true);
  const dispatch = useDispatch();
  const fetchLoading = useSelector((state) => state.document.loading.fetch);
  const documents = useSelector((state) => state.document.uploadedDocument);
  const prevLoading = usePrevious(fetchLoading); // use the custom hookmn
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
      } else {
        toast.error('Case id on route not found');
      }
    } catch (error) {
      toast.error(error?.message || error);
    } finally {
      dispatch(setFetchLoading(false));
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

      <Stack gap={'sm'}>
        {Array.isArray(documents) &&
          documents.map((doc) => {
            return (
              <UploadedFile
                type={doc?.mediaId?.fileType}
                documentName={doc?.mediaId?.name}
                id={doc?._id}
              />
            );
          })}
      </Stack>
    </>
  );
};

export default UploadedDoc;
