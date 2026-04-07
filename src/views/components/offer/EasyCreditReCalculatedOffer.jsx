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
  CircularProgress,
  Button
} from '@mui/material';
import Image from 'next/image';
import { FormatNumber } from '@/utils/Formator';
import moment from 'moment';
import { savedOffer, saveEasyCreditOffer, saveOffer } from '@/services/api/private';
import { toast } from 'react-toastify';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import EnhanchedTableHeader from '../table/EnhanchedTableHeader';
import { getTitle } from '@/utils/hepler';
import OfferDetails from '@/views/components/offer/OfferDetails';
import Translations from '@/layouts/components/Translations';
import EasyCreditOfferDetails from './EasyCreditOfferDetails';
import { Icon } from '@iconify/react';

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

const EasyCreditReCalculatedOffer = ({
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
  const [uiLoading, setUiLoading] = useState(false);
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
    let newOffer = offer?.data?.angebote.map((item, index) => {
      ((item['pool'] = offer?.pool),
        (item['ergebnislisteId'] = offer?.id),
        (item['offerNumber'] = index));
      return item;
    });
    return newOffer;
  });

  let rows = React.useMemo(() => {
    if (!Array.isArray(combinedOffers)) return [];

    const flat = combinedOffers.flat().map((item) => ({ ...item, offerId: uid.rnd() + item?.id }));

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

  // useEffect(() => {
  //   getSavedOffers();
  // }, [offers]);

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
    try {
      setLoading((prev) => ({ ...prev, [index]: true }));

      let offerNo = index;
      let sentData = {
        resultId: row?.id,
        offerNumber: offerNo,
        integrationId: row?.pool?.id,
        importExportId: row?.pool?.importExportId,
        id: applicationId,
        offer: row
      };

      rows.map((item) => (item.id === row?.offerId ? (item['fav'] = true) : item));

      let res = await saveEasyCreditOffer(applicationId, sentData);
      if (res && res.success) {
        setOfferSaved((prev) => ({ ...prev, [index]: true }));
        toast.success('offer Saved');
      } else {
        if (res && !res.success && res?.data?.error) {
          if (res?.data?.data && Array.isArray(res?.data?.data)) {
            let message = res?.data?.data.map((item) => item?.message);
            if (message && Array.isArray(message) && message.length > 1) {
              toast.error(message.join(','));
              return;
            } else {
              toast.error(message.join(''));
              return;
            }
          }
          toast.error(res?.data?.error?.message);
        }
      }
    } catch (error) {
      toast.error(error?.message || JSON.stringify(error));
    } finally {
      setLoading((prev) => ({ ...prev, [index]: false }));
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
      field: 'Status',
      sortable: false,
      headerName: 'Status',
      width: 150,
      renderCell: ({ row }) => {
        return (
          <Typography variant="label1">{moment(row?.annahmeFrist).format('DD.MM.YYYY')}</Typography>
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
      field: 'Digitalisierung',
      sortable: true,
      headerName: 'Digitalisierung',
      width: 150,
      renderCell: ({ row }) => {
        return <Typography variant="label1">{FormatNumber(row?.rateMonatlich)} €</Typography>;
      }
    },
    {
      field: 'monthlyIntereset',
      sortable: true,
      headerName: 'Mtl.Gesamtrate',
      width: 150,
      renderCell: ({ row }) => {
        return (
          <Typography variant="label1">
            {FormatNumber(row?.provisionKundenbetreuerRelativ)} %
          </Typography>
        );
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
      field: 'Kreditbetrag',
      sortable: true,
      headerName: 'Kreditbetrag',
      width: 150,
      renderCell: ({ row }) => {
        return <Typography variant="label1">{FormatNumber(row?.darlehensSumme)} €</Typography>;
      }
    },
    {
      field: 'Gesamt-laufzeit',
      sortable: false,
      headerName: 'Gesamt-laufzeit',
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
      {!open && (
        <TableContainer component={Paper} sx={{ maxHeight: '55vh', overflow: 'auto' }}>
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

              {!uiLoading && Array.isArray(rows) && rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={10} rowSpan={5} style={{ height: '350px' }}>
                    <Stack direction={'column'} justifyContent={'center'} alignItems={'center'}>
                      <Typography as="p" variant="h4">
                        Es wurden noch keine Angebote gespeichert.
                      </Typography>
                    </Stack>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      {/* </Paper> */}
      {open && activeRow && (
        <>
          <Stack direction="row" alignItems={'center'} justifyContent={'space-between'} mb={4}>
            <Typography as="h5" variant="h5">
              Offer details
            </Typography>
            <Button variant="outlined" color="secondary" size="small" onClick={handleClose}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={16}
                height={16}
                viewBox="0 0 24 24"
                style={{ marginRight: '10px' }}>
                <path
                  fill="currentColor"
                  d="M19 11H7.14l3.63-4.36a1 1 0 1 0-1.54-1.28l-5 6a1 1 0 0 0-.09.15c0 .05 0 .08-.07.13A1 1 0 0 0 4 12a1 1 0 0 0 .07.36c0 .05 0 .08.07.13a1 1 0 0 0 .09.15l5 6A1 1 0 0 0 10 19a1 1 0 0 0 .64-.23a1 1 0 0 0 .13-1.41L7.14 13H19a1 1 0 0 0 0-2"></path>
              </svg>
              <Translations text="COMMON.BACK" />
            </Button>
          </Stack>
          <EasyCreditOfferDetails
            activeRow={activeRow}
            applicationId={applicationId}
            savedOffers={savedOffers}
          />
        </>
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

export default EasyCreditReCalculatedOffer;

const Row = ({ row, index, applicationId, handleOpen, selectOffer, fav, loading, saved }) => {
  const { provisionState } = useAuth();
  const [hideDetails, setHideDetails] = React.useState(true);
  // let offer = row?._links?._self?.href.split('/');
  // let offerNumber = offer[offer.length - 1];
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
          <Stack direction={'row'} alignItems={'center'}>
            {row?.machbarkeit?.messages &&
              Array.isArray(row?.machbarkeit?.messages) &&
              row?.machbarkeit?.messages.length > 0 && (
                <Icon
                  icon="tabler:triangle-filled"
                  width="20"
                  height="20"
                  style={{ color: '#f00' }}
                />
              )}
            {row?.machbarkeit?.messages &&
              Array.isArray(row?.machbarkeit?.messages) &&
              row?.machbarkeit?.messages.length === 0 && (
                <Icon
                  icon="material-symbols-light:circle"
                  width="25"
                  height="25"
                  style={{ color: '#37f900' }}
                />
              )}
            {row?.vollstaendigkeit?.messages &&
              Array.isArray(row?.vollstaendigkeit?.messages) &&
              row?.vollstaendigkeit?.messages.length > 0 && (
                <Icon
                  icon="material-symbols-light:unknown-document-outline-rounded"
                  width="35"
                  height="35"
                />
              )}
            {row?.vollstaendigkeit?.messages &&
              Array.isArray(row?.vollstaendigkeit?.messages) &&
              row?.vollstaendigkeit?.messages.length == 0 && (
                <Icon icon="heroicons:document-check" width="35" height="35" />
              )}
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
            direction={'column'}
            alignItems={'start'}
            gap={2}
            data-productProviderId={row?.ratenkredit?.produktanbieter?.name}>
            <Box flexShrink={0}>
              <Box sx={{ borderRadius: '8px', boxShadow: 4 }}>
                <Image
                  src={row?.ratenkredit?.produktanbieter?.logo?.svg}
                  width={25}
                  height={25}
                  // sx={{ width: '100%', height: 'auto' }}
                  alt={`${row?.ratenkredit?.produktanbieter?.name}`}
                />
              </Box>
            </Box>
            <Box>
              <Tooltip placement="top" title={row?.ratenkredit?.produktanbieter?.name}>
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
                  {row?.ratenkredit?.produktanbieter?.name}
                </Typography>
              </Tooltip>
            </Box>
          </Stack>
          {/* </Link> */}
        </TableCell>

        <TableCell>
          <Typography variant="label1">
            {FormatNumber(row?.gesamtkonditionen?.sollzins)} % /{' '}
            {FormatNumber(row?.gesamtkonditionen?.effektivzins)} %
          </Typography>
        </TableCell>
        <TableCell>
          <Typography variant="label1">
            {row?.digitalisierungsmerkmale?.accountCheck?.modus === 'REQUIRED' ? 'Kontocheck' : '-'}
          </Typography>
        </TableCell>
        <TableCell>
          <Typography variant="label1">
            {FormatNumber(row?.gesamtkonditionen?.rateMonatlich)} €
          </Typography>
        </TableCell>
        {provisionState && (
          <TableCell>
            <Typography variant="label1">{FormatNumber(row?.provission)} €</Typography>
          </TableCell>
        )}
        <TableCell>
          <Typography variant="label1">
            {FormatNumber(row?.gesamtkonditionen?.nettokreditbetrag)} €
          </Typography>
        </TableCell>
        <TableCell>
          <Typography variant="label1">{row?.gesamtkonditionen?.laufzeitInMonaten} M.</Typography>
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
            <Box>
              <IconButton
                onClick={() => {
                  handleOpen(row);
                }}
                size="small">
                <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24">
                  <g
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}>
                    <path d="M10 12a2 2 0 1 0 4 0a2 2 0 0 0-4 0"></path>
                    <path d="M21 12q-3.6 6-9 6t-9-6q3.6-6 9-6t9 6"></path>
                  </g>
                </svg>
              </IconButton>
            </Box>
          </Stack>
        </TableCell>
      </TableRow>

      <TableRow>
        <TableCell sx={{ padding: '0 !important' }} colSpan={11}>
          <Collapse in={!hideDetails} timeout="auto" unmountOnExit>
            <Box sx={{ backgroundColor: '#f3f3f3' }}>
              <Grid
                key={`${index}_darlehen`}
                container
                sx={{
                  marginBottom: index === row?.length - 1 ? 'unset' : '1.5rem',
                  padding: '10px 20px',
                  borderBottom: '1px solid #ccc'
                }}>
                <Grid item xs={2}>
                  <Stack
                    direction={'row'}
                    alignItems={'center'}
                    gap={2}
                    data-productProviderId={row?.ratenkredit?.produktanbieter?.logo?.svg}>
                    <Box flexShrink={0}>
                      <Box sx={{ borderRadius: '8px', boxShadow: 4 }}>
                        <Image
                          src={row?.ratenkredit?.produktanbieter?.logo?.svg}
                          width={20}
                          height={20}
                          //   sx={{ width: '100%', height: 'auto' }}
                          alt={`${row?.ratenkredit?.produktanbieter?.name}`}
                        />
                      </Box>
                    </Box>
                    <Box>
                      <Tooltip placement="top" title={row?.ratenkredit?.produktanbieter?.name}>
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
                            Ratenkredit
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
                          {row?.gesamtkonditionen?.sollzins}% /{' '}
                          {row?.gesamtkonditionen?.effektivzins}%
                        </Typography>
                      </Stack>
                    </Box>
                    <Box>
                      <Stack direction={'column'} gap={1}>
                        <Typography as="p" variant="label4">
                          Monatliche Rate
                        </Typography>
                        <Typography as="p" variant="label3">
                          {FormatNumber(row?.gesamtkonditionen?.rateMonatlich)} {configs.currency}
                        </Typography>
                      </Stack>
                    </Box>
                    <Box>
                      <Stack direction={'column'} gap={1}>
                        <Typography as="p" variant="label4">
                          Provision
                        </Typography>
                        <Typography as="p" variant="label3">
                          {row?.provisionKundenbetreuerRelativ} %
                        </Typography>
                      </Stack>
                    </Box>
                    <Box>
                      <Stack direction={'column'} gap={1}>
                        <Typography as="p" variant="label4">
                          Schlussrate
                        </Typography>
                        <Typography as="p" variant="label3">
                          {FormatNumber(row?.ratenkredit?.schlussrate)} {configs.currency}
                        </Typography>
                      </Stack>
                    </Box>
                    <Box>
                      <Stack direction={'column'} gap={1}>
                        <Typography as="p" variant="label4">
                          Auszahlungsbetrag
                        </Typography>
                        <Typography as="p" variant="label3">
                          {FormatNumber(row?.gesamtkonditionen?.auszahlungsbetrag)}
                          {configs.currency}
                        </Typography>
                      </Stack>
                    </Box>
                    <Box>
                      <Stack direction={'column'} gap={1}>
                        <Typography as="p" variant="label4">
                          Nettokreditbetrag
                        </Typography>
                        <Typography as="p" variant="label3">
                          {FormatNumber(row?.gesamtkonditionen?.nettokreditbetrag)}{' '}
                          {configs.currency}
                        </Typography>
                      </Stack>
                    </Box>
                    <Box>
                      <Stack direction={'column'} gap={1}>
                        <Typography as="p" variant="label4">
                          Gesamtlaufzeit
                        </Typography>
                        <Typography as="p" variant="label3">
                          {row?.gesamtkonditionen?.laufzeitInMonaten}
                        </Typography>
                      </Stack>
                    </Box>
                  </Stack>
                </Grid>
              </Grid>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
};
