import OfferBlock from '@/views/pages/dashboard/partner/OfferBlock';
import React, { useEffect, useState } from 'react';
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
  Grid,
  Modal,
  Backdrop,
  Fade,
  CircularProgress
} from '@mui/material';
import Image from 'next/image';
import { FormatNumber } from '@/utils/Formator';
import moment from 'moment';
import { savedOffer, saveOffer } from '@/services/api/private';
import { toast } from 'react-toastify';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import EnhanchedTableHeader from '../table/EnhanchedTableHeader';
import { getTitle } from '@/utils/hepler';
import OfferDetails from '@/views/components/offer/OfferDetails';

const modalStyle = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  bgcolor: 'background.paper',
  // border: '2px solid #000',
  boxShadow: 24,
  p: 4,

  borderRadius: 2,
  height: '80vh'
};

const Offers = ({
  offers,
  applicationId,
  setEp2FilteredOffers,
  setEp2Offers,
  isOfferSaved,
  onModal = true,
  showDetails = false,
  setShowDetails
}) => {
  const uid = new ShortUniqueId();
  const { provisionState } = useAuth();
  const [offerSaved, setOfferSaved] = React.useState({});
  const [order, setOrder] = React.useState('asc');
  const [orderBy, setOrderBy] = React.useState('sollZins');
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState({});
  const [uiLoading, setUiLoading] = useState(true);
  const [activeRow, setActiveRow] = React.useState(false);
  const [savedOffers, setSavedOffers] = React.useState([]);
  const handleOpen = (row) => {
    setShowDetails(true);
    setActiveRow(row);
    setOpen(true);
  };

  const handleClose = () => {
    setShowDetails(false);
    setActiveRow(null);
    setOpen(false);
  };

  const combinedOffers = offers.map((offer) => {
    let newOffer = offer.ergebnisliste.map((item, index) => {
      ((item['pool'] = offer?.pool),
        (item['ergebnislisteId'] = offer?.ergebnislisteId),
        (item['offerNumber'] = index));
      return item;
    });
    return newOffer;
  });

  let rows = React.useMemo(() => {
    if (!Array.isArray(combinedOffers)) return [];

    const flat = combinedOffers
      .flat()
      .map((item) => ({ ...item, offerId: uid.rnd() + item?.ergebnislisteId }));

    return flat.sort((a, b) => {
      const valA = a[orderBy];
      const valB = b[orderBy];

      // handle numbers and strings safely
      if (typeof valA === 'number' && typeof valB === 'number') {
        return order === 'asc' ? valA - valB : valB - valA;
      }

      return order === 'asc'
        ? String(valA).localeCompare(String(valB))
        : String(valB).localeCompare(String(valA));
    });
  }, [combinedOffers, order, orderBy]);

  const savedStartedOfferOfEp2 = async (savedOf) => {
    // Collect only the promises we really want to run
    setUiLoading(true);
    const allRes = rows
      .filter(
        (row) =>
          row?.gemerktesAngebot &&
          !savedOf.find(
            (item) => Number(item?.offerNumber) === row?.gemerktesAngebot?.laufendeNummer
          )
      )
      .map((row) => {
        const offerLinkArray = row?._links?._self?.href.split('/');
        const offerNo = offerLinkArray[offerLinkArray.length - 1];

        const sentData = {
          resultId: row?.ergebnislisteId,
          offerNumber: offerNo,
          integrationId: row?.pool?.id,
          importExportId: row?.pool?.importExportId,
          id: applicationId
        };

        return saveOffer(sentData);
      });

    if (allRes.length > 0) {
      let res = await Promise.allSettled(allRes);
      if (res) {
        res.map((item) => {
          if (item.status === 'fulfilled') {
            setSavedOffers((prev) => [...prev, item.value.data]);
          }
        });
      }
    }
    setUiLoading(false);
  };

  useEffect(() => {
    getSavedOffers();
  }, [offers]);

  const getSavedOffers = async () => {
    // setOfferLoading(true);
    try {
      let offers = await savedOffer(applicationId);
      if (offers && offers.success) {
        setSavedOffers(offers.data.offers.flat());
        savedStartedOfferOfEp2(offers.data.offers.flat());
      }
    } catch (error) {
      console.error(error);
    }
  };

  const selectOffer = async (row, index) => {
    setLoading((prev) => ({ ...prev, [index]: true }));
    let offerLinkArray = row?._links?._self?.href.split('/');
    let offerNo = offerLinkArray[offerLinkArray.length - 1];
    let sentData = {
      resultId: row?.ergebnislisteId,
      offerNumber: offerNo,
      integrationId: row?.pool?.id,
      importExportId: row?.pool?.importExportId,
      id: applicationId
    };

    rows.map((item) => (item.id === row?.offerId ? (item['fav'] = true) : item));

    let res = await saveOffer(sentData);
    if (res && res.success) {
      setOfferSaved((prev) => ({ ...prev, [index]: true }));
      toast.success('offer Saved');
    } else {
      toast.error('Failed to save selected offer');
    }
    setLoading((prev) => ({ ...prev, [index]: false }));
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
      sortable: false,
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
      sortable: false,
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
      sortable: true,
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
      sortable: true,
      headerName: 'rateMonatlich',
      width: 150,
      renderCell: ({ row }) => {
        return <Typography variant="label1">{FormatNumber(row?.rateMonatlich)} €</Typography>;
      }
    },
    provisionState && {
      field: 'provisionKundenbetreuerRelativ',
      sortable: true,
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
      sortable: true,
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
      sortable: true,
      headerName: 'Darlehens-summe',
      width: 150,
      renderCell: ({ row }) => {
        return <Typography variant="label1">{FormatNumber(row?.darlehensSumme)} €</Typography>;
      }
    },
    {
      field: 'annahmeFrist',
      sortable: false,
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
      sortable: false,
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
      {/* <Paper sx={{ height: 500, width: '100%' }}> */}
      {!showDetails && (
        <TableContainer component={Paper} sx={{ maxHeight: 500, overflow: 'auto' }}>
          <Table aria-label="collapsible dense table" stickyHeader>
            <EnhanchedTableHeader
              headCells={columns}
              order={order}
              orderBy={orderBy}
              onRequestSort={handleRequestSort}
              rowCount={rows.length}
            />
            <TableBody>
              {!uiLoading &&
                rows.map((row, index) => {
                  return (
                    <Row
                      row={row}
                      key={index}
                      index={index}
                      applicationId={applicationId}
                      handleOpen={handleOpen}
                      selectOffer={selectOffer}
                      fav={offerSaved[index]}
                      loading={loading[index]}
                      saved={savedOffers.find(
                        (item) => item?.offerNumber === row?.gemerktesAngebot?.laufendeNummer
                      )}
                    />
                  );
                })}
              {uiLoading && (
                <TableRow>
                  <TableCell colSpan={10} rowSpan={5} style={{ height: '350px' }}>
                    <Stack direction={'column'} justifyContent={'center'} alignItems={'center'}>
                      <CircularProgress />
                    </Stack>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* </Paper> */}
      {!onModal && open && activeRow ? (
        <Paper>
          <OfferDetails
            activeRow={activeRow}
            applicationId={applicationId}
            savedOffers={savedOffers}
          />
        </Paper>
      ) : (
        <Modal
          aria-labelledby="transition-modal-title"
          aria-describedby="transition-modal-description"
          open={open}
          onClose={handleClose}
          closeAfterTransition
          slots={{ backdrop: Backdrop }}
          slotProps={{
            backdrop: {
              timeout: 500
            }
          }}>
          <Fade in={open}>
            <Box
              sx={{
                ...modalStyle,

                width: { xs: '95%', sm: '80%', md: '75%', lg: '60%' }
              }}>
              <Stack direction="row" alignItems={'center'} justifyContent={'space-between'} mb={5}>
                <Typography as="h5" variant="h5">
                  Offer details
                </Typography>
                <IconButton size="small" onClick={handleClose}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={24}
                    height={24}
                    viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M20.48 3.512a11.97 11.97 0 0 0-8.486-3.514C5.366-.002-.007 5.371-.007 11.999c0 3.314 1.344 6.315 3.516 8.487A11.97 11.97 0 0 0 11.995 24c6.628 0 12.001-5.373 12.001-12.001c0-3.314-1.344-6.315-3.516-8.487m-1.542 15.427a9.8 9.8 0 0 1-6.943 2.876c-5.423 0-9.819-4.396-9.819-9.819a9.8 9.8 0 0 1 2.876-6.943a9.8 9.8 0 0 1 6.942-2.876c5.422 0 9.818 4.396 9.818 9.818a9.8 9.8 0 0 1-2.876 6.942z"></path>
                    <path
                      fill="currentColor"
                      d="m13.537 12l3.855-3.855a1.091 1.091 0 0 0-1.542-1.541l.001-.001l-3.855 3.855l-3.855-3.855A1.091 1.091 0 0 0 6.6 8.145l-.001-.001l3.855 3.855l-3.855 3.855a1.091 1.091 0 1 0 1.541 1.542l.001-.001l3.855-3.855l3.855 3.855a1.091 1.091 0 1 0 1.542-1.541l-.001-.001z"></path>
                  </svg>
                </IconButton>
              </Stack>

              <Box>
                <OfferDetails
                  activeRow={activeRow}
                  applicationId={applicationId}
                  savedOffers={savedOffers}
                />
              </Box>
            </Box>
          </Fade>
        </Modal>
      )}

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

const Row = ({ row, index, applicationId, handleOpen, selectOffer, fav, loading, saved }) => {
  const { provisionState } = useAuth();
  const [hideDetails, setHideDetails] = React.useState(true);
  let offer = row?._links?._self?.href.split('/');
  let offerNumber = offer[offer.length - 1];
  return (
    <>
      <TableRow hover tabIndex={-1} key={row.id} sx={{ '& > *': { borderBottom: 'unset' } }}>
        <TableCell
          align="center"
          component="th"
          id={row?.offerId}
          scope="row"
          padding="none"
          width={'80px'}>
          <Stack direction={'row'} alignItems={'center'}>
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
            <Typography as="p" variant="label2">
              {index + 1}
            </Typography>
          </Stack>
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
          {/* <Link
            href={`/manage/documents/${applicationId}?integrationId=${row?.pool?.id}&caseId=${row?.pool?.caseId}&offerNumber=${offerNumber}&offerListId=${row?.ergebnislisteId}`}> */}
          <Stack
            onClick={() => {
              handleOpen(row);
            }}
            sx={{ cursor: 'pointer' }}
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
          {/* </Link> */}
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
            {loading ? (
              <CircularProgress size={18} />
            ) : (
              <>
                {fav || row?.gemerktesAngebot ? (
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
                ) : (
                  <IconButton size="small" onClick={() => selectOffer(row, index)}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={18}
                      height={18}
                      viewBox="0 0 32 32">
                      <path
                        fill="currentColor"
                        d="m16 6.52l2.76 5.58l.46 1l1 .15l6.16.89l-4.38 4.3l-.75.73l.18 1l1.05 6.13l-5.51-2.89L16 23l-.93.49l-5.51 2.85l1-6.13l.18-1l-.74-.77l-4.42-4.35l6.16-.89l1-.15l.46-1zM16 2l-4.55 9.22l-10.17 1.47l7.36 7.18L6.9 30l9.1-4.78L25.1 30l-1.74-10.13l7.36-7.17l-10.17-1.48Z"></path>
                    </svg>
                  </IconButton>
                )}
              </>
            )}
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
                    key={`${index}_darlehen`}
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
                              {FormatNumber(loan?.rateMonatlich)} {configs.currency}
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
                              {FormatNumber(loan?.darlehensBetrag)} {configs.currency}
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
              {row?.bausparAngebote &&
                Array.isArray(row?.bausparAngebote) &&
                row?.bausparAngebote.map((loan, index) => {
                  return (
                    <Grid
                      container
                      key={`${loan?.produktAnbieter?.produktAnbieterId}_${index}`}
                      sx={{
                        marginBottom:
                          index === row?.bausparAngebote.length - 1 ? 'unset' : '1.5rem',
                        padding: '10px 20px',
                        borderBottom: '1px solid #ccc'
                      }}>
                      <Grid item xs={3}>
                        <Stack
                          direction={'row'}
                          alignItems={'center'}
                          gap={2}
                          data-productProviderId={loan?.bausparkasse?.produktAnbieterId}>
                          <Box flexShrink={0}>
                            <Box sx={{ borderRadius: '8px', boxShadow: 4 }}>
                              <Image
                                src={loan?.bausparkasse?._links?.logo?.href}
                                width={20}
                                height={20}
                                //   sx={{ width: '100%', height: 'auto' }}
                                alt={`${loan?.bausparkasse?.produktAnbieterId}`}
                              />
                            </Box>
                          </Box>
                          <Box>
                            <Tooltip placement="top" title={loan?.bausparkasse?.name}>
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
                                  Bausparvertrag
                                </Typography>
                                <Typography as="p" variant="body1">
                                  (neuer Vertrag)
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
                                Tarif
                              </Typography>
                              <Typography as="p" variant="label3">
                                {loan?.bausparkasse?.name}
                              </Typography>
                            </Stack>
                          </Box>
                          <Box>
                            <Stack direction={'column'} gap={1}>
                              <Typography as="p" variant="label4">
                                Sparbeitrag
                              </Typography>
                              <Typography as="p" variant="label3">
                                {FormatNumber(loan?.sparBeitragMonatlich)} {configs.currency}
                              </Typography>
                            </Stack>
                          </Box>
                          <Box>
                            <Stack direction={'column'} gap={1}>
                              <Typography as="p" variant="label4">
                                Provision
                              </Typography>
                              <Typography as="p" variant="label3">
                                {loan?.provisionKundenbetreuerRelativ ?? '0,00'} %
                              </Typography>
                            </Stack>
                          </Box>
                          <Box>
                            <Stack direction={'column'} gap={1}>
                              <Typography as="p" variant="label4">
                                Abschlussgebühr
                              </Typography>
                              <Typography as="p" variant="label3">
                                {FormatNumber(loan?.abschlussGebuehr)} {configs.currency}
                              </Typography>
                            </Stack>
                          </Box>
                          <Box>
                            <Stack direction={'column'} gap={1}>
                              <Typography as="p" variant="label4">
                                Bausparsumme
                              </Typography>
                              <Typography as="p" variant="label3">
                                {FormatNumber(loan?.bausparSumme)} {configs.currency}
                              </Typography>
                            </Stack>
                          </Box>
                          <Box>
                            <Stack direction={'column'} gap={1}>
                              <Typography as="p" variant="label4">
                                Voraussichtliches Zuteilungsquartal
                              </Typography>
                              <Typography as="p" variant="label3">
                                {loan?.zuteilungsDatum &&
                                  moment(loan?.zuteilungsDatum).format('YYYY')}
                              </Typography>
                            </Stack>
                          </Box>
                          <Box>
                            <Stack direction={'column'} gap={1}>
                              <Typography as="p" variant="label4">
                                Tilgungsbeitrag
                              </Typography>
                              <Typography as="p" variant="label3">
                                {FormatNumber(loan?.tilgungsBeitragMonatlich)} {configs.currency}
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
