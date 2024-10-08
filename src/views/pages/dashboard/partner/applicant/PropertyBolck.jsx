import {
  Box,
  Stack,
  Typography,
  Drawer,
  IconButton,
  Grid,
  Button,
  Modal,
  AccordionDetails,
  AccordionSummary,
  Accordion,
  useTheme
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import PropertyForm from '@/views/components/forms/PropertyForm';
import { useAuth } from '@/hooks/useAuth';
import AdditionalPropertyDetails from './AdditionalPropertyDetails';
import { ExistRealEstateRecEnum, parsedLenders, TypeOfUseEnum } from '@/utils/LoanAppEnums ';
import Translations from '@/layouts/components/Translations';
import ExistingPropertyLoans from '@/views/components/forms/applicantStep2/ExistingPropertyLoans';
import { FormatNumber } from '@/utils/Formator';
import { formatAddress, mergeImmobileWithDifferences } from '@/utils/hepler';
import FieldWithTooltip from '@/views/components/FieldWithTooltip';
import WithoutToolTip from '@/views/components/WithoutToolTip';
const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '90%',
  height: '95vh',
  bgcolor: 'background.paper',
  boxShadow: 24,
  padding: '0 1rem',
  overflowX: 'hidden',
  overflowY: 'auto'
};

function PropertyBlock({ submitForms, collectData }) {
  const theme = useTheme();
  const { applicantData, setApplicantData, importData } = useAuth();
  const [sideBar, setSideBar] = useState(false);
  const [openPropertyModal, setOpenPropertyModal] = useState(false);
  const [mode, setMode] = useState('add');
  const [editIndex, setEditIndex] = useState(undefined);
  const [haveProperty, setHaveProperty] = useState(false);
  const [loanCapture, setLoanCapture] = useState({});
  const [submitAdditional, setSubmitAdditional] = useState(false);
  const [expanded, setExpanded] = React.useState('panel1');

  const handleChange = (panel) => (event, newExpanded) => {
    setExpanded(newExpanded ? panel : false);
  };

  useEffect(() => {
    let mergedData = mergeImmobileWithDifferences(
      applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
        ?.existingImmobilien,
      importData?.households?.['0']?.financialSituation?.existingImmobilienCapture
        ?.existingImmobilien
    );
    setApplicantData((prevData) => ({
      ...prevData,
      households: prevData.households.map((household) => ({
        ...household,
        financialSituation: {
          ...household.financialSituation,
          existingImmobilienCapture: {
            '@type': ExistRealEstateRecEnum.VORHANDENE_BESTEHENDE_IMMOBILIEN,
            existingImmobilien: mergedData
          }
        }
      }))
    }));
  }, []);

  useEffect(() => {
    let property = mergeImmobileWithDifferences(
      applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
        ?.existingImmobilien,
      importData?.households?.['0']?.financialSituation?.existingImmobilienCapture
        ?.existingImmobilien
    );

    if (property && Array.isArray(property)) {
      setHaveProperty(true);
      property.map((item, index) => {
        if (item.loanListCapture?.loanList) {
          setLoanCapture((prev) => ({
            ...prev,
            [index]: true
          }));
        }
      });
    }
  }, []);

  const collectAdditionalData = (type, data) => {
    console.log('EXISTING LOANSA', data);
    if (type === 'building') {
      let existeingProperty =
        applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
          ?.existingImmobilien;

      existeingProperty[editIndex] = { ...existeingProperty[editIndex], ...data };
      setApplicantData((prevData) => ({
        ...prevData,
        households: prevData.households.map((household) => ({
          ...household,
          financialSituation: {
            ...household.financialSituation,
            existingImmobilienCapture: {
              '@type': ExistRealEstateRecEnum.VORHANDENE_BESTEHENDE_IMMOBILIEN,
              existingImmobilien: existeingProperty
            }
          }
        }))
      }));
    }
  };

  const handleHaveProperty = (is) => {
    setHaveProperty(is);
  };
  const clearProperty = () => {
    setLoanCapture({});
    setApplicantData((prevData) => ({
      ...prevData,
      households: prevData?.households?.map((household) => ({
        ...household,
        financialSituation: {
          ...household?.financialSituation,
          existingImmobilienCapture: {
            '@type': 'KEINE_BESTEHENDEN_IMMOBILIEN'
          }
        }
      }))
    }));
  };

  const handleSideBar = (mod, index = undefined) => {
    setEditIndex(index);

    setMode(mod);
    setSideBar(true);
  };

  const colseSideBar = () => {
    setSideBar(false);
    setEditIndex(undefined);
  };

  const openModal = (index) => {
    setEditIndex(index);
    setOpenPropertyModal(true);
  };
  const closeModal = () => {
    setOpenPropertyModal(false);
    setEditIndex(undefined);
    setSubmitAdditional(false);
  };

  const removeProperty = (index) => {
    // debugger;
    let refApplicant =
      applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
        ?.existingImmobilien;
    let remainImobile = refApplicant?.filter((immo, i) => immo?._id !== index);
    setExpanded(null);
    setApplicantData((prevState) => ({
      ...prevState,
      households: prevState?.households?.map((household) => ({
        ...household,
        financialSituation: {
          ...household?.financialSituation,
          existingImmobilienCapture: {
            ...household?.financialSituation?.existingImmobilienCapture,
            existingImmobilien: remainImobile
          }
        }
      }))
    }));
  };

  const handleCaptureLoan = (i) => {
    setLoanCapture((prev) => ({ ...prev, [i]: !prev[i] }));
    setEditIndex(i);
  };
  const handleNoLoans = (i) => {
    console.log('HAVE NO LOAN');
    setLoanCapture((prev) => ({ ...prev, [i]: !prev[i] }));
    setEditIndex(null);
  };

  const saveAdditionalData = () => {
    if (!submitAdditional) {
      setSubmitAdditional(true);
      setTimeout(() => {
        closeModal();
      }, 1000);
    }
  };

  const lendersOptions = Object.entries(parsedLenders).map(([key, value]) => ({
    label: value,
    value: key
  }));

  return (
    <>
      {console.log('EXISTING LOANSA', loanCapture)}
      <Box mt={2}>
        <Typography as="h4" fontSize={'15px'}>
          <span style={{ fontWeight: 600 }}>
            <Translations text="HOUSEHOLD.PROPERTY.OTHER_PROPERTY" />:
          </span>{' '}
          <Typography as="span">
            <Translations text="HOUSEHOLD.PROPERTY.ARE_THERE_OTHER_PROPERTY" />
          </Typography>
        </Typography>
      </Box>
      <Box className="" sx={{ cursor: 'pointer' }} mb={3}>
        <Stack direction="row" gap={2}>
          <Box
            sx={{ display: 'flex', flexDirection: 'row', gap: 2, alignItems: 'center' }}
            onClick={() => {
              handleHaveProperty(true);
              handleSideBar('add');
            }}>
            <Box>
              <Icon icon="typcn:plus" className="plus_icon" width={18} height={18} />
            </Box>
            <Box>
              <Typography as="p" color="primary.main">
                <Translations text="HOUSEHOLD.PROPERTY.RECORD_PROPERTY" />
              </Typography>
            </Box>
          </Box>
          <Box marginLeft="auto">
            {haveProperty && (
              <Button
                variant="contained"
                size="small"
                sx={{ textTransform: 'initial' }}
                onClick={() => {
                  handleHaveProperty(false);
                  clearProperty();
                }}>
                <Translations text="HOUSEHOLD.PROPERTY.NO_PROPERTY_AVAILABLE" />
              </Button>
            )}
          </Box>
        </Stack>
      </Box>

      {applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
        ?.existingImmobilien && (
        <>
          {applicantData.households?.[
            '0'
          ]?.financialSituation?.existingImmobilienCapture?.existingImmobilien.map(
            (item, index) => {
              return (
                <Accordion
                  expanded={expanded === `immobilen${index}`}
                  onChange={handleChange(`immobilen${index}`)}>
                  <AccordionSummary
                    sx={
                      item?.isNew
                        ? { background: theme.palette.warning.light }
                        : item?.isDifferent
                          ? { background: theme.palette.error.light }
                          : {}
                    }
                    aria-controls={`immobilen${index}d-content`}
                    id={`immobilen${index}d-header`}>
                    <Icon
                      icon="tabler:chevron-down"
                      width={22}
                      style={
                        expanded === `immobilen${index}`
                          ? { rotate: '360deg', marginRight: '8px' }
                          : { rotate: '180deg', marginRight: '8px' }
                      }
                    />
                    Immobilie {index + 1}{' '}
                    <Typography as="span" sx={{ marginLeft: '10px', fontWeight: `600 !important` }}>
                      (
                      {formatAddress({
                        address1: item?.immobilie?.address?.houseNo,
                        street: item?.immobilie?.address?.street,
                        zipCode: item?.immobilie?.address?.plz,
                        city: item?.immobilie?.address?.ort
                      })}
                      )
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Stack
                      direction="row"
                      // className={item.isNew ? 'diffrence' : ''}
                      key={index}
                      mb={5}
                      sx={{ background: '#fff', p: 3, mt: 3 }}>
                      <Box flex={1}>
                        <Grid container spacing={4}>
                          <Grid item xs={12} sm={2}>
                            <WithoutToolTip
                              isDiffrence={item.isDifferent}
                              label={
                                <Typography as="label" variant="label1" mb={1}>
                                  <Translations text="COMMON.ADDRESS.STREET" />
                                </Typography>
                              }
                              serverData={item?.immobilie?.address?.street}
                              thirdPartyData={item?.thirdPartyData?.immobilie?.address?.street}>
                              <Typography as="p" variant="label2">
                                {item?.immobilie?.address?.street}
                              </Typography>
                            </WithoutToolTip>
                          </Grid>
                          <Grid item xs={12} sm={1}>
                            <WithoutToolTip
                              isDiffrence={item.isDifferent}
                              label={
                                <Typography as="label" variant="label1" mb={1}>
                                  <Translations text="COMMON.ADDRESS.HOUSE_NO" />
                                </Typography>
                              }
                              serverData={item?.immobilie?.address?.houseNo}
                              thirdPartyData={item?.thirdPartyData?.immobilie?.address?.houseNo}>
                              <Typography as="p" variant="label2">
                                {item?.immobilie?.address?.houseNo}
                              </Typography>
                            </WithoutToolTip>
                          </Grid>
                          <Grid item xs={12} sm={2}>
                            <WithoutToolTip
                              isDiffrence={item.isDifferent}
                              label={
                                <Typography as="label" variant="label1" mb={1}>
                                  <Translations text="COMMON.ADDRESS.ZIP" />
                                </Typography>
                              }
                              serverData={item?.immobilie?.address?.plz}
                              thirdPartyData={item?.thirdPartyData?.immobilie?.address?.plz}>
                              <Typography as="p" variant="label2">
                                {item?.immobilie?.address?.plz}
                              </Typography>
                            </WithoutToolTip>
                          </Grid>
                          <Grid item xs={12} sm={2}>
                            <WithoutToolTip
                              isDiffrence={item.isDifferent}
                              label={
                                <Typography as="label" variant="label1" mb={1}>
                                  <Translations text="COMMON.ADDRESS.LOCATION" />
                                </Typography>
                              }
                              serverData={item?.immobilie?.address?.ort}
                              thirdPartyData={item?.thirdPartyData?.immobilie?.address?.ort}>
                              <Typography as="p" variant="label2">
                                {item?.immobilie?.address?.ort}
                              </Typography>
                            </WithoutToolTip>
                          </Grid>
                          <Grid item xs={12} sm={2}>
                            <WithoutToolTip
                              isDiffrence={item.isDifferent}
                              label={
                                <Typography as="label" variant="label1" mb={1}>
                                  <Translations text="HOUSEHOLD.FORM_FIELDS.MARKET_VALUE" />
                                </Typography>
                              }
                              serverData={item?.marketValue}
                              thirdPartyData={item?.thirdPartyData?.marketValue}>
                              <Typography as="p" variant="label2">
                                {FormatNumber(item?.marketValue)} €
                              </Typography>
                            </WithoutToolTip>
                          </Grid>
                          <Grid item xs={12} sm={2}>
                            <WithoutToolTip
                              isDiffrence={item.isDifferent}
                              label={
                                <Typography as="label" variant="label1" mb={1}>
                                  <Translations text="REAL_ESTATE.USE.TOTAL_LIVING_SPACE" />
                                </Typography>
                              }
                              serverData={
                                item?.immobilie?.typ?.building?.use?.reside?.totalArea || 0
                              }
                              thirdPartyData={
                                item?.thirdPartyData?.immobilie?.typ?.building?.use?.reside
                                  ?.totalArea || 0
                              }>
                              <Typography as="p" variant="label2">
                                {item?.immobilie?.typ?.building?.use?.reside?.totalArea || 0} m
                                <sup>2</sup>
                              </Typography>
                            </WithoutToolTip>
                          </Grid>
                          <Grid item xs={12} sm={5}>
                            <WithoutToolTip
                              isDiffrence={item.isDifferent}
                              label={
                                <Typography as="label" variant="label1" mb={1}>
                                  <Translations text="REAL_ESTATE.USE.HOW_LIVING_SPACE_USED" />
                                </Typography>
                              }
                              serverData={
                                item?.immobilie?.typ?.building?.use?.reside?.typeOfUse?.['@type']
                              }
                              thirdPartyData={
                                item?.thirdPartyData?.immobilie?.typ?.building?.use?.reside
                                  ?.typeOfUse?.['@type']
                              }>
                              <Typography as="p" variant="label2">
                                {item?.immobilie?.typ?.building?.use?.reside?.typeOfUse?.[
                                  '@type'
                                ] === TypeOfUseEnum.EIGENGENUTZT ? (
                                  <Translations text="HOUSEHOLD.FORM_FIELDS.SELF_USED" />
                                ) : item?.immobilie?.typ?.building?.use?.reside?.typeOfUse?.[
                                    '@type'
                                  ] === TypeOfUseEnum.TEILVERMIETET ? (
                                  <Translations text="HOUSEHOLD.FORM_FIELDS.BOTH" />
                                ) : item?.immobilie?.typ?.building?.use?.reside?.typeOfUse?.[
                                    '@type'
                                  ] === TypeOfUseEnum.VERMIETET ? (
                                  <Translations text="HOUSEHOLD.FORM_FIELDS.RENTED" />
                                ) : (
                                  ''
                                )}
                              </Typography>
                            </WithoutToolTip>
                          </Grid>
                          {[TypeOfUseEnum.VERMIETET, TypeOfUseEnum.TEILVERMIETET].includes(
                            item?.immobilie?.typ?.building?.use?.reside?.typeOfUse?.['@type']
                          ) && (
                            <Grid item xs={12} sm={3}>
                              <WithoutToolTip
                                isDiffrence={item.isDifferent}
                                label={
                                  <Typography as="label" variant="label1" mb={1}>
                                    <Translations text="REAL_ESTATE.USE.RENTAL_INCOME" />
                                  </Typography>
                                }
                                serverData={
                                  item?.immobilie?.typ?.building?.use?.reside?.typeOfUse?.['@type']
                                }
                                thirdPartyData={
                                  item?.thirdPartyData?.immobilie?.typ?.building?.use?.reside
                                    ?.typeOfUse?.['@type']
                                }>
                                <Typography as="p" variant="label2">
                                  {FormatNumber(
                                    item?.immobilie?.typ?.building?.use?.reside?.typeOfUse
                                      ?.rentalIncomeNetColdMonthly
                                  )}{' '}
                                  €
                                </Typography>
                              </WithoutToolTip>
                            </Grid>
                          )}

                          {[TypeOfUseEnum.TEILVERMIETET].includes(
                            item?.immobilie?.typ?.building?.use?.reside?.typeOfUse?.['@type']
                          ) && (
                            <Grid item xs={12} sm={4}>
                              <WithoutToolTip
                                isDiffrence={item.isDifferent}
                                label={
                                  <Typography as="label" variant="label1" mb={1}>
                                    <Translations text="REAL_ESTATE.USE.RENTED_LIVING_AVAILABLE" />
                                  </Typography>
                                }
                                serverData={
                                  item?.immobilie?.typ?.building?.use?.reside?.typeOfUse
                                    ?.rentedSpace
                                }
                                thirdPartyData={
                                  item?.thirdPartyData?.immobilie?.typ?.building?.use?.reside
                                    ?.typeOfUse?.rentedSpace
                                }>
                                <Typography as="p" variant="label2">
                                  {
                                    item?.immobilie?.typ?.building?.use?.reside?.typeOfUse
                                      ?.rentedSpace
                                  }{' '}
                                  m<sup>2</sup>
                                </Typography>
                              </WithoutToolTip>
                            </Grid>
                          )}

                          <Grid item xs={12} sm={8}>
                            <Button
                              variant="text"
                              size="small"
                              onClick={() => openModal(item?._id)}
                              sx={{ alignItems: 'center' }}>
                              <Icon
                                icon="carbon:document"
                                width={16}
                                style={{ marginRight: '5px' }}
                              />
                              <Translations text="HOUSEHOLD.PROPERTY.COLLECT_ADDITIONAL_DATA" />
                            </Button>
                          </Grid>
                          <Grid item xs={12}>
                            <Typography as="p" variant="label1" mb={2}>
                              <Typography as="span" sx={{ fontWeight: 600 }}>
                                <Translations text="REAL_ESTATE.LOANS" />:
                              </Typography>{' '}
                              <Translations text="REAL_ESTATE.ARE_THERE_ANY_LOANS" />:
                            </Typography>
                            {!loanCapture[index] && (
                              <Stack direction="row" gap={4}>
                                <Button
                                  variant="outlined"
                                  sx={{ textTransform: 'initial' }}
                                  size="small">
                                  <Translations text="REAL_ESTATE.NO_LOAN_AVAILABLE" />
                                </Button>
                                <Button
                                  variant="outlined"
                                  sx={{ textTransform: 'initial' }}
                                  size="small"
                                  onClick={() => handleCaptureLoan(index)}>
                                  <Translations text="REAL_ESTATE.CAPTURE" />
                                </Button>
                              </Stack>
                            )}
                            {loanCapture[index] && (
                              <>
                                <ExistingPropertyLoans
                                  type="existingProperty"
                                  loanCapture={loanCapture}
                                  handleNoLoans={handleNoLoans}
                                  collectData={collectData}
                                  submitForms={submitForms}
                                  editIndex={editIndex}
                                  loanIndex={index}
                                  lendersOptions={lendersOptions}
                                />
                              </>
                            )}
                          </Grid>
                        </Grid>
                      </Box>
                      <Box>
                        <IconButton onClick={() => handleSideBar('edit', item?._id || index)}>
                          <Icon icon="carbon:edit" />
                        </IconButton>
                        <IconButton onClick={() => removeProperty(item?._id || index)}>
                          <Icon icon="carbon:trash-can" />
                        </IconButton>
                      </Box>
                    </Stack>
                  </AccordionDetails>
                </Accordion>
              );
            }
          )}
        </>
      )}

      {/* Another property add form */}
      <Drawer
        open={sideBar}
        anchor="right"
        sx={{
          '& .MuiDrawer-paper': {
            width: { xs: '100%', sm: 380 },
            padding: '1rem 1rem 2rem 1rem'
          }
        }}>
        <Stack direction={'row'} justifyContent="space-between" mb={5} alignItems="center">
          <Box>
            <Typography as="h6" variant="h6" fontWeight={600}>
              <Translations text="HOUSEHOLD.PROPERTY.OTHER_PROPERTY" />
            </Typography>
          </Box>
          <Box>
            <IconButton onClick={() => colseSideBar()} size="small">
              <Icon icon="carbon:close" width="24" />
            </IconButton>
          </Box>
        </Stack>
        <PropertyForm closeSideBar={colseSideBar} mode={mode} editIndex={editIndex} />
      </Drawer>

      {/* Additional data modal */}
      <Modal
        open={openPropertyModal}
        onClose={closeModal}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description">
        <Box sx={style}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{ position: 'sticky', top: 0, background: '#fff', zIndex: 1, paddingTop: '12px' }}>
            <Typography as="p" variant="body2">
              <Translations text="HOUSEHOLD.PROPERTY.ADDITIONAL_PROPERTY_DETAILS" />
            </Typography>
            <IconButton onClick={closeModal}>
              <Icon icon="carbon:close" />
            </IconButton>
          </Stack>
          <AdditionalPropertyDetails
            collectData={collectAdditionalData}
            submitForms={submitAdditional}
            setSubmitForms={setSubmitAdditional}
            editIndex={editIndex}
          />
          <Stack
            direction="row"
            justifyContent="end"
            gap={5}
            mt={5}
            sx={{
              position: 'sticky',
              bottom: 0,
              padding: '1rem 0',
              background: '#fff',
              zIndex: 1
            }}>
            <Button variant="outlined" onClick={closeModal}>
              <Translations text="COMMON.CANCEL" />
            </Button>
            <Button variant="contained" onClick={saveAdditionalData}>
              <Translations text="COMMON.SAVE" />
            </Button>
          </Stack>
        </Box>
      </Modal>
    </>
  );
}

export default PropertyBlock;
