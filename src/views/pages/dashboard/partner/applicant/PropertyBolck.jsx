import { Box, Stack, Typography, Drawer, IconButton, Grid, Button, Modal } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import PropertyForm from '@/views/components/forms/PropertyForm';
import { useAuth } from '@/hooks/useAuth';
import AdditionalPropertyDetails from './AdditionalPropertyDetails';
import Loans from '@/views/components/forms/applicantStep2/Loans';
import { ExistRealEstateRecEnum } from '@/utils/LoanAppEnums ';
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

function PropertyBlock({ submitForms, setSubmitForms, collectData }) {
  const { applicantData, setApplicantData } = useAuth();
  const [sideBar, setSideBar] = useState(false);
  const [openPropertyModal, setOpenPropertyModal] = useState(false);
  const [mode, setMode] = useState('add');
  const [editIndex, setEditIndex] = useState(undefined);
  const [haveProperty, setHaveProperty] = useState(false);
  const [loanCapture, setLoanCapture] = useState({});
  const [submitAdditional, setSubmitAdditional] = useState(false);

  useEffect(() => {
    let property =
      applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
        ?.existingImmobilien;

    if (property && Array.isArray(property)) {
      property.map((item, index) => {
        if (item.loanListCapture?.loanList) {
          setLoanCapture((prev) => ({
            ...prev,
            [index]: true
          }));
        }
      });
    }
  }, [applicantData]);

  const collectAdditionalData = (type, data) => {
  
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

    if (type === 'use') {
      let existeingProperty =
        applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
          ?.existingImmobilien;

      existeingProperty[editIndex] = {
        ...existeingProperty[editIndex],
        building: {
          ...existeingProperty[editIndex]?.building,
          use: { ...existeingProperty[editIndex]?.building?.use, ...data }
        }
      };

      console.log(existeingProperty);
    }
  };

  const handleHaveProperty = (is) => {
    setHaveProperty(is);
  };
  const clearProperty = () => {
    setApplicantData((prevData) => ({
      ...prevData,
      households: prevData.households.map((household) => ({
        ...household,
        financialSituation: {
          ...household.financialSituation,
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

  const removeProperty = () => {
    let refApplicant = applicantData;
    delete refApplicant.finance.otherProperty;

    setApplicantData(() => ({ ...refApplicant }));
  };

  const handleCaptureLoan = (i) => {
    setLoanCapture((prev) => ({ ...prev, [i]: !prev[i] }));
    setEditIndex(i);
  };
  const handleNoLoans = () => {
    setLoanCapture({});
    setEditIndex(null);
  };

  const saveAdditionalData = () => {
    if (!submitAdditional) {
      setSubmitAdditional(true);
    }
  };

  return (
    <>
      {console.log('applicant at immo', applicantData)}
      <Box mt={2}>
        <Typography as="h4" fontSize={'15px'}>
          <span style={{ fontWeight: 600 }}>Other property:</span>{' '}
          <Typography as="span">Are there other property available?</Typography>
        </Typography>
      </Box>
      <Box className="bg_main" sx={{ cursor: 'pointer' }} mb={3}>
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
                Record Property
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
                No property available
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
                <Stack direction="row" className="bg_main" key={index} mb={3}>
                  <Box flex={1}>
                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={2}>
                        <Typography as="label" variant="label1" mb={1}>
                          Street
                        </Typography>
                        <Typography as="p" variant="label2">
                          {item?.immobilie?.address?.street}
                        </Typography>
                      </Grid>
                      <Grid item xs={12} sm={2}>
                        <Typography as="label" variant="label1" mb={1}>
                          House no.
                        </Typography>
                        <Typography as="p" variant="label2">
                          {item?.immobilie?.address?.houseNo}
                        </Typography>
                      </Grid>
                      <Grid item xs={12} sm={2}>
                        <Typography as="label" variant="label1" mb={1}>
                          Zip code
                        </Typography>
                        <Typography as="p" variant="label2">
                          {item?.immobilie?.address?.plz}
                        </Typography>
                      </Grid>
                      <Grid item xs={12} sm={2}>
                        <Typography as="label" variant="label1" mb={1}>
                          Location
                        </Typography>
                        <Typography as="p" variant="label2">
                          {item?.immobilie?.address?.ort}
                        </Typography>
                      </Grid>
                      <Grid item xs={12} sm={2}>
                        <Typography as="label" variant="label1" mb={1}>
                          Market value
                        </Typography>
                        <Typography as="p" variant="label2">
                          {item?.marketValue}
                        </Typography>
                      </Grid>
                      {/* <Grid item xs={12} sm={2}>
                         <Typography as="label" variant="label1" mb={1}>Total living space</Typography>
                        <Typography as="p" variant='label2'>{item?.livingSpace}</Typography>
                      </Grid>
                      <Grid item xs={12} sm={4}>
                         <Typography as="label" variant="label1" mb={1}>How is the property used</Typography>
                        <Typography as="p" variant='label2'>{item?.propertyUses}</Typography>
                      </Grid> */}
                      <Grid item xs={12} sm={4}>
                        <Button variant="text" size="small" onClick={() => openModal(index)}>
                          <Icon icon="carbon:document" width={16} />
                          Collect additional data
                        </Button>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography as="p" variant="label1" mb={2}>
                          <Typography as="span" sx={{ fontWeight: 600 }}>
                            Darlehen:
                          </Typography>{' '}
                          Sind Rechte in Abteilung III im Grundbuch oder weitere Darlehen vorhanden?
                        </Typography>
                        {!loanCapture[index] && (
                          <Stack direction="row" gap={4}>
                            <Button
                              variant="outlined"
                              sx={{ textTransform: 'initial' }}
                              size="small">
                              Keine Darlehen vorhanden
                            </Button>
                            <Button
                              variant="outlined"
                              sx={{ textTransform: 'initial' }}
                              size="small"
                              onClick={() => handleCaptureLoan(index)}>
                              Erfassen
                            </Button>
                          </Stack>
                        )}
                        {loanCapture[index] && (
                          <>
                            <Loans
                              type="existingProperty"
                              loanCapture={loanCapture}
                              handleNoLoans={handleNoLoans}
                              collectData={collectData}
                              submitForms={submitForms}
                              editIndex={editIndex}
                            />
                          </>
                        )}
                      </Grid>
                    </Grid>
                  </Box>
                  <Box>
                    <IconButton onClick={() => handleSideBar('edit', index)}>
                      <Icon icon="carbon:edit" />
                    </IconButton>
                    <IconButton onClick={() => removeProperty()}>
                      <Icon icon="carbon:trash-can" />
                    </IconButton>
                  </Box>
                </Stack>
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
              Other property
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
              Additional property details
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
              Cancel
            </Button>
            <Button variant="contained" onClick={saveAdditionalData}>
              Save
            </Button>
          </Stack>
        </Box>
      </Modal>
    </>
  );
}

export default PropertyBlock;
