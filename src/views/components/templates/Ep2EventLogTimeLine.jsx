import React from 'react';
import {
  Avatar,
  Box,
  ClickAwayListener,
  Divider,
  IconButton,
  Link,
  List,
  ListItem,
  Paper,
  Popper,
  Skeleton,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import PhoneIcon from '@mui/icons-material/Phone';
import PrintIcon from '@mui/icons-material/Print';
import EmailIcon from '@mui/icons-material/Email';
import Europace from '@/images/europace-white.png';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import NotificationsActiveOutlinedIcon from '@mui/icons-material/NotificationsActiveOutlined';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import moment from '@/utils/momentWithLocale';
import { getEp2PartnerDetailsApi } from '@/services/api/private/Intigrations';
import Image from 'next/image';

const getActivityIcon = (activity) => {
  switch (activity) {
    case 'ANFRAGE_DOKUMENTE_FUER_PA_FREIGEGEBEN':
      return <DescriptionOutlinedIcon color="action" fontSize="small" />;

    case 'ANGEBOTSANFRAGE':
      return <NotificationsActiveOutlinedIcon color="error" fontSize="small" />;

    default:
      return <FlagOutlinedIcon color="action" fontSize="small" />;
  }
};

const formatDate = (date) =>
  new Intl.DateTimeFormat('de-DE', {
    day: '2-digit',
    month: '2-digit'
  }).format(new Date(date));

export default function Ep2EventLogTimeLine({ activities, activeTab }) {
  const [loading, setLoading] = React.useState(false);
  const [partnerCache, setPartnerCache] = React.useState({});
  const [partnerDetails, setPartnerDetails] = React.useState(null);
  const popperRef = React.useRef(null);

  const handleClickAway = (event) => {
    if (popperRef.current?.contains(event.target)) {
      return;
    }

    handleClose();
  };
  const [popper, setPopper] = React.useState({
    anchorEl: null,
    partner: null
  });

  const open = Boolean(popper.anchorEl);

  const handleAvatarClick = async (event, partner) => {
    if (
      popper.anchorEl === event.currentTarget &&
      popper.partner?.partnerId === partner.partnerId
    ) {
      setPopper({
        anchorEl: null,
        partner: null
      });
      return;
    }

    setPopper({
      anchorEl: event.currentTarget,
      partner
    });

    // Already cached
    if (partnerCache[partner?.partnerId]) {
      setPartnerDetails(partnerCache[partner.partnerId]);
      return;
    }

    getPartnerDetails(partner.partnerId);
  };
  const handleClose = () => {
    setPopper({
      anchorEl: null,
      partner: null
    });
  };

  const id = open ? 'simple-popper' : undefined;

  const getPartnerDetails = async (partnerId) => {
    try {
      setLoading(true);
      let res = await getEp2PartnerDetailsApi(activeTab?.intigrationId?._id, partnerId);

      if (res && res.success) {
        setPartnerDetails(res?.data?.partners || null);
        setPartnerCache((prev) => ({
          ...prev,
          [partnerId]: res?.data?.partners
        }));
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Paper
      variant="outlined"
      sx={{
        overflow: 'hidden',
        borderRadius: 1,
        maxHeight: 'calc(85vh - 125px)',
        overflowY: 'auto',
        overflowX: 'hidden'
      }}>
      {/* Header */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: '90px 70px 1fr',
          bgcolor: '#f7f7f7',
          borderBottom: 1,
          borderColor: 'divider',
          px: 2,
          py: 1,
          position: 'sticky',
          top: 0,
          zIndex: 1
        }}>
        <Typography as="p" variant="body1" fontWeight={600}>
          Ereignis
        </Typography>
        <Typography as="p" variant="body1" fontWeight={600}>
          Quelle
        </Typography>
        <Typography as="p" variant="body1" fontWeight={600}>
          Notizen und Einträge
        </Typography>
      </Box>

      {activities.map((item, index) => (
        <Box key={item?.vorgangsNummer + index}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: '90px 70px 1fr',
              px: 2,
              py: 1.5,
              alignItems: 'flex-start',
              '&:hover': {
                bgcolor: 'grey.50'
              }
            }}>
            {/* Date */}
            <Stack direction="row" spacing={1} alignItems="center">
              {getActivityIcon(item?.aktivitaet)}

              <Tooltip title={moment(item?.zeitpunkt).format('LLLL')} placement="top">
                <Typography variant="label2" as="p">
                  {formatDate(item?.zeitpunkt)}
                </Typography>
              </Tooltip>
            </Stack>

            {/* Source */}
            <Stack alignItems="center">
              {item?.aktivitaet !== 'VORGANG_ANGELEGT' && (
                <Avatar
                  sx={{
                    width: 28,
                    height: 28,
                    fontSize: '12px',
                    backgroundColor: '#1976d2',
                    color: '#fff',
                    cursor: 'pointer'
                  }}
                  onClick={(e) =>
                    item?.quelle ? handleAvatarClick(e, item.quelle) : handleAvatarClick(e, {})
                  }>
                  {item?.quelle && item?.quelle?.vorname ? (
                    <Typography sx={{ fontSize: '12px', color: '#fff' }} variant="label2" as="p">
                      {item?.quelle?.vorname?.charAt(0) || 'M'}
                      {item?.quelle?.nachname?.charAt(0) || 'P'}
                    </Typography>
                  ) : (
                    <Image src={Europace} width={25} height={25} alt="europace" color="#000" />
                  )}
                </Avatar>
              )}

              <Popper
                open={open}
                anchorEl={popper.anchorEl}
                placement="bottom-start"
                sx={{ zIndex: 1500 }}>
                <ClickAwayListener onClickAway={handleClickAway}>
                  <Box
                    ref={popperRef}
                    sx={{
                      p: 3,
                      minWidth: 260,
                      background: 'rgb(255, 255, 255)',
                      border: '1px solid rgb(224, 224, 224)',
                      borderRadius: '11px'
                    }}>
                    {loading ? (
                      <PartnerCardSkeleton />
                    ) : (
                      <PartnerCard partner={partnerDetails} partnerID={popper?.partner} />
                    )}
                  </Box>
                </ClickAwayListener>
              </Popper>
            </Stack>

            {/* Content */}
            <Box>
              <Typography as="p" sx={{ fontSize: '13px', fontWeight: 500 }}>
                {item.meldung}
              </Typography>

              {item?.dokumente?.length > 0 && (
                <List
                  dense
                  sx={{
                    mt: 1,
                    ml: 4,
                    pl: 2,
                    listStyleType: 'disc',
                    '& .MuiListItem-root': {
                      display: 'list-item',
                      py: 0
                    }
                  }}>
                  {item?.dokumente.map((doc) => (
                    <ListItem key={doc?._links?.self?.href} sx={{ paddingLeft: 0 }}>
                      {doc?._links?.publicDownload?.href ? (
                        <Link
                          href={doc?._links?.publicDownload?.href}
                          target="_blank"
                          underline="hover">
                          <Typography variant="label4" color={'primary'} fontWeight={500}>
                            {doc.name}
                          </Typography>
                        </Link>
                      ) : (
                        <Typography variant="label4" color={'primary'} fontWeight={500}>
                          {doc.name}
                        </Typography>
                      )}
                    </ListItem>
                  ))}
                </List>
              )}
            </Box>
          </Box>

          {index !== activities.length - 1 && <Divider />}
        </Box>
      ))}
    </Paper>
  );
}

function PartnerCardSkeleton() {
  return (
    <Box
      sx={{
        width: 300,
        p: 1.5
      }}>
      {/* Name */}
      <Skeleton variant="text" width={140} height={28} sx={{ mb: 0.5 }} />

      {/* Company */}
      <Skeleton variant="text" width={90} height={20} sx={{ mb: 1.5 }} />

      <Stack spacing={1}>
        {/* Phone */}
        <Stack direction="row" spacing={1} alignItems="center">
          <PhoneIcon sx={{ fontSize: 16, color: 'action.disabled' }} />
          <Skeleton variant="text" width={160} height={22} />
        </Stack>

        {/* Fax */}
        <Stack direction="row" spacing={1} alignItems="center">
          <PrintIcon sx={{ fontSize: 16, color: 'action.disabled' }} />
          <Skeleton variant="text" width={150} height={22} />
        </Stack>

        {/* Email */}
        <Stack direction="row" spacing={1} alignItems="center">
          <EmailIcon sx={{ fontSize: 16, color: 'action.disabled' }} />
          <Skeleton variant="text" width={210} height={22} />
        </Stack>
      </Stack>

      <Divider sx={{ my: 1.5 }} />

      {/* Partner ID */}
      <Skeleton variant="text" width={120} height={22} />

      {/* Link */}
      <Skeleton variant="text" width={100} height={24} sx={{ mt: 1 }} />
    </Box>
  );
}

function PartnerCard({ partner, partnerID }) {
  if (!partner)
    return (
      <>
        <Typography as="p" variant="label4">
          Kein Partner
        </Typography>
      </>
    );
  const [copied, setCopied] = React.useState(false);
  const handleCopy = (val) => {
    navigator.clipboard.writeText(val);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
    }, 1500);
  };
  return (
    <Box
      sx={{
        width: 300,
        p: 1.5
      }}>
      {/* Name */}

      <Stack direction="row" gap={3} alignItems="start">
        <Avatar
          sx={{
            fontSize: '12px',
            backgroundColor: '#1976d2',
            color: '#fff',
            cursor: 'pointer'
          }}>
          {partner?.person?.vorname ? (
            <Typography sx={{ fontSize: '12px', color: '#fff' }} variant="label2" as="p">
              {partner?.person?.vorname?.charAt(0) || 'M'}
              {partner?.person?.nachname?.charAt(0) || 'P'}
            </Typography>
          ) : (
            <Image src={Europace} width={25} height={25} alt="europace" color="#000" />
          )}
        </Avatar>
        <Box>
          <Typography
            color="primary"
            sx={{
              fontWeight: 700,
              fontSize: 16,
              lineHeight: 1.2
            }}>
            {partner?.person?.vorname || ''} {partner?.person?.nachname || ''}
          </Typography>
          {/* Company */}
          <Typography
            sx={{
              color: '#7c7c7c',
              fontSize: 13,
              mb: 1
            }}>
            {partner?.firmenName}
          </Typography>
          <Stack spacing={2}>
            {partner?.telefon && (
              <Stack direction="row" spacing={1} alignItems="center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18px"
                  height="18px"
                  viewBox="0 0 24 24">
                  <path d="M0 0h24v24H0z" fill="none" />
                  <path
                    fill="currentColor"
                    d="m19.23 15.26l-2.54-.29a1.99 1.99 0 0 0-1.64.57l-1.84 1.84a15.05 15.05 0 0 1-6.59-6.59l1.85-1.85c.43-.43.64-1.03.57-1.64l-.29-2.52a2 2 0 0 0-1.99-1.77H5.03c-1.13 0-2.07.94-2 2.07c.53 8.54 7.36 15.36 15.89 15.89c1.13.07 2.07-.87 2.07-2v-1.73c.01-1.01-.75-1.86-1.76-1.98"
                  />
                </svg>

                <Link href={`tel:${partner?.telefon.replace(/[^\d+]/g, '')}`} underline="hover">
                  <Typography variant="label2" color="primary" fontSize={14}>
                    {partner?.telefon}
                  </Typography>
                </Link>
              </Stack>
            )}

            {partner?.fax && (
              <Stack direction="row" spacing={1} alignItems="center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18px"
                  height="18px"
                  viewBox="0 0 2048 2048">
                  <path d="M0 0h2048v2048H0z" fill="none" />
                  <path
                    fill="currentColor"
                    d="M320 1024q26 0 45 19t19 45t-19 45t-45 19t-45-19t-19-45t19-45t45-19m1216-640q107 0 205 49q90 45 149 118t94 162t50 185t14 190q0 93-14 190t-49 185t-95 161t-149 119q-98 49-205 49h-128v256H384v-256H0V896q0-27 10-50t27-40t41-28t50-10h256V0h1024v384zM512 768h768V128H512zm768 640H512v512h768zm256-128V896H128v768h256v-384zm0 384q74 0 131-26t100-70t72-102t47-122t26-130t8-126t-8-126t-25-130t-47-122t-72-102t-100-70t-132-26h-64q-26 0-45 19t-19 45v128q0 28 13 41t32 19t42 5t41-1q27 0 50 10t40 27t28 41t10 50v384q0 27-10 50t-27 40t-41 28t-50 10h-40q-22 0-42 4t-33 18t-13 42v128q0 26 19 45t45 19z"
                  />
                </svg>
                <Link
                  href={`tel:${partner?.fax.replace(/[^\d+]/g, '')}`}
                  underline="hover"
                  fontSize={14}>
                  <Typography variant="label2" color="primary" fontSize={14}>
                    {partner?.fax}
                  </Typography>
                </Link>
              </Stack>
            )}

            {partner?.email && (
              <Stack direction="row" spacing={1} alignItems="start">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18px"
                  height="18px"
                  viewBox="0 0 32 32">
                  <path d="M0 0h32v32H0z" fill="none" />
                  <path
                    fill="currentColor"
                    d="M28 6H4a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h24a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2m-2.2 2L16 14.78L6.2 8ZM4 24V8.91l11.43 7.91a1 1 0 0 0 1.14 0L28 8.91V24Z"
                  />
                </svg>

                <Link href={`mailto:${partner?.email}`} underline="hover" fontSize={14}>
                  <Typography variant="label2" color="primary" fontSize={14}>
                    {partner?.email}
                  </Typography>
                </Link>
              </Stack>
            )}
          </Stack>
          <Divider sx={{ my: 1 }} />
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography variant="label2" fontSize={14}>
              <strong>Partner-ID:</strong> {partner?.partnerId || partnerID?.partnerId}
            </Typography>
            <IconButton
              onClick={() => handleCopy(partner?.partnerId || partnerID?.partnerId)}
              size="small"
              style={{ marginLeft: '15px' }}>
              <Icon icon={copied ? 'mdi:check' : 'mdi:content-copy'} width="18" height="18" />
            </IconButton>
          </Stack>
        </Box>
      </Stack>

      {/* <Box mt={1}>
        <Link
          href={`https://${partner?.website}`}
          target="_blank"
          underline="hover"
          fontWeight={600}>
          Eintrag ansehen
        </Link>
      </Box> */}
    </Box>
  );
}
