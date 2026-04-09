import { useAuth } from '@/hooks/useAuth';
import { setSingleCustomer, setLoading } from '@/redux/slices/customerSlice';
import { allCustomerApi, generateSignedUrl, uploadViaSignedUrl } from '@/services/api/private';
import {
  CustomerOverview,
  CustomerRelationshipApi,
  deleteCustomerDocument,
  getCustomerDocument,
  RemoveRelationship,
  saveCustomerDocument
} from '@/services/api/private/Customer';
import ErrorBoundary from '@/services/ErrorBoundary';
import { formatPhoneNumber, getCountryName, groupByType } from '@/utils/hepler';
import Dcard from '@/views/components/Cards/Dcard';
import CustomerLayout from '@/views/layouts/CustomerLayout';
import Documnet from '@/views/pages/customers/Documnet';
import * as yup from 'yup';
import { useFormik } from 'formik';
import { Icon } from '@iconify/react';
import {
  Stack,
  Typography,
  Box,
  Grid,
  Chip,
  Button,
  LinearProgress,
  Drawer,
  IconButton,
  FormControl,
  Autocomplete,
  TextField,
  FormHelperText,
  Select,
  Backdrop,
  CircularProgress
} from '@mui/material';
import Link from 'next/link';

import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';
import Translations from '@/layouts/components/Translations';
import { CsFormLabel } from '@/@core/components/styledComponents';
import { BusinessRelationshipEnum, RelationshipEnum } from '@/utils/LoanAppEnums';
import moment from '@/utils/momentWithLocale';
import GerneralCustomer from '@/views/pages/customers/GerneralCustomer';
import BusinesCustomer from '@/views/pages/customers/BusinesCustomer';
import EditOverview from '@/views/pages/customers/EditOverview';
import configs from '@/configs/config';
import { set } from 'lodash';

function Overview(props) {
  const dispatch = useDispatch();
  const overview = useSelector((state) => state.customer.customer);
  const loading = useSelector((state) => state.customer.loading);
  const [contactsGroup, setContactsGroup] = useState([]);
  const [relationShipEl, setRelationShipEl] = useState(false);
  const { customers, addAllCustomer, user } = useAuth();
  const [reload, setReload] = useState(false);
  const [isMainaddress, setIsMainAddress] = useState(false);
  const [editOverview, setEditOverview] = useState(false);
  const [customerDocuments, setCustomerDocuments] = useState([]);
  const [documentLoading, setDocumentLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState({});
  const initialValues = {
    customer: '',
    relationshipType: '',
    value: ''
  };

  const handleEditOpen = () => setEditOverview(true);
  const handleEdiClose = () => {
    setReload((prev) => !prev);
    setEditOverview(false);
  };

  const schema = yup.object().shape({
    customer: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    relationshipType: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    value: yup.string().when('relationshipType', {
      is: 'SONSTIGES',
      then: (schema) => schema.required(<Translations text="ERRORS.FEILD_REQUIRED" />),
      otherwise: (schema) => schema.notRequired()
    })
  });

  const formik = useFormik({
    initialValues: initialValues,
    validationSchema: schema,
    onSubmit: (values) => {
      addRelation(values);
    }
  });

  const addRelation = async (values) => {
    dispatch(setLoading(true));
    try {
      let res = await CustomerRelationshipApi(props.id, values);
      if (res && res.success) {
        toast.success('Successfully added relation.');
        getOverview();
      } else {
        if (res && !res.success && res?.response?.data?.error) {
          toast.error(res?.response?.data?.error?.message);
        } else {
          toast.error('Failed to add relation');
        }
      }
    } catch (error) {
      toast.error(error);
    } finally {
      dispatch(setLoading(false));
      closeRelationShip();
    }
  };
  const openRelationShip = () => {
    setRelationShipEl(true);
  };
  const closeRelationShip = () => {
    setRelationShipEl(false);
  };
  useEffect(() => {
    getCustomers();
  }, []);
  const getCustomers = () => {
    dispatch(setLoading(true));
    try {
      allCustomerApi()
        .then((res) => {
          if (res && res.success) {
            addAllCustomer(res.data.customers);
          } else {
            toast.error('Failed to fetch customers', {
              position: toast.POSITION.BOTTOM_LEFT
            });
          }
        })
        .catch(() => {});
    } catch (error) {
      toast.error('Somthing went wrong', {
        position: toast.POSITION.BOTTOM_LEFT
      });
    } finally {
      dispatch(setLoading(false));
    }
  };

  const getOverview = async () => {
    dispatch(setLoading(true));
    try {
      let profile = await CustomerOverview(props.id);
      if (profile && profile.success) {
        let isMainAddress =
          Array.isArray(profile?.data?.profile?.data?.addresses) &&
          profile?.data?.profile?.data?.addresses.find((item) => item?.isMain);
        setIsMainAddress(isMainAddress);
        dispatch(setSingleCustomer(profile.data.profile));
        if (profile.data.profile.contacts) {
          let contactGroup = groupByType(profile.data.profile.contacts, '@type');
          if (contactGroup) {
            setContactsGroup(contactGroup);
          }
        }

        dispatch(setLoading(false));
      }
    } catch (error) {
      toast.error(error);
      dispatch(setLoading(false));
    }
  };

  const deleteRelationship = async (relationId) => {
    dispatch(setLoading(true));
    try {
      let res = await RemoveRelationship(props.id, relationId);
      if (res && res.success) {
        let reomved = overview?.data?.relationships.filter((item) => item._id !== relationId);

        dispatch(
          setSingleCustomer({ ...overview, data: { ...overview.data, relationships: reomved } })
        );
      } else {
        if (res && !res.success && res.response?.data?.error) {
          toast.error(res.response?.data?.error?.message);
        } else {
          toast.error('Failed to remove relationship');
        }
      }
    } catch (error) {
      toast.error(error);
    } finally {
      dispatch(setLoading(false));
      setReload((prev) => !prev);
    }
  };

  const getDocuments = async () => {
    try {
      let res = await getCustomerDocument(props?.id);
      if (res && res.success) {
        setCustomerDocuments(res?.data);
      } else {
        toast.error('Failed to fetch documents');
      }
    } catch (error) {
      console.log(error);
      toast.error(JSON.stringify(error));
    }
  };

  const removeDocumnet = async (documentId) => {
    try {
      setRemoving({ documentId: true });
      let res = await deleteCustomerDocument(props?.id, documentId);
      if (res && res.success) {
        let remainingDocuments = customerDocuments.filter((doc) => doc._id !== documentId);
        setCustomerDocuments(remainingDocuments);
        toast.success('Document removed successfully');
      } else {
        toast.error('Failed to remove document');
      }
    } catch (error) {
      toast.error('Failed to remove document');
    } finally {
      setRemoving({ documentId: false });
    }
  };

  const uploadDocument = async (data) => {
    try {
      setUploading(true);

      if (
        data?.file?.type !== 'image/png' &&
        data?.file?.type !== 'image/jpeg' &&
        data?.file?.type !== 'image/jpg' &&
        data?.file?.type !== 'application/pdf'
      ) {
        toast.error('Incorrect file type(accepts PNG,JPEG,JPG,PDF)');
        return false;
      }

      if (data?.file?.size > configs.maxFileSizeInKB) {
        toast.error('File size is too large. max size 25MB');
        return false;
      }

      const exists =
        customerDocuments && customerDocuments.some((doc) => doc['@type'] === data['@type']);

      if (exists) {
        toast.error('Document of this type already exists');
        return false;
      }

      let key = `media/cutomer/${props.id}/document/${Date.now().toString()}`;
      let contentType = data?.file?.type;
      let type = 'BANK_DOCUMENT';

      let resUrl = await generateSignedUrl({
        key,
        contentType,
        type
      });

      if (resUrl && resUrl.success && resUrl?.data) {
        let upload = await uploadViaSignedUrl({
          file: data?.file,
          contentType: contentType,
          url: resUrl?.data?.signedUrl
        });

        if (upload && upload?.status === 200) {
          let sendData = {
            path: key,
            title: data?.documentName,
            fileSize: data?.file?.size,
            fileType: data?.file?.type,
            fileName: data?.file?.name,
            category: data?.documentCategory,
            visibleToCustomer: data?.visibleToCustomer,
            type: data?.['@type']
          };
          let res = await saveCustomerDocument(props?.id, sendData);
          if (res && res.success) {
            toast.success('Document uploaded successfully');
            getDocuments();
          } else {
            toast.error('Failed to save document');
          }
        } else {
          toast.error('Failed to upload document');
        }
      }
    } catch (error) {
      console.log(error);
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    getDocuments();
  }, []);

  useEffect(() => {
    if (props.id) {
      getOverview();
    }
  }, [dispatch, reload, props.id]);

  return (
    <>
      <CustomerLayout id={props.id}>
        <Box>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <ErrorBoundary>
              <Dcard icon="tabler:phone">
                {overview?.data?.contacts &&
                  overview?.data?.contacts.length > 0 &&
                  (overview?.data?.contacts.find((contact) => contact['@type'] === 'TELEPHONE') ||
                    overview?.data?.contacts.find((contact) => contact['@type'] === 'MOBILE')) && (
                    <Box as="ul" sx={{ listStyle: 'none' }} m={0} p={4}>
                      {overview?.data?.contacts &&
                        overview?.data?.contacts.length > 0 &&
                        overview?.data?.contacts &&
                        overview?.data?.contacts.find(
                          (contact) => contact['@type'] === 'TELEPHONE'
                        ) && (
                          <Box as="li" padding="5px 8px">
                            <Typography as="p">Telefon</Typography>
                          </Box>
                        )}

                      {overview?.data?.contacts && overview?.data?.contacts.length > 0 && (
                        <>
                          {overview?.data?.contacts &&
                            overview?.data?.contacts.map((contact, index) => {
                              if (contact['@type'] === 'TELEPHONE') {
                                return (
                                  <Box as="li" padding="5px 8px">
                                    <Link href={`tel:${contact?.value}`}>
                                      <Typography
                                        as="span"
                                        variant="label1"
                                        sx={{ display: 'flex', alignItems: 'center' }}>
                                        {formatPhoneNumber(contact?.value)}
                                        {contact?.stared && (
                                          <Icon icon="material-symbols-light:star" width={25} />
                                        )}
                                      </Typography>
                                    </Link>
                                  </Box>
                                );
                              }
                            })}
                        </>
                      )}

                      {overview?.data?.contacts &&
                        overview?.data?.contacts.length > 0 &&
                        overview?.data?.contacts &&
                        overview?.data?.contacts.find(
                          (contact) => contact['@type'] === 'MOBILE'
                        ) && (
                          <Box as="li" padding="5px 8px">
                            <Typography as="p">Mobil</Typography>
                          </Box>
                        )}

                      {overview?.data?.contacts && overview?.data?.contacts.length > 0 && (
                        <>
                          {overview?.data?.contacts.map((contact, index) => {
                            if (contact['@type'] === 'MOBILE') {
                              return (
                                <Box
                                  as="li"
                                  padding="5px 8px"
                                  key={`${contact?.value}_${index}_contact`}>
                                  <Link href={`tel:${contact?.value}`}>
                                    <Typography
                                      as="span"
                                      variant="label1"
                                      sx={{ display: 'flex', alignItems: 'center' }}>
                                      {formatPhoneNumber(contact?.value)}
                                      {contact?.stared && (
                                        <Icon icon="material-symbols-light:star" width={25} />
                                      )}
                                    </Typography>
                                  </Link>
                                </Box>
                              );
                            }
                          })}
                        </>
                      )}
                    </Box>
                  )}
              </Dcard>
            </ErrorBoundary>
            <ErrorBoundary>
              <Dcard icon="mdi-light:email">
                {overview?.data?.contacts &&
                  overview?.data?.contacts.length > 0 &&
                  overview?.data?.contacts.find((contact) => contact['@type'] === 'EMAIL') && (
                    <Box as="ul" sx={{ listStyle: 'none' }} m={0} p={4}>
                      {overview?.data?.contacts && overview?.data?.contacts.length > 0 && (
                        <>
                          {overview?.data?.contacts.map((contact, index) => {
                            if (contact['@type'] === 'EMAIL') {
                              return (
                                <Box
                                  as="li"
                                  padding="5px 8px"
                                  key={`${contact?.value}_index_${index}`}>
                                  <Link href={`mailto:${contact?.value}`}>
                                    <Typography
                                      as="span"
                                      variant="label1"
                                      sx={{ display: 'flex', alignItems: 'center' }}>
                                      {contact?.value}
                                      {contact?.stared && (
                                        <Icon icon="material-symbols-light:star" width={25} />
                                      )}
                                    </Typography>
                                  </Link>
                                </Box>
                              );
                            }
                          })}
                        </>
                      )}
                    </Box>
                  )}
              </Dcard>
            </ErrorBoundary>
            <ErrorBoundary>
              <Dcard icon="fa6-solid:comment-sms">
                {overview?.data?.contacts &&
                  overview?.data?.contacts.length > 0 &&
                  overview?.data?.contacts.find((contact) => contact['@type'] === 'MOBILE') && (
                    <>
                      <Box as="ul" sx={{ listStyle: 'none' }} m={0} p={4}>
                        {overview?.data?.contacts &&
                          overview?.data?.contacts.map((contact, index) => {
                            if (contact['@type'] === 'MOBILE') {
                              return (
                                <Box
                                  as="li"
                                  padding="5px 8px"
                                  key={`${contact?.value}_mobile_${index}`}>
                                  <Link href={`tel:${contact?.value}`}>
                                    <Typography
                                      as="span"
                                      variant="label1"
                                      sx={{ display: 'flex', alignItems: 'center' }}>
                                      {formatPhoneNumber(contact?.value)}
                                      {contact?.stared && (
                                        <Icon icon="material-symbols-light:star" width={25} />
                                      )}
                                    </Typography>
                                  </Link>
                                </Box>
                              );
                            }
                          })}
                      </Box>
                    </>
                  )}
              </Dcard>
            </ErrorBoundary>
            <ErrorBoundary>
              <Dcard icon="ic:baseline-whatsapp">
                {overview?.data?.contacts &&
                  overview?.data?.contacts.length > 0 &&
                  overview?.data?.contacts.find((contact) => contact['@type'] === 'MOBILE') && (
                    <>
                      <Box as="ul" sx={{ listStyle: 'none' }} m={0} p={4}>
                        {overview?.data?.contacts &&
                          overview?.data?.contacts.map((contact, index) => {
                            if (contact['@type'] === 'MOBILE') {
                              return (
                                <Box
                                  as="li"
                                  padding="5px 8px"
                                  key={`${contact?.value}_phone_${index}`}>
                                  <Link href={`tel:${contact?.value}`}>
                                    <Typography
                                      as="span"
                                      variant="label1"
                                      sx={{ display: 'flex', alignItems: 'center' }}>
                                      {formatPhoneNumber(contact?.value)}
                                      {contact?.stared && (
                                        <Icon icon="material-symbols-light:star" width={25} />
                                      )}
                                    </Typography>
                                  </Link>
                                </Box>
                              );
                            }
                          })}
                      </Box>
                    </>
                  )}
              </Dcard>
            </ErrorBoundary>
            <ErrorBoundary>
              <Dcard icon="icon-park-twotone:phone-one">
                {overview?.data?.contacts &&
                  overview?.data?.contacts.length > 0 &&
                  overview?.data?.contacts.find((contact) => contact['@type'] === 'FAX') && (
                    <>
                      <Box as="ul" sx={{ listStyle: 'none' }} m={0} p={4}>
                        {overview?.data?.contacts &&
                          overview?.data?.contacts.map((contact, index) => {
                            if (contact['@type'] === 'FAX') {
                              return (
                                <Box
                                  as="li"
                                  padding="5px 8px"
                                  key={`${contact?.value}_fax_${index}`}>
                                  <Typography
                                    as="span"
                                    variant="label1"
                                    sx={{ display: 'flex', alignItems: 'center' }}>
                                    {formatPhoneNumber(contact?.value)}
                                    {contact?.stared && (
                                      <Icon icon="material-symbols-light:star" width={25} />
                                    )}
                                  </Typography>
                                </Box>
                              );
                            }
                          })}
                      </Box>
                    </>
                  )}
              </Dcard>
            </ErrorBoundary>
            <ErrorBoundary>
              <Dcard icon="ph:file-light">
                {overview?.data?.contacts &&
                  overview?.data?.contacts.length > 0 &&
                  overview?.data?.contacts.find((contact) => contact['@type'] === 'WEBSITE') && (
                    <>
                      <Box as="ul" sx={{ listStyle: 'none' }} m={0} p={4}>
                        {overview?.data?.contacts &&
                          overview?.data?.contacts.map((contact, index) => {
                            if (contact['@type'] === 'WEBSITE') {
                              return (
                                <Box
                                  as="li"
                                  padding="5px 8px"
                                  key={`${contact?.value}_website_${index}`}>
                                  <Typography
                                    as="span"
                                    variant="label1"
                                    sx={{ display: 'flex', alignItems: 'center' }}>
                                    {contact?.value}
                                    {contact?.stared && (
                                      <Icon icon="material-symbols-light:star" width={25} />
                                    )}
                                  </Typography>
                                </Box>
                              );
                            }
                          })}
                      </Box>
                    </>
                  )}
              </Dcard>
            </ErrorBoundary>
          </Stack>
        </Box>
        <Typography as="h4" variant="h4" my={8}>
          <Translations text="CUSTOMERS.OVERVIEW.TITLE" />
        </Typography>
        <Box sx={{ border: '1px solid #ccc', borderRadius: '4px' }}>
          <ErrorBoundary>
            <Stack direction="row" p={3} sx={{ background: '#f5f5f5' }}>
              <Box
                sx={{ display: 'flex', flexDirection: 'row', gap: '10px', alignItems: 'center' }}>
                <Icon icon="gg:profile" width={25} style={{ color: '#9ddf81' }} />
                <Typography variant="h6">
                  {overview?.data?.['@type'] === 'GENERAL' ? (
                    <>
                      {overview?.data?.salutation ? (
                        overview?.data?.salutation === 'FRAU' ? (
                          <>
                            <Translations text="HOUSEHOLD.GENDER.FRAU" />{' '}
                          </>
                        ) : overview?.data?.salutation === 'HERR' ? (
                          <>
                            <Translations text="HOUSEHOLD.GENDER.HERR" />{' '}
                          </>
                        ) : (
                          ''
                        )
                      ) : (
                        ''
                      )}
                      {overview?.data?.firstName ? overview?.data?.firstName : 'John'}{' '}
                      {overview?.data?.lastName ? overview?.data?.lastName : 'doe'}
                    </>
                  ) : (
                    <>{overview?.data?.company ? overview?.data?.company : 'Company Name'}</>
                  )}
                </Typography>
              </Box>
              <Box marginLeft="auto">
                <Typography>{overview?.profileId}</Typography>
              </Box>
            </Stack>
          </ErrorBoundary>
          <Grid container padding="18px 25px" spacing={6}>
            <Grid item xs={12} sm={6}>
              <Typography variant="h5">
                <ErrorBoundary>
                  {overview?.data?.['@type'] === 'GENERAL' ? (
                    <>
                      {overview?.data?.salutation ? (
                        overview?.data?.salutation === 'FRAU' ? (
                          <>
                            <Translations text="HOUSEHOLD.GENDER.FRAU" />{' '}
                          </>
                        ) : overview?.data?.salutation === 'HERR' ? (
                          <>
                            <Translations text="HOUSEHOLD.GENDER.HERR" />{' '}
                          </>
                        ) : (
                          ''
                        )
                      ) : (
                        ''
                      )}
                      {overview?.data?.firstName ? overview?.data?.firstName : 'John'}{' '}
                      {overview?.data?.lastName ? overview?.data?.lastName : 'doe'}
                    </>
                  ) : (
                    <>{overview?.data?.company ? overview?.data?.company : 'Compnay name'}</>
                  )}
                </ErrorBoundary>
              </Typography>
              <Typography my={6}>
                <Translations text="CUSTOMERS.OVERVIEW.MAIN_RESIDENCE" />:
              </Typography>
              <Typography mb={2} variant="label1">
                {!isMainaddress && <Translations text="CUSTOMERS.OVERVIEW.NO_MAIN_RESIDENCE" />}
                {isMainaddress?.street} {isMainaddress?.address1}
              </Typography>
              <Typography mb={2} variant="label1">
                {isMainaddress?.zipCode} {isMainaddress?.city}
              </Typography>
              <Typography mb={8} variant="label1">
                {getCountryName(isMainaddress?.country, 2)}
              </Typography>

              <Stack direction="row" gap={'4rem'} alignItems="center">
                <Box
                  sx={{
                    display: 'flex',
                    border: '1px solid #eee',
                    backgroundColor: '#f5f5f5',
                    borderRadius: '4px',
                    padding: '10px 18px',
                    gap: '10px'
                  }}>
                  <Icon icon="raphael:chat" width={25} />
                  <Typography>
                    {' '}
                    <Translations text="CUSTOMERS.OVERVIEW.PER_YOU" />
                  </Typography>
                </Box>
                {overview?.data?.dob && (
                  <Box
                    sx={{
                      display: 'flex',
                      border: '1px solid #eee',
                      backgroundColor: '#f5f5f5',
                      borderRadius: '4px',
                      padding: '10px 18px',
                      gap: '10px'
                    }}>
                    <Icon icon="majesticons:cake-line" width={25} />
                    <Typography>
                      {/* {overview?.data?.dob
                        ? moment().diff(overview?.data?.dob, 'years', false)
                        : ''} */}
                      {moment(overview?.data?.dob, moment.ISO_8601, true).isValid()
                        ? moment().diff(moment(overview?.data?.dob), 'years')
                        : ''}
                    </Typography>
                  </Box>
                )}
              </Stack>
              <Typography mt={8}>
                <Translations text="CUSTOMERS.OVERVIEW.CONTRACTS_COUNT" />:
              </Typography>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                mt={3}
                sx={{
                  border: '1px solid #eee',
                  backgroundColor: '#f5f5f5',
                  borderRadius: '4px',
                  padding: '10px 18px',
                  gap: '5rem'
                }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <Icon icon="bitcoin-icons:copy-filled" width={30} />
                  <Typography>3</Typography>
                </Box>
                <Box sx={{ width: '100%' }}>
                  <LinearProgress sx={{ height: '20px' }} variant="determinate" value={80} />
                </Box>
              </Stack>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Box mb={6}>
                <Typography>
                  <Translations text="CUSTOMERS.OVERVIEW.BROKER" />:
                </Typography>
                {overview?.data?.mediator ? (
                  <Typography variant="h6">
                    {overview?.data?.mediator?.profileId?.profileId}{' '}
                    {overview?.data?.mediator?.userId?.firstName
                      ? ' - ' + overview?.data?.mediator?.userId?.firstName
                      : ''}{' '}
                    {overview?.data?.mediator?.userId?.lastName
                      ? overview?.data?.mediator?.userId?.lastName
                      : ''}
                    <Chip label="Betreuer" color="primary" sx={{ marginLeft: '.85rem' }} />
                  </Typography>
                ) : (
                  <Translations text="CUSTOMERS.OVERVIEW.NO_BROKER" />
                )}
              </Box>
              <Box mb={6}>
                <Typography>
                  {overview?.data?.['@type'] === 'GENERAL' ? (
                    <Translations text="CUSTOMERS.OVERVIEW.DATE_OF_BIRTH" />
                  ) : (
                    'Ursprungsdatum'
                  )}
                  :
                </Typography>
                {overview?.data?.['@type'] === 'GENERAL' && (
                  <Typography variant="h6">
                    {overview?.data?.dob ? (
                      <>
                        {moment(overview?.data?.dob, moment.ISO_8601, true).isValid()
                          ? moment(overview?.data?.dob).format('DD.MM.YYYY')
                          : ''}
                      </>
                    ) : (
                      <Translations text="CUSTOMERS.OVERVIEW.NO_DATE_OF_BIRTH" />
                    )}
                  </Typography>
                )}
                {overview?.data?.['@type'] === 'BUSINESS' && (
                  <Typography variant="h6">
                    {overview?.data?.origin ? (
                      moment(overview?.data?.origin).format('DD.MM.YYYY')
                    ) : (
                      <Translations text="CUSTOMERS.OVERVIEW.NO_DATE_OF_BIRTH" />
                    )}
                  </Typography>
                )}
              </Box>
              <Box mb={6}>
                <Typography>
                  <Translations text="CUSTOMERS.OVERVIEW.PROFESSION" />:
                </Typography>
                <Typography variant="h6">
                  {overview?.data?.profession ? (
                    overview?.data?.profession
                  ) : (
                    <Translations text="CUSTOMERS.OVERVIEW.NO_PROFESSION" />
                  )}
                </Typography>
              </Box>
              <Box mb={6}>
                <Typography>
                  <Translations text="CUSTOMERS.OVERVIEW.NATIONALITY" />:
                </Typography>
                <Typography variant="h6">
                  {overview?.data?.nationality && getCountryName(overview?.data?.nationality, 2)}
                </Typography>
              </Box>
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'end' }}>
                  <Button variant="outlined" onClick={handleEditOpen}>
                    <Icon icon="tabler:edit" width={20} style={{ marginRight: '8px' }} />
                    <Translations text="CUSTOMERS.OVERVIEW.EDIT" />
                  </Button>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Box>

        <Box>
          <Stack direction={'row'} alignItems="center" mt={8} justifyContent="space-between">
            <Typography variant="h5">
              <Translations text="CUSTOMERS.OVERVIEW.RELATIONSHIP" />
            </Typography>
            <Button variant="contained" onClick={openRelationShip}>
              <Icon icon="ic:round-plus" width={25} />{' '}
              <Translations text="CUSTOMERS.OVERVIEW.NEW_RELATIONSHIP" />
            </Button>
          </Stack>
          {((overview?.data?.relationships && overview?.data?.relationships.length === 0) ||
            !overview?.data?.relationships) && (
            <Box
              mt={3}
              sx={{
                border: '1px solid #ccc',
                padding: '2.5rem 1rem',
                display: 'flex',
                borderRadius: '4px',
                justifyContent: 'center',
                alignItems: 'center'
              }}>
              <Typography>
                <Translations text="CUSTOMERS.OVERVIEW.NO_RELATIONSHIP" />
              </Typography>
            </Box>
          )}
          {overview?.data?.relationships && overview?.data?.relationships.length > 0 && (
            <Box
              mt={3}
              sx={{
                border: '1px solid #ccc',
                borderRadius: '4px',
                minHeight: '100px'
              }}>
              {customers &&
                customers.length > 0 &&
                overview?.data?.relationships.map((relation, index) => {
                  return (
                    <Stack
                      direction="row"
                      justifyContent={'space-between'}
                      alignItems="center"
                      key={`${relation?.relatedCustomerId}_${index}`}
                      sx={{
                        padding: '5px 10px',
                        mb: 1,
                        borderBottom:
                          overview?.data?.relationships.length - 1 === index
                            ? 'unset'
                            : '1px solid #ccc'
                      }}>
                      <Box sx={{ flexBasis: '30%' }}>
                        <Link href={`/customers/${relation?.relatedCustomerId}/overview`}>
                          <Typography
                            as="p"
                            color={'primary'}
                            sx={{ '&:hover': { textDecoration: 'underline', color: '#222' } }}>
                            {
                              customers.find(
                                (customer) => customer.profileId === relation?.relatedCustomerId
                              )?.name
                            }
                          </Typography>
                        </Link>
                      </Box>
                      <Box>
                        <Chip
                          label={
                            overview?.data?.['@type'] !== 'BUSINESS'
                              ? relation.relationshipType === 'SONSTIGES'
                                ? relation?.value
                                : RelationshipEnum[relation.relationshipType]
                              : relation.relationshipType === 'SONSTIGES'
                                ? relation?.value
                                : BusinessRelationshipEnum[relation.relationshipType]
                          }
                          sx={{ borderRadius: '4px', background: '#666', color: '#fff' }}
                        />
                      </Box>
                      <Box>
                        <IconButton onClick={() => deleteRelationship(relation._id)}>
                          <Icon icon="tabler:trash" style={{ color: '#f00' }} />
                        </IconButton>
                      </Box>
                    </Stack>
                  );
                })}
            </Box>
          )}
        </Box>
      </CustomerLayout>

      <Documnet
        onSubmit={uploadDocument}
        loading={uploading}
        customerDocuments={customerDocuments}
        deleteDocument={removeDocumnet}
        removeLoading={removing}
      />
      <Drawer
        anchor="right"
        open={editOverview}
        onClose={handleEdiClose}
        sx={{
          '& .MuiDrawer-paper': { width: { xs: 350, sm: 450 }, padding: '1rem 1rem 2rem 1rem' }
        }}>
        <Stack direction="row" justifyContent="space-between" mb={5}>
          <Typography as="p" variant="h6">
            Übersicht
          </Typography>
          <IconButton onClick={handleEdiClose}>
            <svg xmlns="http://www.w3.org/2000/svg" width={28} height={28} viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M20.48 3.512a11.97 11.97 0 0 0-8.486-3.514C5.366-.002-.007 5.371-.007 11.999c0 3.314 1.344 6.315 3.516 8.487A11.97 11.97 0 0 0 11.995 24c6.628 0 12.001-5.373 12.001-12.001c0-3.314-1.344-6.315-3.516-8.487m-1.542 15.427a9.8 9.8 0 0 1-6.943 2.876c-5.423 0-9.819-4.396-9.819-9.819a9.8 9.8 0 0 1 2.876-6.943a9.8 9.8 0 0 1 6.942-2.876c5.422 0 9.818 4.396 9.818 9.818a9.8 9.8 0 0 1-2.876 6.942z"></path>
              <path
                fill="currentColor"
                d="m13.537 12l3.855-3.855a1.091 1.091 0 0 0-1.542-1.541l.001-.001l-3.855 3.855l-3.855-3.855A1.091 1.091 0 0 0 6.6 8.145l-.001-.001l3.855 3.855l-3.855 3.855a1.091 1.091 0 1 0 1.541 1.542l.001-.001l3.855-3.855l3.855 3.855a1.091 1.091 0 1 0 1.542-1.541l-.001-.001z"></path>
            </svg>
          </IconButton>
        </Stack>

        {overview?.data?.['@type'] === 'GENERAL' ? (
          <EditOverview
            type="GENERAL"
            data={overview}
            address={isMainaddress}
            id={props.id}
            close={handleEdiClose}
          />
        ) : (
          <EditOverview
            type="BUSINESS"
            data={overview}
            address={isMainaddress}
            id={props.id}
            close={handleEdiClose}
          />
        )}
      </Drawer>

      <Drawer
        anchor="right"
        open={relationShipEl}
        onClose={closeRelationShip}
        sx={{
          '& .MuiDrawer-paper': { width: { xs: 350, sm: 450 }, padding: '1rem 1rem 2rem 1rem' }
        }}>
        <Stack direction="row" justifyContent="space-between">
          <Typography as="p" variant="h6">
            Neues Beziehung
          </Typography>
          <IconButton onClick={closeRelationShip}>
            <svg xmlns="http://www.w3.org/2000/svg" width={28} height={28} viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M20.48 3.512a11.97 11.97 0 0 0-8.486-3.514C5.366-.002-.007 5.371-.007 11.999c0 3.314 1.344 6.315 3.516 8.487A11.97 11.97 0 0 0 11.995 24c6.628 0 12.001-5.373 12.001-12.001c0-3.314-1.344-6.315-3.516-8.487m-1.542 15.427a9.8 9.8 0 0 1-6.943 2.876c-5.423 0-9.819-4.396-9.819-9.819a9.8 9.8 0 0 1 2.876-6.943a9.8 9.8 0 0 1 6.942-2.876c5.422 0 9.818 4.396 9.818 9.818a9.8 9.8 0 0 1-2.876 6.942z"></path>
              <path
                fill="currentColor"
                d="m13.537 12l3.855-3.855a1.091 1.091 0 0 0-1.542-1.541l.001-.001l-3.855 3.855l-3.855-3.855A1.091 1.091 0 0 0 6.6 8.145l-.001-.001l3.855 3.855l-3.855 3.855a1.091 1.091 0 1 0 1.541 1.542l.001-.001l3.855-3.855l3.855 3.855a1.091 1.091 0 1 0 1.542-1.541l-.001-.001z"></path>
            </svg>
          </IconButton>
        </Stack>

        <Box mt={5}>
          <form onSubmit={formik.handleSubmit}>
            {customers && customers.length > 0 && (
              <>
                <CsFormLabel className="required">
                  <Translations text="APPLICANT_FORM.CUSTOMERS" />
                </CsFormLabel>

                <FormControl
                  size="small"
                  fullWidth
                  error={formik.touched.customer && Boolean(formik.errors.customer)}>
                  <Autocomplete
                    name="customer"
                    onChange={(event, newValue) => {
                      formik.setFieldValue('customer', newValue?.id || '');
                    }}
                    size="small"
                    disablePortal
                    id="customers"
                    options={customers}
                    getOptionLabel={(option) => option.name || ''}
                    renderOption={(props, option) => (
                      <Box component="li" {...props}>
                        <Typography as="p">{option.name}</Typography>
                        <Typography as="p" fontSize={'13px'} color={'text.secondary'} ml={1}>
                          ({option.email})
                        </Typography>
                      </Box>
                    )}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        name="customer"
                        error={formik.touched.customer && Boolean(formik.errors.customer)}
                      />
                    )}
                  />
                  <FormHelperText className="form_error_absolute">
                    {formik.touched.customer && formik.errors.customer}
                  </FormHelperText>
                </FormControl>
              </>
            )}

            <FormControl sx={{ marginTop: '1rem' }} fullWidth size="small">
              <CsFormLabel>Beziehung</CsFormLabel>
              <Select
                size="small"
                native
                name="relationshipType"
                value={formik.values?.relationshipType || ''}
                onChange={formik.handleChange}>
                <option disabled>
                  <Translations text="COMMON.SELECT" />
                </option>
                {overview?.data?.['@type'] !== 'BUSINESS' &&
                  Object.keys(RelationshipEnum).map((r) => {
                    return (
                      <option key={r} value={r}>
                        {RelationshipEnum[r]}
                      </option>
                    );
                  })}
                {overview?.data?.['@type'] === 'BUSINESS' &&
                  Object.keys(BusinessRelationshipEnum).map((r) => {
                    return (
                      <option key={r} value={r}>
                        {BusinessRelationshipEnum[r]}
                      </option>
                    );
                  })}
                <option></option>
              </Select>
            </FormControl>

            {formik.values?.relationshipType === 'SONSTIGES' && (
              <FormControl fullWidth sx={{ marginTop: '1rem' }}>
                <CsFormLabel>
                  <Translations text="COMMON.RELATION.SONSTIGES" />
                </CsFormLabel>
                <TextField
                  size="small"
                  name="value"
                  value={formik.values?.value}
                  onChange={formik.handleChange}
                  error={formik.touched?.value && Boolean(formik.errors?.value)}
                  helperText={formik.touched?.value && formik.errors?.value}
                />
              </FormControl>
            )}

            <Box sx={{ marginTop: '1.5rem' }}>
              <Button variant="contained" type="submit">
                <Translations text="COMMON.SUBMIT" />
              </Button>
            </Box>
          </form>
        </Box>
      </Drawer>
      <ToastContainer position="bottom-left" autoClose={5000} />
      <Backdrop open={loading} sx={{ zIndex: 9999 }}>
        <CircularProgress />
      </Backdrop>
    </>
  );
}

export default Overview;

export async function getServerSideProps(context) {
  return { props: { id: context.query.id } };
}
