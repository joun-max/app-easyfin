import React, { useEffect, useState } from 'react';
import HorizontalMindMapFlow from './HorizontalMindMapFlow';
import { companyTreeApi } from '@/services/api/private';
import { Box, CircularProgress, Stack, Typography } from '@mui/material';
import { ReactFlowProvider } from '@xyflow/react';
import MuiTreeMapFlow from './MuiTreeMapFow';
import { useAuth } from '@/hooks/useAuth';
function CompanyTree() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const getTreeData = async () => {
    try {
      let res = await companyTreeApi();
      if (res && res.success) {
        setData(res?.data);
      }
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getTreeData();
  }, []);

  return (
    <>
      <Typography as="p" mb={2} variant="h6">
        Company Tree
      </Typography>

      {loading ? (
        <Stack
          direction={'row'}
          alignItems={'center'}
          justifyContent={'center'}
          width={'100%'}
          mt={'2rem'}>
          <CircularProgress />
        </Stack>
      ) : (
        <Box position={'relative'}>
          <MuiTreeMapFlow tree={data} loggedId={user?.roleId} loggerUser={user?.role} />
          {/* <ReactFlowProvider>
            <HorizontalMindMapFlow data={data} />
          </ReactFlowProvider> */}
        </Box>
      )}
    </>
  );
}

export default CompanyTree;
