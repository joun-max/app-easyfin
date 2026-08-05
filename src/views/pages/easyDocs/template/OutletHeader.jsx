import {
  Box,
  Typography,
  Stack,
  Skeleton,
  Button,
  CircularProgress,
  Modal,
  IconButton,
  Tooltip,
  useMediaQuery,
  Menu,
  MenuItem
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import OfferBox from './OfferBox';
import { downloadEp2CaseDocumentApi, getCustomerData } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import ToggleTabs from '../molecules/ToggleTabs';
import { useDispatch, useSelector } from 'react-redux';
import { setCustomerDetails, setRolesModal } from '@/redux/slices/documentSlice';
import { navigatorCheck } from '@/utils/hepler';
import MuiModal from '@/views/components/molecules/MuiModal';
import ModalWithoutHeader from '@/views/components/molecules/ModalWithoutHeader';
import AdditionalRoles from './AdditionalRoles';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import Translations from '@/layouts/components/Translations';
import Link from 'next/link';
import configs from '@/configs/config';
import ParticipantViewModal from './ParticipantViewModal';
import Ep2UploadModal from './Ep2UploadModal';

function OutletHeader({
  offerLoading,
  offers,
  activeOfferDetails,
  activeOffer,
  setActiveOffer,
  setActiveOfferDetails,
  viewSwitch,
  handleViewSwitch
}) {
  const { user } = useAuth();
  const router = useRouter();
  const { id } = router.query;
  const customerDetails = useSelector((state) => state.document.customerDetails);
  const documentList = useSelector((state) => state.document.documentList);
  const [downloadLoader, setDownloadLoader] = useState(false);
  const dispatch = useDispatch();
  const rolesModal = useSelector((state) => state.document.rolesModal);
  const [customerViewModal, setCustomerViewModal] = useState(false);
  const [ep2UploadModal, setEp2UploadModal] = useState(false);
  const downMD = useMediaQuery((theme) => theme.breakpoints.down('md'));

  const hasDocumentPages = documentList.some((item) =>
    item.documentSlots?.some(
      (slot) => Array.isArray(slot.documentPages) && slot.documentPages.length > 0
    )
  );

  const buttonId = `${id}-button`;
  const menuId = `${id}-menu`;
  const [anchorEl, setAnchorEl] = React.useState(null);
  const open = Boolean(anchorEl);
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };
  
  const style = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: '50vw',
    minHeight: '60vh',
    maxHeight: '85vh',
    overflow: 'hidden',
    overflowY: 'auto',
    // borderRadius: '15px',
    bgcolor: 'background.paper'
  };

  const fetchCustomerDetails = async (formData) => {
    try {
      let res = await getCustomerData(id);
      if (res && res?.data?.success && !res?.data?.error) {
        // setCustomerDetails(res?.data?.data);

        dispatch(setCustomerDetails(res?.data?.data));
      } else {
        toast.error(res?.data?.error?.message || 'Failed to upload files');
      }
    } catch (error) {
      toast.error(error);
    } finally {
    }
  };

  const handleEp2UploadModal = () => {
    setEp2UploadModal(true);
  };
  const handleEp2UploadModalClose = () => {
    setEp2UploadModal(false);
  };

  const downloadDocuments = async (e) => {
    setDownloadLoader(true);
    try {
      let senData = {
        offerId: activeOffer,
        caseId: id
      };
      let res;
      // res = await downloadCaseDocumentApi(id);
      res = await downloadEp2CaseDocumentApi(id, senData);

      if (res?.data && res?.data?.success) {
        if (res?.data?.data?.url) {
          navigatorCheck(res?.data?.data?.url);
        } else {
          toast.error('Download url missing');
        }
      } else {
        toast.error(res?.error?.message || 'Failed to fetch document');
      }
    } catch (error) {
      toast.error(error?.message || 'An error occurred');
    } finally {
      setDownloadLoader(false);
    }
  };

  const addCaseRoles = () => {
    dispatch(setRolesModal(true));
    // setRolesModal(true);
  };
  const handleCloseAddCaseRole = () => {
    dispatch(setRolesModal(false));
  };
  const viewCustomeList = () => {
    setCustomerViewModal(true);
  };

  useEffect(() => {
    fetchCustomerDetails();
  }, [router]);

  const bactTocase = () => {
    router.push(`/easybaufi/${id}`);
  };

  return (
    <Box>
      <Box className="header_main-flex">
        <Box className="header_info">
          <Box>
            <Stack direction="row" gap={2} alignItems={'center'}>
              <Typography
                as="p"
                variant="label3"
                sx={{ color: 'rgba(34, 34, 34, 1)', width: 'min-content', fontSize: '13px' }}>
                {customerDetails?.caseId && (
                  <Link href={`${configs.appURL}/easybaufi/${id}`}>
                    <Tooltip title="Zurück zur Vorgangsauswahl" arrow placement="top">
                      <Button
                        size="small"
                        onClick={bactTocase}
                        className={'back_to_case'}
                        sx={{
                          '&:hover': {
                            background: '#1a83cb26 !important',
                            border: '1px solid #1A83CB !important'
                          }
                        }}>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="1em"
                          height="1em"
                          viewBox="0 0 24 24"
                          className={'back_to_case_icon'}>
                          <path d="M0 0h24v24H0z" fill="none" />
                          <path
                            fill="currentColor"
                            fill-rule="evenodd"
                            d="M10.53 5.47a.75.75 0 0 1 0 1.06l-4.72 4.72H20a.75.75 0 0 1 0 1.5H5.81l4.72 4.72a.75.75 0 1 1-1.06 1.06l-6-6a.75.75 0 0 1 0-1.06l6-6a.75.75 0 0 1 1.06 0"
                            clip-rule="evenodd"
                          />
                        </svg>
                        Vorgänge
                      </Button>
                      {/* <Typography
                        as="span"
                        variant="label3"
                        color={'primary'}
                        sx={{ fontSize: '13px' }}>
                        {customerDetails?.caseId}
                      </Typography> */}
                    </Tooltip>
                  </Link>
                )}
              </Typography>
              <Typography as="p">
                <svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} viewBox="0 0 24 24">
                  <path
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="m9 18l6-6l-6-6"></path>
                </svg>
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 1 }}>
                <Link href={`/customers/${customerDetails?.firstApplicant?.profileId}/overview`}>
                  <Tooltip
                    arrow
                    title={`${customerDetails?.firstApplicant?.firstName || ''} ${customerDetails?.firstApplicant?.lastName || ''}`}
                    placement="top">
                    <Typography
                      as="p"
                      variant="label3"
                      color={'primary'}
                      sx={{
                        fontSize: '13px',
                        textTransform: 'capitalize',
                        minWidth: '45px',
                        maxWidth: '10vw',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}>
                      {customerDetails?.firstApplicant?.firstName || ''}{' '}
                      {customerDetails?.firstApplicant?.lastName || ''}
                    </Typography>
                  </Tooltip>
                </Link>
                {customerDetails?.secondApplicant?.firstName && (
                  <>
                    <Typography
                      as="p"
                      variant="label3"
                      sx={{ fontSize: '13px', textTransform: 'capitalize' }}>
                      |
                    </Typography>
                    <Link
                      href={`/customers/${customerDetails?.secondApplicant?.profileId}/overview`}>
                      <Tooltip
                        arrow
                        title={`${customerDetails?.secondApplicant?.firstName || ''} ${customerDetails?.secondApplicant?.lastName || ''}`}
                        placement="top">
                        <Typography
                          as="p"
                          color={'primary'}
                          variant="label3"
                          sx={{
                            fontSize: '13px',
                            minWidth: '45px',
                            maxWidth: '10vw',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}>
                          {customerDetails?.secondApplicant?.firstName || ''}{' '}
                          {customerDetails?.secondApplicant?.lastName || ''}
                        </Typography>
                      </Tooltip>
                    </Link>
                  </>
                )}
              </Box>
            </Stack>
          </Box>
          <Box>
            {offerLoading && <Skeleton animation="wave" width={200} height={40} />}
            {!offerLoading && activeOffer && (
              <OfferBox
                activeOffer={activeOffer}
                activeOfferDetails={activeOfferDetails}
                offers={offers}
                setActiveOffer={setActiveOffer}
                setActiveOfferDetails={setActiveOfferDetails}
              />
            )}
          </Box>
          <Box></Box>
        </Box>
        <Box className="header_actions">
          <ToggleTabs activeTab={viewSwitch} onChange={handleViewSwitch} />
          {!downMD && (
            <>
              <button className="zip_btn" onClick={viewCustomeList}>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#1565C0"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />

                  <circle cx="12" cy="12" r="3" />
                </svg>
                Kundenansicht
              </button>
              <button className="zip_btn" onClick={addCaseRoles}>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#1565C0"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />

                  <circle cx="9" cy="7" r="4" />

                  <path d="M23 21v-2a4 4 0 00-3-3.87" />

                  <path d="M16 3.13a4 4 0 010 7.75" />
                </svg>
                Beteiligte
              </button>
              {activeOffer && (
                <button className="zip_btn" onClick={handleEp2UploadModal}>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#2196F3"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round">
                    <polyline points="16 16 12 12 8 16" />
                    <line x1="12" y1="12" x2="12" y2="21" />
                    <path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3" />
                  </svg>
                  EP2
                </button>
              )}
              <button className="zip_btn" onClick={downloadDocuments} disabled={!hasDocumentPages}>
                {downloadLoader ? (
                  <CircularProgress size={14} />
                ) : (
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#1565C0"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ marginRight: '4px' }}>
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                )}
                Zip
              </button>
            </>
          )}

          {/* <button className="zip_btn" onClick={bactTocase}>
            <Translations text="EASY_DOCS.BACK_TO_CASE" />
          </button> */}
          {downMD && (
            <>
              <IconButton
                id={buttonId}
                aria-controls={open ? menuId : undefined}
                aria-haspopup="true"
                aria-expanded={open}
                onClick={handleClick}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="1em"
                  height="1em"
                  viewBox="0 0 24 24">
                  <path d="M0 0h24v24H0z" fill="none" />
                  <path
                    fill="none"
                    stroke="currentColor"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              </IconButton>
              <Menu
                id={menuId}
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                sx={{ '& .MuiMenu-paper': { width: 280 } }}
                anchorOrigin={{
                  vertical: 'bottom',
                  horizontal: 'right'
                }}
                transformOrigin={{
                  vertical: 'top',
                  horizontal: 'right'
                }}
                slotProps={{
                  list: {
                    'aria-labelledby': buttonId
                  }
                }}>
                <MenuItem
                  onClick={() => {
                    viewCustomeList();
                    handleClose();
                  }}>
                  <Stack direction={'row'} alignItems={'center'} gap={2}>
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />

                      <circle cx="12" cy="12" r="3" />
                    </svg>
                    Kundenansicht
                  </Stack>
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    addCaseRoles();
                    handleClose();
                  }}>
                  <Stack direction={'row'} alignItems={'center'} gap={2}>
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round">
                      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />

                      <circle cx="9" cy="7" r="4" />

                      <path d="M23 21v-2a4 4 0 00-3-3.87" />

                      <path d="M16 3.13a4 4 0 010 7.75" />
                    </svg>
                    Beteiligte
                  </Stack>
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    downloadDocuments();
                    // handleClose();
                  }}>
                  <Stack direction={'row'} alignItems={'center'} gap={2}>
                    {downloadLoader ? (
                      <CircularProgress size={14} />
                    ) : (
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{ marginRight: '4px' }}>
                        <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" y1="15" x2="12" y2="3" />
                      </svg>
                    )}
                    Zip
                  </Stack>
                </MenuItem>
              </Menu>
            </>
          )}
        </Box>
      </Box>

      <Modal open={customerViewModal} onClose={() => setCustomerViewModal(false)}>
        <Box sx={style}>
          <ParticipantViewModal
            close={() => setCustomerViewModal(false)}
            activeOffer={activeOffer}
          />
        </Box>
      </Modal>

      {/* EP2 Upload */}
      <Modal open={ep2UploadModal} onClose={handleEp2UploadModalClose}>
        <Box sx={style}>
          <Ep2UploadModal
            close={handleEp2UploadModalClose}
            id={id}
            activeOffer={activeOffer}
            activeOfferDetails={activeOfferDetails}
          />
        </Box>
      </Modal>

      <MuiDrawer open={rolesModal} close={handleCloseAddCaseRole}>
        <AdditionalRoles close={handleCloseAddCaseRole} />
      </MuiDrawer>
    </Box>
  );
}

export default OutletHeader;
