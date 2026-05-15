import ManageDocument from '@/views/pages/customerDocuments/ManageDocument';
import {
  Box,
  Button,
  Container,
  Flex,
  Text,
  Popover,
  TextInput,
  Center,
  Skeleton,
  Tooltip,
  Loader
} from '@mantine/core';
import { FormatNumber } from '@/utils/Formator';

import Image from 'next/image';
import moment from 'moment';
import React, { useEffect, useState, useRef } from 'react';
import Style from '@/styles/pages/main.module.css';
import styles from '@/styles/components/caseHeader.module.css';
import { toast, ToastContainer } from 'react-toastify';
import { useRouter } from 'next/router';
import { Backdrop, CircularProgress, Typography } from '@mui/material';
import {
  downloadCaseDocumentApi,
  downloadEp2CaseDocumentApi,
  getCustomerData,
  sendEmail,
  uploadFileToCaseId
} from '@/services/api';
import { useDispatch, useSelector } from 'react-redux';
import { setUploadLoading, setFetchLoading } from '@/redux/slices/documentSlice';
import configs from '@/configs/config';
import Link from 'next/link';
import Ep2ManageDocument from '@/views/pages/customerDocuments/ep2Document/ep2ManageDocument';
import SavedOffers from '@/views/components/offer/SavedOffers';
import { generateSignedUrl, savedOffer, uploadViaSignedUrl } from '@/services/api/private';
import SavedOfferPopover from '@/views/components/offer/SavedOfferPopover';
import { sub } from 'date-fns';
import { AclSubjectEnum } from '@/configs/acl';
import { navigatorCheck } from '@/utils/hepler';
import { useAuth } from '@/hooks/useAuth';

const DocumentManagement = () => {
  const { user } = useAuth();
  const router = useRouter();
  const dispatch = useDispatch();
  const { id, offerId, integrationId, caseId, offerNumber, offerListId } = router.query;
  const [activeOffer, setActiveOffer] = useState(offerId || null);
  const [activeOfferDetails, setActiveOfferDetails] = useState(null);
  const [openOfferPoper, setOpenOfferPopper] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [file, setFile] = useState(null);
  const fileRef = useRef(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [customerDetails, setCustomerDetails] = useState(null);
  const [downloadLoader, setDownloadLoader] = useState(false);
  const [savedOffers, setSavedOffers] = useState(null);

  const getSavedOffers = async () => {
    // setOfferLoading(true);
    try {
      let offers = await savedOffer(id);
      if (offers && offers.success) {
        if (offerId) {
          const activeOfferData = offers.data.offers.find((offer) => offer.id === offerId);
          setActiveOfferDetails(activeOfferData);
        } else {
          setActiveOfferDetails(offers.data.offers[0]);
        }
        setActiveOffer(offerId || (offers.data.offers[0] && offers.data.offers[0]?.id));
        setSavedOffers(offers.data.offers);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const downloadDocuments = async (e) => {
    setDownloadLoader(true);
    try {
      let senData = {
        offerId: router?.query?.offerId,
        integrationId: router?.query?.integrationId,
        caseId: router?.query.caseId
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

  const fileChangeHandler = (e) => {
    // fileRef.current = null;
    const files = e.target.files;

    if (files && files.length > 0) {
      const file = files[0]; // first selected file
      setFile(file);
      if (
        file?.type !== 'image/png' &&
        file?.type !== 'image/jpeg' &&
        file?.type !== 'image/jpg' &&
        file?.type !== 'application/pdf'
      ) {
        toast.error('Incorrect file type(accepts PNG,JPEG,JPG,PDF)');
        return false;
      }

      if (file?.size > configs.maxFileSizeInKB) {
        toast.error('File size is too large. max size 25MB');
        return false;
      }

      // let formData = new FormData();
      // formData.append('documentCaseId', file);

      uploadToCase(file);
      // fileRef.current = null;
    }
  };
  const uploadToCase = async (formData) => {
    try {
      setActionLoading(true);
      let key = `media/${user?.roleData?.companyId}/cases/${id}/document/${Date.now().toString()}`;
      let contentType = formData?.type;
      let type = 'BANK_DOCUMENT';

      let resUrl = await generateSignedUrl({
        key,
        contentType,
        type
      });

      if (resUrl && resUrl.success && resUrl?.data) {
        let upload = await uploadViaSignedUrl({
          file: formData,
          contentType: contentType,
          url: resUrl?.data?.signedUrl
        });

        if (upload && upload?.status === 200) {
          let res = await uploadFileToCaseId(id, {
            name: formData.name,
            path: key,
            fileSize: formData.size,
            fileType: formData?.type
          });
          if (res && res?.data?.success) {
            dispatch(setFetchLoading(true));
            toast.success('Successfully Uploaded');
          } else {
            toast.error('Failed to save media');
          }
        } else {
          toast.error('Failed to upload document');
        }
      } else {
        toast.error('Failed to get aws signed URL');
      }
    } catch (error) {
      console.log('ERROR', error);
    } finally {
      setActionLoading(false);
    }
  };
  const fetchCustomerDetails = async (formData) => {
    try {
      let res = await getCustomerData(id);
      if (res && res?.data?.success && !res?.data?.error) {
        setCustomerDetails(res?.data?.data);
      } else {
        toast.error(res?.data?.error?.message || 'Failed to upload files');
      }
    } catch (error) {
      toast.error(error);
    } finally {
    }
  };
  const sendLinkToCustomer = async () => {
    try {
      let res = await sendEmail(id);
      if (res && res?.data?.success && !res?.data?.error) {
        toast.success('Email sent');
      } else {
        toast.error(res?.data?.error?.message || error);
      }
    } catch (error) {
      toast.error(error);
    } finally {
    }
  };
  useEffect(() => {
    if (id) {
      fetchCustomerDetails();
      getSavedOffers();
    }
  }, [router]);
  let customerUrl;
  if (router?.query?.offerId) {
    customerUrl = `${configs.publicURL}/case-documents/${id}?offerId=${router?.query?.offerId}`;
  } else if (integrationId && caseId) {
    customerUrl = `${configs.publicURL}/case-documents/${id}?integrationId=${router?.query?.integrationId}&caseId=${router?.query?.caseId}`;
  } else {
    customerUrl = `${configs.publicURL}/case-documents/${id}`;
  }

  return (
    <>
      <header className={styles.case_file_header}>
        <Container fluid>
          <Flex direction={'row'} align="center" gap={'2rem'}>
            <Box>
              <Flex direction="row" align={'center'}>
                <div>
                  <Text size="sm" fw={500}>
                    Fallübersicht
                  </Text>
                </div>
                <div>
                  <Text>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={18}
                      height={18}
                      viewBox="0 0 24 24"
                      style={{ margin: '0 5px' }}>
                      <path
                        fill="currentColor"
                        d="M9.879 17.243a1 1 0 0 1-.707-1.707L12.707 12L9.172 8.464a1 1 0 0 1 1.414-1.414l4.242 4.243a1 1 0 0 1 0 1.414l-4.242 4.243a1 1 0 0 1-.707.293"></path>
                    </svg>
                  </Text>
                </div>
                <div>
                  <Text size="sm" fw={500}>
                    {customerDetails?.profileId?.data?.firstName || ''}{' '}
                    {customerDetails?.profileId?.data?.lastName || ''}
                  </Text>
                </div>
                <div style={{ margin: '0 0 0 24px' }}>
                  {offerId && (
                    <Popover
                      opened={openOfferPoper}
                      onChange={setOpenOfferPopper}
                      // withOverlay
                      // overlayProps={{ zIndex: 10000, blur: '0px' }}
                      // zIndex={10001}
                      trapFocus
                      withArrow
                      shadow="md"
                      clickOutsideEvents={['mouseup', 'touchend']}
                      position="bottom-start">
                      <Popover.Target>
                        <Button
                          justify="space-between"
                          variant="outline"
                          onClick={() => setOpenOfferPopper((o) => !o)}
                          size="lg"
                          p={'0 12px'}
                          rightSection={
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width={25}
                              height={25}
                              viewBox="0 0 20 20"
                              style={{
                                // marginLeft: '8px',
                                transform: openOfferPoper ? 'rotate(180deg)' : '',
                                transition: 'all 0.3s ease-in-out'
                              }}>
                              <g fill="currentColor">
                                <path d="m16.64 8.268l-6 5c-1.024.854-2.304-.683-1.28-1.536l6-5c1.024-.854 2.305.683 1.28 1.536"></path>
                                <path d="m4.64 6.732l6 5c1.024.853-.256 2.39-1.28 1.536l-6-5c-1.024-.853.256-2.39 1.28-1.536"></path>
                              </g>
                            </svg>
                          }>
                          {activeOfferDetails ? (
                            <Flex
                              direction={'row'}
                              alignItems={'center'}
                              gap={8}
                              style={{
                                paddingRight: '10px',
                                borderRight: '1px solid var(--mantine-color-brand-5)',
                                alignSelf: 'stretch'
                              }}>
                              <Box style={{ alignSelf: 'center' }}>
                                <Flex
                                  direction={'row'}
                                  alignItems={'center'}
                                  gap={'sm'}
                                  data-productProviderId={
                                    activeOfferDetails?.produktAnbieter?.produktAnbieterId
                                  }>
                                  <Box flexShrink={0}>
                                    <Box sx={{ borderRadius: '8px', boxShadow: 4 }}>
                                      <Image
                                        src={
                                          activeOfferDetails?.produktAnbieter?._links?.logo?.href
                                        }
                                        width={20}
                                        height={20}
                                        //   sx={{ width: '100%', height: 'auto' }}
                                        alt={`${activeOfferDetails?.produktAnbieter?.produktAnbieterId}`}
                                      />
                                    </Box>
                                  </Box>
                                  <Box>
                                    <Tooltip label={activeOfferDetails?.produktAnbieter?.name}>
                                      <Typography
                                        as="p"
                                        variant="label4"
                                        color={'primary'}
                                        sx={{
                                          textAlign: 'left',
                                          width: 200,
                                          overflow: 'hidden',
                                          whiteSpace: 'nowrap',
                                          textOverflow: 'ellipsis'
                                        }}>
                                        {activeOfferDetails?.produktAnbieter?.name}
                                      </Typography>
                                    </Tooltip>
                                    <Flex direction={'row'} alignItems={'center'} gap={4}>
                                      <Typography variant="label1" as="p">
                                        {activeOfferDetails?.pool?.label}
                                      </Typography>
                                      <Typography variant="label4" as="p" sx={{ fontSize: '12px' }}>
                                        ({activeOfferDetails?.pool?.caseId})
                                      </Typography>
                                    </Flex>
                                  </Box>
                                </Flex>
                              </Box>
                              <Box style={{ alignSelf: 'center' }}>
                                <Text
                                  fw={400}
                                  size={'11px'}
                                  mb={2}
                                  style={{
                                    color: 'var(--mantine-color-grey-3)'
                                  }}>
                                  Soll / Effektiv
                                </Text>
                                <Text fw={500} size={'14px'}>
                                  {FormatNumber(activeOfferDetails?.sollZins)} % /{' '}
                                  {FormatNumber(activeOfferDetails?.effektivZins)} %
                                </Text>
                              </Box>
                            </Flex>
                          ) : (
                            <Loader size="xs" />
                          )}
                        </Button>
                      </Popover.Target>
                      <Popover.Dropdown>
                        <NoOfferUI
                          id={id}
                          popup={true}
                          activeOffer={activeOffer}
                          close={setOpenOfferPopper}
                          setActiveOfferDetails={setActiveOfferDetails}
                          savedOffers={savedOffers}
                        />
                      </Popover.Dropdown>
                    </Popover>
                  )}
                </div>
              </Flex>
            </Box>
            <Box className="ml-auto">
              {/* {(offerId || (integrationId && caseId && offerNumber && offerListId)) && ( */}
              <Flex direction="row" align="center" gap="16px">
                <Box>
                  <Button variant="transparent" size="xs" p={0} style={{ cursor: 'not-allowed' }}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={18}
                      height={18}
                      viewBox="0 0 1664 1664"
                      style={{ color: 'var(--mantine-color-grey-4)' }}>
                      <path
                        fill="currentColor"
                        d="m1190 581l293-293l-107-107l-293 293zm447-293q0 27-18 45L333 1619q-18 18-45 18t-45-18L45 1421q-18-18-18-45t18-45L1331 45q18-18 45-18t45 18l198 198q18 18 18 45M286 98l98 30l-98 30l-30 98l-30-98l-98-30l98-30l30-98zm350 162l196 60l-196 60l-60 196l-60-196l-196-60l196-60l60-196zm930 478l98 30l-98 30l-30 98l-30-98l-98-30l98-30l30-98zM926 98l98 30l-98 30l-30 98l-30-98l-98-30l98-30l30-98z"
                        strokeWidth={41.5}
                        stroke="currentColor"></path>
                    </svg>
                  </Button>
                </Box>
                <Box>
                  <Button
                    variant="transparent"
                    size="xs"
                    p={0}
                    style={{ cursor: 'pointer' }}
                    onClick={sendLinkToCustomer}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={18}
                      height={18}
                      viewBox="0 0 1792 1792"
                      style={{ color: 'var(--mantine-color-grey-4)' }}>
                      <path
                        fill="currentColor"
                        d="M1764 11q33 24 27 64l-256 1536q-5 29-32 45q-14 8-31 8q-11 0-24-5l-453-185l-242 295q-18 23-49 23q-13 0-22-4q-19-7-30.5-23.5T640 1728v-349l864-1059l-1069 925l-395-162q-37-14-40-55q-2-40 32-59L1696 9q15-9 32-9q20 0 36 11"
                        strokeWidth={45}
                        stroke="currentColor"></path>
                    </svg>
                  </Button>
                </Box>
                {/* CUSTOMER LINK */}
                <Box>
                  <Link href={customerUrl ?? '#'} target="_blank" rel="noopener noreferrer">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={18}
                      height={18}
                      viewBox="0 0 512 512"
                      style={{ color: 'var(--mantine-color-grey-4)' }}>
                      <path
                        fill="currentColor"
                        d="M152.1 38.2c9.9 8.9 10.7 24 1.8 33.9l-72 80c-4.4 4.9-10.6 7.8-17.2 7.9s-12.9-2.4-17.6-7L7 113c-9.3-9.4-9.3-24.6 0-34s24.6-9.4 33.9 0L63 101.1l55.1-61.2c8.9-9.9 24-10.7 33.9-1.8zm0 160c9.9 8.9 10.7 24 1.8 33.9l-72 80c-4.4 4.9-10.6 7.8-17.2 7.9s-12.9-2.4-17.6-7L7 273c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0L63 261.2l55.1-61.2c8.9-9.9 24-10.7 33.9-1.8zM224 96c0-17.7 14.3-32 32-32h224c17.7 0 32 14.3 32 32s-14.3 32-32 32H256c-17.7 0-32-14.3-32-32m0 160c0-17.7 14.3-32 32-32h224c17.7 0 32 14.3 32 32s-14.3 32-32 32H256c-17.7 0-32-14.3-32-32m-64 160c0-17.7 14.3-32 32-32h288c17.7 0 32 14.3 32 32s-14.3 32-32 32H192c-17.7 0-32-14.3-32-32M48 368a48 48 0 1 1 0 96a48 48 0 1 1 0-96"
                        strokeWidth={13}
                        stroke="currentColor"></path>
                    </svg>
                  </Link>
                </Box>
                <Box>
                  {/* NOTIFICATION */}
                  <Button
                    variant="transparent"
                    size="xs"
                    style={{
                      cursor: 'not-allowed',
                      borderLeft: '1px solid var(--mantine-color-grey-4)',
                      borderRight: '1px solid var(--mantine-color-grey-4)'
                    }}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={16.25}
                      height={18}
                      viewBox="0 0 448 512"
                      style={{ color: 'var(--mantine-color-grey-4)' }}>
                      <path
                        fill="currentColor"
                        d="M224 512c35.32 0 63.97-28.65 63.97-64H160.03c0 35.35 28.65 64 63.97 64m215.39-149.71c-19.32-20.76-55.47-51.99-55.47-154.29c0-77.7-54.48-139.9-127.94-155.16V32c0-17.67-14.32-32-31.98-32s-31.98 14.33-31.98 32v20.84C118.56 68.1 64.08 130.3 64.08 208c0 102.3-36.15 133.53-55.47 154.29c-6 6.45-8.66 14.16-8.61 21.71c.11 16.4 12.98 32 32.1 32h383.8c19.12 0 32-15.6 32.1-32c.05-7.55-2.61-15.27-8.61-21.71"
                        strokeWidth={13}
                        stroke="currentColor"></path>
                    </svg>
                  </Button>
                </Box>
                <Box>
                  {/* Upload to case */}
                  {/* <Button variant="transparent" size="xs" p={0} onClick={uploadToCase}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={22}
                      height={22}
                      viewBox="0 0 256 256"
                      style={{ color: 'var(--mantine-color-grey-4)' }}>
                      <path
                        fill="currentColor"
                        d="M74.34 77.66a8 8 0 0 1 0-11.32l48-48a8 8 0 0 1 11.32 0l48 48a8 8 0 0 1-11.32 11.32L136 43.31V128a8 8 0 0 1-16 0V43.31L85.66 77.66a8 8 0 0 1-11.32 0M240 136v64a16 16 0 0 1-16 16H32a16 16 0 0 1-16-16v-64a16 16 0 0 1 16-16h68a4 4 0 0 1 4 4v3.46c0 13.45 11 24.79 24.46 24.54A24 24 0 0 0 152 128v-4a4 4 0 0 1 4-4h68a16 16 0 0 1 16 16m-40 32a12 12 0 1 0-12 12a12 12 0 0 0 12-12"></path>
                    </svg>
                  </Button> */}
                  <label htmlFor="side_upload-file" style={{ cursor: 'pointer' }}>
                    <div>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={22}
                        height={22}
                        viewBox="0 0 256 256"
                        style={{ color: 'var(--mantine-color-grey-4)' }}>
                        <path
                          fill="currentColor"
                          d="M74.34 77.66a8 8 0 0 1 0-11.32l48-48a8 8 0 0 1 11.32 0l48 48a8 8 0 0 1-11.32 11.32L136 43.31V128a8 8 0 0 1-16 0V43.31L85.66 77.66a8 8 0 0 1-11.32 0M240 136v64a16 16 0 0 1-16 16H32a16 16 0 0 1-16-16v-64a16 16 0 0 1 16-16h68a4 4 0 0 1 4 4v3.46c0 13.45 11 24.79 24.46 24.54A24 24 0 0 0 152 128v-4a4 4 0 0 1 4-4h68a16 16 0 0 1 16 16m-40 32a12 12 0 1 0-12 12a12 12 0 0 0 12-12"></path>
                      </svg>
                    </div>
                    <input
                      type="file"
                      id="side_upload-file"
                      style={{ display: 'none' }}
                      ref={fileRef}
                      onClick={(e) => {
                        e.currentTarget.value = '';
                      }}
                      onChange={fileChangeHandler}
                    />
                  </label>
                </Box>

                <Box>
                  {/* All document download */}
                  {!downloadLoader ? (
                    <Button variant="transparent" size="xs" p={0} disabled>
                      {/* //onClick={downloadDocuments} */}
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={22}
                        height={22}
                        viewBox="0 0 256 256"
                        style={{ color: 'var(--mantine-color-grey-4)' }}>
                        <path
                          fill="currentColor"
                          d="M74.34 85.66a8 8 0 0 1 11.32-11.32L120 108.69V24a8 8 0 0 1 16 0v84.69l34.34-34.35a8 8 0 0 1 11.32 11.32l-48 48a8 8 0 0 1-11.32 0ZM240 136v64a16 16 0 0 1-16 16H32a16 16 0 0 1-16-16v-64a16 16 0 0 1 16-16h52.4a4 4 0 0 1 2.83 1.17L111 145a24 24 0 0 0 34 0l23.8-23.8a4 4 0 0 1 2.8-1.2H224a16 16 0 0 1 16 16m-40 32a12 12 0 1 0-12 12a12 12 0 0 0 12-12"></path>
                      </svg>
                    </Button>
                  ) : (
                    <CircularProgress size={12} />
                  )}
                </Box>
              </Flex>
              {/*  )} */}
            </Box>
          </Flex>
        </Container>
      </header>
      <Container fluid p={0} style={{ position: 'relative' }}>
        <Flex className={Style.case_file_editor}>
          {/* <ManageDocument /> */}
          {offerId || (integrationId && caseId && offerNumber && offerListId) ? (
            <Ep2ManageDocument />
          ) : (
            <>
              {savedOffers && Array.isArray(savedOffers) && savedOffers.length > 0 ? (
                <NoOfferUI
                  id={id}
                  setActiveOfferDetails={setActiveOfferDetails}
                  savedOffers={savedOffers}
                />
              ) : (
                <Ep2ManageDocument />
              )}
            </>
          )}
        </Flex>
      </Container>
      {/* <ToastContainer position="botton-left" /> */}
      <Backdrop open={actionLoading} sx={{ zIndex: 9999 }}>
        <CircularProgress />
      </Backdrop>
    </>
  );
};

DocumentManagement.acl = { action: 'manage', subject: AclSubjectEnum.LOAN_APPLICATIONS };

export default DocumentManagement;

const NoOfferUI = ({
  savedOffers = null,
  id,
  popup = false,
  activeOffer,
  close,
  setActiveOfferDetails
}) => {
  const [loading, setLoading] = useState(false);

  const route = useRouter();

  if (!activeOffer && savedOffers && Array.isArray(savedOffers) && savedOffers.length && !popup) {
    setActiveOfferDetails(savedOffers[0]);
    route.push(`/manage/documents/${id}?offerId=${savedOffers[0]?.id}`);
  }

  if (!savedOffers && !Array.isArray(savedOffers) && !popup) {
    return null;
  }

  return (
    <Box
      className={
        !popup && !loading && savedOffers && Array.isArray(savedOffers) && savedOffers.length === 0
          ? Style.CenterBox
          : Style.poperOverBox
      }>
      {loading && popup && (
        <Flex
          direction={'column'}
          justify={'center'}
          align="center"
          gap={'16'}
          style={{ height: '100%' }}>
          <Skeleton height={90} width="100%" radius="sm" animate />
          <Skeleton height={90} width="100%" radius="sm" animate />
          <Skeleton height={90} width="100%" radius="sm" animate />
          <Skeleton height={90} width="100%" radius="sm" animate />
        </Flex>
      )}

      {Array.isArray(savedOffers) && savedOffers.length === 0 && !loading && (
        <>
          <Text size="lg" fw={500} style={{ textAlign: 'center' }}>
            Für diesen Fall wurden keine Angebote erstellt/gespeichert. Um die Dokumentenliste
            anzuzeigen, erstellen Sie bitte ein Angebot für den Fall.
          </Text>
          <Link href={`/easybaufi/${id}`} style={{ textAlign: 'center' }}>
            <Button mt={16}>Zum Fall zurückkehren</Button>
          </Link>
        </>
      )}

      {savedOffers && Array.isArray(savedOffers) && savedOffers.length > 0 && !loading && (
        <>
          {/* {!popup && (
            <Text size="xl" fw={600} style={{ textAlign: 'center' }}>
              Um die Dokumentliste anzuzeigen, müssen Sie ein Angebot auswählen{' '}
            </Text>
          )} */}
          {popup && (
            <SavedOfferPopover
              offers={savedOffers}
              applicationId={id}
              activeOffer={activeOffer}
              close={close}
              setActiveOfferDetails={setActiveOfferDetails}
            />
          )}
        </>
      )}
    </Box>
  );
};
