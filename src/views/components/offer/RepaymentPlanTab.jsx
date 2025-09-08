import { repaymentOfferApi } from '@/services/api/private';
import {
  Skeleton,
  Stack,
  Box,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Typography
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import AccordianComp from '@/views/components/AccordianComp';
import ErrorBoundary from '@/services/ErrorBoundary';
import { calculateTotals, getTitle, splitRepaymentPlan } from '@/utils/hepler';
import moment from 'moment';
import { FormatNumber } from '@/utils/Formator';
import configs from '@/configs/config';
import Image from 'next/image';

function RepaymentPlanTab({ repaymentPlan, loading, activeOffer }) {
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
            let total = calculateTotals(item?.zahlungen);
            let activeLoan =
              activeOffer && activeOffer?.darlehen.find((loan) => loan.id === item?.identifier)
                ? activeOffer?.darlehen.find((loan) => loan.id === item?.identifier)
                : activeOffer && activeOffer?.bausparAngebote
                  ? activeOffer?.bausparAngebote.find((bausp) => bausp?.id === item?.identifier)
                  : undefined;
            let { group1, group2, group3 } = splitRepaymentPlan(
              item?.zahlungen,
              item?.zahlungen[0]?.datum
            );
            console.log(activeLoan);
            return (
              <AccordianComp
                by={'boolean'}
                expanded={expanded === `panel${index + 1}`}
                handleChange={handleChange}
                id={`panel${index + 1}`}
                header={
                  activeLoan ? (
                    <Stack
                      sx={{ cursor: 'pointer' }}
                      direction={'row'}
                      alignItems={'center'}
                      gap={2}
                      data-productProviderId={activeLoan?.produktAnbieter?.produktAnbieterId}>
                      <Box flexShrink={0}>
                        <Box sx={{ borderRadius: '8px', boxShadow: 4 }}>
                          <Image
                            src={
                              activeLoan?.produktAnbieter?._links?.logo?.href ??
                              activeLoan?.bausparkasse?._links?.logo?.href
                            }
                            width={20}
                            height={20}
                            //   sx={{ width: '100%', height: 'auto' }}
                            alt={`${activeLoan?.produktAnbieter?.produktAnbieterId}`}
                          />
                        </Box>
                      </Box>
                      <Box>
                        <Typography
                          as="p"
                          variant="label1"
                          color={'#fff'}
                          sx={{
                            width: 270,
                            overflow: 'hidden',
                            whiteSpace: 'nowrap',
                            textOverflow: 'ellipsis'
                          }}>
                          {activeLoan?.produktAnbieter?.name ?? activeLoan?.bausparkasse?.name}
                        </Typography>
                      </Box>
                    </Stack>
                  ) : (
                    <Typography as="p" variant="label1" color={'#fff'}>
                      Tilgungspläne {index + 1}
                    </Typography>
                  )
                }>
                <ErrorBoundary>
                  <Box mb={4}>
                    <Typography as="h6" variant="h6" mb={3}>
                      Tilgungsplan monatlich
                    </Typography>
                    <GroupTable data={group1} />
                  </Box>
                  <Box mb={4}>
                    <Typography as="h6" variant="h6" mb={3}>
                      Tilgungsplan jährlich
                    </Typography>
                    <GroupTable data={group2} />
                  </Box>
                  <Box mb={4}>
                    <Typography as="h6" variant="h6" mb={3}>
                      Tilgungsplan monatlich
                    </Typography>
                    <GroupTable data={group3} />
                  </Box>
                  <Box mb={4}>
                    <Typography as="h6" variant="h6" mb={3}>
                      Summe über die gesamte Laufzeit
                    </Typography>
                    <GroupTable data={[{ ...total, datum: undefined, saldo: undefined }]} />
                  </Box>
                </ErrorBoundary>
              </AccordianComp>
            );
          })}
        </>
      )}
    </>
  );
}

export default RepaymentPlanTab;

const GroupTable = ({ data }) => {
  return (
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell as="th">Datum</TableCell>
            <TableCell as="th">Saldo</TableCell>
            <TableCell as="th">Zahlung</TableCell>
            <TableCell as="th">Zinsen</TableCell>
            <TableCell as="th">Tilgung(+) / Belastung(-)</TableCell>
            <TableCell as="th">Gebühren</TableCell>
            <TableCell as="th">Kontoführungsgebühr</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {data.map((item, index) => (
            <TableRow key={`${item?.datum}_${index}`}>
              <TableCell as="td">
                <Typography as="p" variant="label4">
                  {item?.datum && moment(item?.datum).format('DD.MM.YYYY')}
                </Typography>
              </TableCell>
              <TableCell as="td">
                {item?.saldo && (
                  <Typography as="p" variant="label4">
                    {FormatNumber(item?.saldo)} {configs.currency}
                  </Typography>
                )}
              </TableCell>
              <TableCell as="td">
                <Typography as="p" variant="label4">
                  {FormatNumber(item?.zahlung)} {configs.currency}
                </Typography>
              </TableCell>
              <TableCell as="td">
                <Typography as="p" variant="label4">
                  {FormatNumber(item?.zinsen)} {configs.currency}
                </Typography>
              </TableCell>
              <TableCell as="td">
                <Typography as="p" variant="label4">
                  {FormatNumber(item?.tilgung)} {configs.currency}
                </Typography>
              </TableCell>
              <TableCell as="td">
                <Typography as="p" variant="label4">
                  {FormatNumber(item?.laufendeGebuehr)} {configs.currency}
                </Typography>
              </TableCell>
              <TableCell as="td">
                <Typography as="p" variant="label4">
                  {FormatNumber(item?.kontofuehrungsGebuehr)} {configs.currency}
                </Typography>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};
