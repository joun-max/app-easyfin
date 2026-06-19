import React, { useEffect, useState } from 'react';
import { Box, Typography, LinearProgress, Chip, Stack, Skeleton } from '@mui/material';
import Translations from '@/layouts/components/Translations';
import { useDispatch, useSelector } from 'react-redux';
import { setDocListCount } from '@/redux/slices/documentSlice';
import ShareButton from './ShareDoc';
import ErrorBoundary from '@/services/ErrorBoundary';

export default function DocListCount({ customerDocumentList, activeOffer }) {
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [approved, setApproved] = useState(0);
  const [rejected, setRejected] = useState(0);
  const DocListCount = useSelector((state) => state.document.docListCount);
  const dispatch = useDispatch();

  const grouped = (customerDocumentList || []).reduce((acc, item) => {
    acc[item.type] = acc[item.type] || [];
    acc[item.type].push(item);
    return acc;
  }, {});

  useEffect(() => {
    let gTotal = 0;
    let gApproved = 0;
    let gRejected = 0;
    Object.entries(grouped).map(([groupKey, items], i) => {
      const total = items.reduce((sum, item) => sum + (item.documentSlots?.length || 0), 0);

      const approved = items.reduce(
        (sum, item) =>
          sum + (item.documentSlots?.filter((d) => d.status === 'APPROVED').length || 0),
        0
      );
      const rejected = items.reduce(
        (sum, item) =>
          sum + (item.documentSlots?.filter((d) => d.status === 'REJECTED').length || 0),
        0
      );
      gTotal = gTotal + total;
      gApproved = gApproved + approved;
      gRejected = gRejected + rejected;
    });
    dispatch(
      setDocListCount({
        total: gTotal,
        approved: gApproved,
        rejected: gRejected
      })
    );
    setLoading(false);
  }, [customerDocumentList]);

  return (
    <Box mt={2} sx={{ border: '1px solid #c1c1c1', borderRadius: '8px', padding: '12px' }}>
      {/* Top Row */}
      <Stack direction="row" alignItems="center" spacing={1}>
        {loading ? (
          <Skeleton animation="wave" width={'100px'} height={'20px'} />
        ) : (
          <Stack
            direction={'row'}
            justifyContent={'space-between'}
            alignItems={'center'}
            width={'100%'}
            mb={2}>
            <Box>
              <Typography color="text.secondary" fontSize={'12px'}>
                {DocListCount?.approved}/{DocListCount?.total} vollständig
              </Typography>
            </Box>
            <Box>
              <ErrorBoundary>
                <ShareButton
                  customerDocumentList={customerDocumentList}
                  activeOffer={activeOffer}
                />
              </ErrorBoundary>
            </Box>
          </Stack>
        )}
      </Stack>

      {/* Progress Bar */}
      <Box mt={1}>
        <LinearProgress
          variant="determinate"
          value={(DocListCount?.approved / DocListCount?.total) * 100 || 0}
          sx={{
            height: 8,
            borderRadius: 5,
            backgroundColor: '#E5E7EB',
            '& .MuiLinearProgress-bar': {
              backgroundColor: 'rgb(245, 127, 23)',
              borderRadius: 5
            }
          }}
        />
      </Box>

      {/* Bottom Text */}
      {loading ? (
        <Skeleton animation="wave" width={'100px'} height={'20px'} />
      ) : (
        <Typography
          as="p"
          sx={{ mt: 0.5, display: 'block', fontSize: '10px', color: 'rgb(189, 189, 189)' }}>
          {DocListCount?.rejected} fehlende
        </Typography>
      )}
    </Box>
  );
}
