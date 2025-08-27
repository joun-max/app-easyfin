import OfferBlock from '@/views/pages/dashboard/partner/OfferBlock';
import React from 'react';
import { DataGrid } from '@mui/x-data-grid';
import Paper from '@mui/material/Paper';
import ShortUniqueId from 'short-unique-id';
import configs from '@/configs/config';

import {
  Box,
  IconButton,
  Stack,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Tooltip,
  Collapse,
  Grid
} from '@mui/material';
import Image from 'next/image';
import { FormatNumber } from '@/utils/Formator';
import moment from 'moment';
import { saveOffer } from '@/services/api/private';
import { toast } from 'react-toastify';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import EnhanchedTableHeader from '../table/EnhanchedTableHeader';
import { getTitle } from '@/utils/hepler';

const Offers = ({ offers, applicationId, setEp2FilteredOffers, setEp2Offers }) => {
  const uid = new ShortUniqueId();
  const { provisionState } = useAuth();

  const [order, setOrder] = React.useState('asc');
  const [orderBy, setOrderBy] = React.useState('sollZins');
  const [selected, setSelected] = React.useState([]);
  const [page, setPage] = React.useState(0);
  const [dense, setDense] = React.useState(false);
  const [rowsPerPage, setRowsPerPage] = React.useState(5);

  const combinedOffers = offers.map((offer) => {
    let newOffer = offer.ergebnisliste.map((item, index) => {
      ((item['pool'] = offer?.pool),
        (item['ergebnislisteId'] = offer?.ergebnislisteId),
        (item['offerNumber'] = index));
      return item;
    });
    return newOffer;
  });

  let rows =
    Array.isArray(combinedOffers) &&
    combinedOffers
      .flat()
      .map((item) => ({ ...item, id: uid.rnd() + item?.ergebnislisteId }))
      .sort((a, b) => a.sollZins - b.sollZins);

  const selectOffer = async (row) => {
    let offerLinkArray = row?._links?._self?.href.split('/');
    let offerNo = offerLinkArray[offerLinkArray.length - 1];
    let sentData = {
      resultId: row?.ergebnislisteId,
      offerNumber: offerNo,
      integrationId: row?.pool?.id,
      importExportId: row?.pool?.importExportId,
      id: applicationId
    };

    rows.map((item) => (item.id === row?.id ? (item['fav'] = true) : item));

    let res = await saveOffer(sentData);
    if (res && res.success) {
      toast.success('offer selected');
    } else {
      toast.error('Failed to save selected offer');
    }
  };

  let columns = [
    {
      field: 'id',
      headerName: 'S.No',
      disableColumnMenu: true,
      sortable: true,
      width: 80,
      renderCell: (index) => index.api.getRowIndex(index.row.id) + 1
    },
    {
      field: 'pool',
      headerName: 'Pool',
      width: 100,
      renderCell: ({ row }) => {
        return (
          <Stack direction={'column'}>
            <Typography variant="label1" as="p">
              {row?.pool?.label}
            </Typography>
            <Typography variant="label4" as="p" sx={{ fontSize: '12px' }}>
              ({row?.pool?.caseId})
            </Typography>
          </Stack>
        );
      }
    },
    {
      field: 'produktAnbieter',
      headerName: 'Produktanbieter',
      width: 270,
      renderCell: ({ row }) => {
        let offer = row?._links?._self?.href.split('/');
        let offerNumber = offer[offer.length - 1];
        return (
          <Link
            href={`/manage/documents/${applicationId}?integrationId=${row?.pool?.id}&caseId=${row?.pool?.caseId}&offerNumber=${offerNumber}&offerListId=${row?.ergebnislisteId}`}>
            <Stack
              direction={'row'}
              alignItems={'center'}
              gap={2}
              data-productProviderId={row?.produktAnbieter?.produktAnbieterId}>
              <Box flexShrink={0}>
                <Box sx={{ borderRadius: '8px', boxShadow: 4 }}>
                  <Image
                    src={row?.produktAnbieter?._links?.logo?.href}
                    width={20}
                    height={20}
                    //   sx={{ width: '100%', height: 'auto' }}
                    alt={`${row?.produktAnbieter?.produktAnbieterId}`}
                  />
                </Box>
              </Box>
              <Box>
                <Tooltip placement="top" title={row?.produktAnbieter?.name}>
                  <Typography
                    as="p"
                    variant="label2"
                    color={'primary'}
                    sx={{
                      width: 200,
                      overflow: 'hidden',
                      whiteSpace: 'nowrap',
                      textOverflow: 'ellipsis'
                    }}>
                    {row?.produktAnbieter?.name}
                  </Typography>
                </Tooltip>
              </Box>
            </Stack>
          </Link>
        );
      }
    },
    {
      field: 'sollZins',
      headerName: 'Soll / Effektiv',
      width: 125,
      renderCell: ({ row }) => {
        return (
          <Typography variant="label1">
            {FormatNumber(row?.sollZins)} % / {FormatNumber(row?.effektivZins)} %
          </Typography>
        );
      }
    },

    {
      field: 'rateMonatlich',
      headerName: 'rateMonatlich',
      width: 150,
      renderCell: ({ row }) => {
        return <Typography variant="label1">{FormatNumber(row?.rateMonatlich)} €</Typography>;
      }
    },
    provisionState && {
      field: 'provisionKundenbetreuerRelativ',
      headerName: 'Provision',
      width: 150,
      renderCell: ({ row }) => {
        return (
          <Typography variant="label1">
            {FormatNumber(row?.provisionKundenbetreuerRelativ)} %
          </Typography>
        );
      }
    },
    {
      field: 'beleihung',
      headerName: 'Beleihungs-auslauf',
      width: 150,
      renderCell: ({ row }) => {
        return (
          <Typography variant="label1">{FormatNumber(row?.beleihung?.['0']?.auslauf)} %</Typography>
        );
      }
    },
    {
      field: 'darlehensSumme',
      headerName: 'Darlehens-summe',
      width: 150,
      renderCell: ({ row }) => {
        return <Typography variant="label1">{FormatNumber(row?.darlehensSumme)} €</Typography>;
      }
    },
    {
      field: 'annahmeFrist',
      headerName: 'Annahmefrist',
      width: 150,
      renderCell: ({ row }) => {
        return (
          <Typography variant="label1">{moment(row?.annahmeFrist).format('DD.MM.YYYY')}</Typography>
        );
      }
    },

    {
      field: 'action',
      headerName: 'Action',
      width: 100,
      renderCell: ({ row }) => {
        if (row?.fav || row?.gemerktesAngebot) {
          return (
            <IconButton size="small">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={18}
                height={18}
                viewBox="0 0 32 32"
                style={{ color: '#1A83CB' }}>
                <path
                  fill="currentColor"
                  d="m16 2l-4.55 9.22l-10.17 1.47l7.36 7.18L6.9 30l9.1-4.78L25.1 30l-1.74-10.13l7.36-7.17l-10.17-1.48Z"></path>
              </svg>
            </IconButton>
          );
        } else {
          return (
            <IconButton size="small" onClick={() => selectOffer(row)}>
              <svg xmlns="http://www.w3.org/2000/svg" width={18} height={18} viewBox="0 0 32 32">
                <path
                  fill="currentColor"
                  d="m16 6.52l2.76 5.58l.46 1l1 .15l6.16.89l-4.38 4.3l-.75.73l.18 1l1.05 6.13l-5.51-2.89L16 23l-.93.49l-5.51 2.85l1-6.13l.18-1l-.74-.77l-4.42-4.35l6.16-.89l1-.15l.46-1zM16 2l-4.55 9.22l-10.17 1.47l7.36 7.18L6.9 30l9.1-4.78L25.1 30l-1.74-10.13l7.36-7.17l-10.17-1.48Z"></path>
              </svg>
            </IconButton>
          );
        }
      }
    }
  ].filter(Boolean);

  const handleRequestSort = (event, property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  return (
    <>
      <Paper sx={{ height: 800, width: '100%' }}>
        <TableContainer component={Paper}>
          <Table aria-label="collapsible dense table">
            <EnhanchedTableHeader
              headCells={columns}
              order={order}
              orderBy={orderBy}
              onRequestSort={handleRequestSort}
              rowCount={rows.length}
            />
            <TableBody>
              {rows.map((row, index) => (
                <Row row={row} key={row.field} index={index} applicationId={applicationId} />
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
      {/* {offers?.map((offer, index) => {
        return (
          <>
            {offer?.offer?.ergebnisliste && Array.isArray(offer?.offer?.ergebnisliste) && (
              <>
                {offer?.offer?.ergebnisliste.map((item, index) => {
                  return (
                    <OfferBlock offer={item} key={index} index={index} pool={offer?.offer?.pool} />
                  );
                })}
              </>
            )}
          </>
        );
      })} */}
    </>
  );
};

export default Offers;

const Row = ({ row, index, applicationId }) => {
  const { provisionState } = useAuth();
  const [hideDetails, setHideDetails] = React.useState(true);
  let offer = row?._links?._self?.href.split('/');
  let offerNumber = offer[offer.length - 1];
  return (
    <>
      <TableRow hover tabIndex={-1} key={row.id} sx={{ '& > *': { borderBottom: 'unset' } }}>
        <TableCell>
          <IconButton onClick={() => setHideDetails((prev) => !prev)} size="small">
            {!hideDetails ? (
              <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24">
                <path
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="m5 15l7-7l7 7"></path>
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24">
                <path
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="m19 9l-7 7l-7-7"></path>
              </svg>
            )}
          </IconButton>
        </TableCell>
        <TableCell
          align="center"
          component="th"
          id={row?.id}
          scope="row"
          padding="none"
          width={'80px'}>
          {index + 1}
        </TableCell>
        <TableCell>
          <Stack direction={'column'}>
            <Typography variant="label1" as="p">
              {row?.pool?.label}
            </Typography>
            <Typography variant="label4" as="p" sx={{ fontSize: '12px' }}>
              ({row?.pool?.caseId})
            </Typography>
          </Stack>
        </TableCell>
        <TableCell>
          <Link
            href={`/manage/documents/${applicationId}?integrationId=${row?.pool?.id}&caseId=${row?.pool?.caseId}&offerNumber=${offerNumber}&offerListId=${row?.ergebnislisteId}`}>
            <Stack
              direction={'row'}
              alignItems={'center'}
              gap={2}
              data-productProviderId={row?.produktAnbieter?.produktAnbieterId}>
              <Box flexShrink={0}>
                <Box sx={{ borderRadius: '8px', boxShadow: 4 }}>
                  <Image
                    src={row?.produktAnbieter?._links?.logo?.href}
                    width={20}
                    height={20}
                    //   sx={{ width: '100%', height: 'auto' }}
                    alt={`${row?.produktAnbieter?.produktAnbieterId}`}
                  />
                </Box>
              </Box>
              <Box>
                <Tooltip placement="top" title={row?.produktAnbieter?.name}>
                  <Typography
                    as="p"
                    variant="label2"
                    color={'primary'}
                    sx={{
                      width: 200,
                      overflow: 'hidden',
                      whiteSpace: 'nowrap',
                      textOverflow: 'ellipsis'
                    }}>
                    {row?.produktAnbieter?.name}
                  </Typography>
                </Tooltip>
              </Box>
            </Stack>
          </Link>
        </TableCell>
        <TableCell>
          <Typography variant="label1">
            {FormatNumber(row?.sollZins)} % / {FormatNumber(row?.effektivZins)} %
          </Typography>
        </TableCell>
        <TableCell>
          <Typography variant="label1">{FormatNumber(row?.rateMonatlich)} €</Typography>
        </TableCell>
        {provisionState && (
          <TableCell>
            <Typography variant="label1">
              {FormatNumber(row?.provisionKundenbetreuerRelativ)} %
            </Typography>
          </TableCell>
        )}
        <TableCell>
          {' '}
          <Typography variant="label1">{FormatNumber(row?.beleihung?.['0']?.auslauf)} %</Typography>
        </TableCell>
        <TableCell>
          <Typography variant="label1">{FormatNumber(row?.darlehensSumme)} €</Typography>
        </TableCell>
        <TableCell>
          {' '}
          <Typography variant="label1">{moment(row?.annahmeFrist).format('DD.MM.YYYY')}</Typography>
        </TableCell>
        <TableCell>
          <Stack direction="row" gap={3} alignItems={'center'}>
            <IconButton size="small" onClick={() => removeFavOffer(row)}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={18}
                height={18}
                viewBox="0 0 32 32"
                style={{ color: '#1A83CB' }}>
                <path
                  fill="currentColor"
                  d="m16 2l-4.55 9.22l-10.17 1.47l7.36 7.18L6.9 30l9.1-4.78L25.1 30l-1.74-10.13l7.36-7.17l-10.17-1.48Z"></path>
              </svg>
            </IconButton>
          </Stack>
        </TableCell>
      </TableRow>

      <TableRow>
        <TableCell sx={{ padding: '0 !important' }} colSpan={11}>
          <Collapse in={!hideDetails} timeout="auto" unmountOnExit>
            <Box sx={{ backgroundColor: '#f3f3f3' }}>
              {row?.darlehen.map((loan, index) => {
                return (
                  <Grid
                    container
                    sx={{
                      marginBottom: index === row?.darlehen.length - 1 ? 'unset' : '1.5rem',
                      padding: '10px 20px',
                      borderBottom: '1px solid #ccc'
                    }}>
                    <Grid item xs={3}>
                      <Stack
                        direction={'row'}
                        alignItems={'center'}
                        gap={2}
                        data-productProviderId={loan?.produktAnbieter?.produktAnbieterId}>
                        <Box flexShrink={0}>
                          <Box sx={{ borderRadius: '8px', boxShadow: 4 }}>
                            <Image
                              src={loan?.produktAnbieter?._links?.logo?.href}
                              width={20}
                              height={20}
                              //   sx={{ width: '100%', height: 'auto' }}
                              alt={`${loan?.produktAnbieter?.produktAnbieterId}`}
                            />
                          </Box>
                        </Box>
                        <Box>
                          <Tooltip placement="top" title={loan?.produktAnbieter?.name}>
                            <Typography
                              as="p"
                              variant="label4"
                              color={'primary'}
                              sx={{
                                width: 200,
                                overflow: 'hidden',
                                whiteSpace: 'nowrap',
                                textOverflow: 'ellipsis'
                              }}>
                              <Typography as="p" variant="body1">
                                {getTitle(loan?.typ)}
                              </Typography>
                            </Typography>
                          </Tooltip>
                        </Box>
                      </Stack>
                    </Grid>
                    <Grid item xs={9}>
                      <Stack direction="row" alignItems="center" flexWrap={'wrap'} gap={8}>
                        <Box>
                          <Stack direction={'column'} gap={1}>
                            <Typography as="p" variant="label4">
                              Soll / Effektiv
                            </Typography>
                            <Typography as="p" variant="label3">
                              {loan?.sollZins}% / {loan?.effektivZins}%
                            </Typography>
                          </Stack>
                        </Box>
                        <Box>
                          <Stack direction={'column'} gap={1}>
                            <Typography as="p" variant="label4">
                              Monatliche Rate
                            </Typography>
                            <Typography as="p" variant="label3">
                              {loan?.rateMonatlich} {configs.currency}
                            </Typography>
                          </Stack>
                        </Box>
                        <Box>
                          <Stack direction={'column'} gap={1}>
                            <Typography as="p" variant="label4">
                              Provision
                            </Typography>
                            <Typography as="p" variant="label3">
                              {loan?.provisionKundenbetreuerRelativ} %
                            </Typography>
                          </Stack>
                        </Box>
                        <Box>
                          <Stack direction={'column'} gap={1}>
                            <Typography as="p" variant="label4">
                              Darlehenssumme
                            </Typography>
                            <Typography as="p" variant="label3">
                              {loan?.darlehensBetrag} {configs.currency}
                            </Typography>
                          </Stack>
                        </Box>
                        <Box>
                          <Stack direction={'column'} gap={1}>
                            <Typography as="p" variant="label4">
                              Zinsbindung
                            </Typography>
                            <Typography as="p" variant="label3">
                              {loan?.zinsBindung?.jahre} jahre
                            </Typography>
                          </Stack>
                        </Box>
                        <Box>
                          <Stack direction={'column'} gap={1}>
                            <Typography as="p" variant="label4">
                              Anf. Tilgung
                            </Typography>
                            <Typography as="p" variant="label3">
                              {loan?.tilgung?.anfaenglicheTilgung} % (ausgesetzt){' '}
                            </Typography>
                          </Stack>
                        </Box>
                        <Box>
                          <Stack direction={'column'} gap={1}>
                            <Typography as="p" variant="label4">
                              Sondertilgung
                            </Typography>
                            <Typography as="p" variant="label3">
                              {loan?.tilgung?.sonderTilgungJaehrlich} %
                            </Typography>
                          </Stack>
                        </Box>
                        <Box>
                          <Stack direction={'column'} gap={1}>
                            <Typography as="p" variant="label4">
                              BZ frei
                            </Typography>
                            <Typography as="p" variant="label3">
                              {loan?.bereitstellung?.bereitstellungsZinsfreieZeitInMonaten} Monate
                            </Typography>
                          </Stack>
                        </Box>
                      </Stack>
                    </Grid>
                  </Grid>
                );
              })}
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
};
