import Translations from '@/layouts/components/Translations';
import { massImportApi } from '@/services/api/private/Intigrations';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import BulkImport from '@/views/components/Intigrations/europace/BulkImport';
import BulkimportTable from '@/views/components/Intigrations/europace/BulkimportTable';
import ModalHeader from '@/views/components/molecules/ModalHeader';
import { Icon } from '@iconify/react';
import { Box, Button, Stack, Typography } from '@mui/material';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';

function Index() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const { id, name } = router.query;
  const [bulkImportOpen, setBulkImportOpen] = useState(false);
  const [reload, setReload] = useState(false);
  const [options, setOptions] = useState(null);
  const [bulkData, setBulkData] = useState([]);
  const [pageCache, setPageCache] = useState({});
  const [page, setPage] = useState(0);
  const [tableLoading, setTableLoading] = useState(false);
  const [rowStatus, setRowStatus] = useState({});
  const handleBulkImportOpen = () => {
    setBulkImportOpen(true);
  };
  const handleBulkImportClose = () => {
    setBulkImportOpen(false);
  };

  const getBulkImportData = async (values) => {
    setTableLoading(true);

    try {
      const res = await massImportApi(id, values);

      if (res?.success) {
        const pageNumber = values.page || 0;

        setPageCache((prev) => ({
          ...prev,
          [pageNumber]: res.data
        }));

        setOptions(values);
        setBulkData(res.data);
        setPage(pageNumber);
      }
    } catch (error) {
      toast.error(error?.message || 'Something went wrong');
    } finally {
      setTableLoading(false);
    }
  };

  useEffect(() => {
    getBulkImportData({
      sort: 'absteigend',
      limit: 10
    });
  }, []);

  useEffect(() => {
    setPageCache({});
    setPage(0);
  }, [reload]);

  const navigationHandler = async (action) => {
    let pageCount = page;

    if (action === 'next') pageCount++;
    if (action === 'prev') pageCount--;

    if (pageCache[pageCount]) {
      setPage(pageCount);
      setBulkData(pageCache[pageCount]);
      return;
    }

    setTableLoading(true);

    try {
      const res = await massImportApi(id, { ...options, page: pageCount });

      if (res?.success) {
        setPageCache((prev) => ({
          ...prev,
          [pageCount]: res.data
        }));

        setPage(pageCount);
        setBulkData(res.data);
      }
    } catch (error) {
      toast.error(error?.message || 'Something went wrong');
    } finally {
      setTableLoading(false);
    }
  };

  return (
    <>
      <Stack direction={'row'} alignItems={'center'} justifyContent={'space-between'} gap={2}>
        <Typography as="h4" variant="h5">
          {name || 'EP2 Integration'}
        </Typography>
        <Button variant="outlined" color="secondary" onClick={() => router.back()}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width={20}
            height={20}
            viewBox="0 0 24 24"
            style={{ marginRight: '8px' }}>
            <path
              fill="currentColor"
              d="M19 11H7.83l4.88-4.88c.39-.39.39-1.03 0-1.42a.996.996 0 0 0-1.41 0l-6.59 6.59a.996.996 0 0 0 0 1.41l6.59 6.59a.996.996 0 1 0 1.41-1.41L7.83 13H19c.55 0 1-.45 1-1s-.45-1-1-1"></path>
          </svg>
          <Translations text={'COMMON.BACK'} />
        </Button>
      </Stack>
      <Stack mt={4} direction={'row'} alignItems={'center'} onClick={handleBulkImportOpen}>
        <Box ml="auto">
          <Button variant="contained" color="primary" onClick={() => {}}>
            <Icon
              icon="hugeicons:database-import"
              width="20"
              height="20"
              style={{ marginRight: '8px' }}
            />
            Import Filter
          </Button>
        </Box>
      </Stack>

      <Box mt={4}>
        <BulkimportTable
          options={options}
          data={bulkData}
          integrationId={id}
          page={page}
          setPage={setPage}
          navigationHandler={navigationHandler}
          tableLoading={tableLoading}
          rowStatus={rowStatus}
          setRowStatus={setRowStatus}
        />
      </Box>

      <MuiDrawer open={bulkImportOpen} onClose={handleBulkImportClose}>
        <ModalHeader title={<Translations text="BULK_IMPORT" />} close={handleBulkImportClose} />
        <Box p={4}>
          <BulkImport
            close={handleBulkImportClose}
            integrations={{ id, name }}
            reload={reload}
            setReload={setReload}
            setOptions={setOptions}
            setBulkData={setBulkData}
          />
        </Box>
      </MuiDrawer>
      <ToastContainer position="bottom-left" />
    </>
  );
}

export default Index;
