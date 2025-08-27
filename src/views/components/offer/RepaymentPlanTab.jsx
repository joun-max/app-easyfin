import { repaymentOfferApi } from '@/services/api/private';
import { Skeleton, Stack, Box } from '@mui/material';
import React, { useEffect, useState } from 'react';
import AccordianComp from '@/views/components/AccordianComp';
import ErrorBoundary from '@/services/ErrorBoundary';
import { getTitle } from '@/utils/hepler';

function RepaymentPlanTab({ repaymentPlan, loading }) {
  const [expanded, setExpanded] = React.useState('panel1');
  const handleChange = (panel) => (event, newExpanded) => {
    setExpanded(newExpanded ? panel : false);
  };
  return (
    <>
      {console.log(repaymentPlan)}
      {!repaymentPlan && loading && (
        <Stack direction="column" gap={5}>
          <Box>
            <Skeleton variant="rectangular" width={'100%'} height={40} animation="wave" />
            <Stack direction={'column'} gap={2} mt={3}>
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
            </Stack>
          </Box>
          <Box>
            <Skeleton variant="rectangular" width={'100%'} height={40} animation="wave" />
            <Stack direction={'column'} gap={2} mt={3}>
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
            </Stack>
          </Box>
          <Box>
            <Skeleton variant="rectangular" width={'100%'} height={40} animation="wave" />
            <Stack direction={'column'} gap={2} mt={3}>
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
            </Stack>
          </Box>
        </Stack>
      )}

      {repaymentPlan && !loading && (
        <>
          {repaymentPlan?.zahlungsplaene.map((item, index) => {
            return (
              <AccordianComp
                by={'boolean'}
                expanded={expanded === `panel${index + 1}`}
                handleChange={handleChange}
                id={`panel${index + 1}`}
                header={getTitle()}>
                <ErrorBoundary></ErrorBoundary>
              </AccordianComp>
            );
          })}
        </>
      )}
    </>
  );
}

export default RepaymentPlanTab;
