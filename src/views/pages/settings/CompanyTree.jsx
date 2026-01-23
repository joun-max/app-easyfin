import React, { useEffect, useState } from 'react';
import HorizontalMindMapFlow from './HorizontalMindMapFlow';
import { companyTreeApi } from '@/services/api/private';
import { Box, CircularProgress, Stack, Typography } from '@mui/material';
import { ReactFlowProvider } from '@xyflow/react';
function CompanyTree() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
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
          {' '}
          <ReactFlowProvider>
            <HorizontalMindMapFlow data={data} />
          </ReactFlowProvider>
          {console.log(data)}
        </Box>
      )}
    </>
  );
}

export default CompanyTree;
