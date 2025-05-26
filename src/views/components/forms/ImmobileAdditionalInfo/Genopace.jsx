import {
  CsSelectSM,
  CsTextArea,
  CsTextAreaSM,
  CsTextFieldSM
} from '@/@core/components/styledComponents';
import { styled } from '@mui/material/styles';
import {
  FormControl,
  Grid,
  InputAdornment,
  MenuItem,
  Typography,
  Box,
  TextField,
  FormGroup,
  Checkbox,
  FormControlLabel,
  RadioGroup,
  Radio,
  FormLabel,
  Button,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  TableHead,
  Paper,
  Stack
} from '@mui/material';
import get from 'lodash/get';
import React, { useState, useEffect } from 'react';
import MuiAccordion from '@mui/material/Accordion';
import MuiAccordionSummary from '@mui/material/AccordionSummary';
import MuiAccordionDetails from '@mui/material/AccordionDetails';
import { useFormik, getIn } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import { newMerge, serverDateFormat } from '@/utils/hepler';
import {
  BuildingFurnishingEnum,
  floorOptionsENUM,
  IdCardTypeEnum,
  ImmobilientypEnum,
  industriesMHBEnum
} from '@/utils/LoanAppEnums ';
import FieldWithTooltip from '../../FieldWithTooltip';
import Translations from '@/layouts/components/Translations';
import Bank1 from '@/images/bank1.svg';
import Bank2 from '@/images/bank2.svg';
import Bank3 from '@/images/bank3.svg';
import Bank4 from '@/images/bank4.svg';
import Bank8 from '@/images/providers/bank8.svg';
import Bank9 from '@/images/providers/bank9.svg';
import Bank10 from '@/images/providers/bank10.svg';
import Bank11 from '@/images/providers/bank11.svg';
import Bank12 from '@/images/providers/bank12.svg';
import Bank13 from '@/images/providers/bank13.svg';
import Bank14 from '@/images/providers/bank14.svg';
import Bank15 from '@/images/providers/bank15.svg';
import Image from 'next/image';
import { Icon } from '@iconify/react';

const cellStyle = {
  borderBottom: 'none',
  py: 0.5,
  px: 1
};

const Genopace = ({ submitForms, setSubmitForms }) => {
  const [expanded, setExpanded] = React.useState('');
  const [hide, setHide] = useState(true);

  const handleChange = (panel) => (event, newExpanded) => {
    setExpanded(newExpanded ? panel : false);
  };
  const { applicantData, setApplicantData, setFormDirty, importData } = useAuth();
  const AddInfo =
    applicantData?.financeObject?.immobilie?.additionalInformation
      ?.additionalInformationProProductProvider &&
    applicantData?.financeObject?.immobilie?.additionalInformation?.additionalInformationProProductProvider.find(
      (item) => item?.['@type'] === 'ZUSATZANGABEN_IMMOBILIE_GENOPACE'
    );

  const initalState = {
    '@type': 'ZUSATZANGABEN_IMMOBILIE_GENOPACE',
    adjustmentsAccordingToBelWertV: {
      // anpassungenNachBelWertV
      mortgageValueDetails: {
        // beleihungswertangaben
        generalValuation: {
          // allgemeineWertermittlung
          remainingUsefulLifeInYears: '', // restnutzungsdauerInJahren
          deductionForValueAdjustment: {
            // abzugZurWerteanpassung
            amount: '', // betrag
            reason: '' // grund
          },
          safetyDiscount: '', // sicherheitsabschlag
          selfUsageCapability: true, // eigennutzungsfaehigkeit
          parkingSpace: '', // stellplatz
          carport: '', // carport
          garage: '', // garage
          undergroundGarage: '' // tiefgarage
        }
      },
      assetValueEstimation: {
        // sachwertErmittlung
        externalFacilities: '', // aussenanlagen
        ancillaryBuildingCosts: '', // baunebenkosten
        regionalFactor: '', // regionalfaktor
        assetValueSustainabilityFactor: '' // sachwertfaktorNachhaltigkeitsfaktor
      },
      incomeValueEstimation: {
        // ertragswertErmittlung
        residential: {
          // wohnwirtschaftlich
          details: {
            // angaben
            landInterestRate: '', // liegenschaftszins
            capitalizationRate: '', // kapitalisierungszins
            administrationCosts: '', // verwaltungskosten
            maintenanceCosts: '', // instandhaltungskosten
            rentalLossRisk: '', // mietausfallwagnis
            nonAllocableOperatingCosts: '', // nichtUmlagefaehigeBetriebskosten
            modernizationRisk: '' // modernisierungsrisiko
          },
          garageOperatingCosts: '', // bewirtschaftungskostenGarage
          parkingSpaceOperatingCosts: '' // bewirtschaftungskostenStellplaetze
        },
        commercial: {
          // gewerblich
          landInterestRate: '', // liegenschaftszins
          capitalizationRate: '', // kapitalisierungszins
          administrationCosts: '', // verwaltungskosten
          maintenanceCosts: '', // instandhaltungskosten
          rentalLossRisk: '', // mietausfallwagnis
          nonAllocableOperatingCosts: '', // nichtUmlagefaehigeBetriebskosten
          modernizationRisk: '' // modernisierungsrisiko
        }
      },
      reasonForChanges: '' //begruendungFuerAenderungen
    }
  };

  const formik = useFormik({
    initialValues: AddInfo ? AddInfo : initalState,
    onSubmit: (values) => {
      handleSubmit(values);
    }
  });

  const handleSubmit = (values) => {
    console.log(values);
    setApplicantData((prevState) => {
      const existingProviders =
        prevState.financeObject?.immobilie?.additionalInformation
          ?.additionalInformationProProductProvider || [];

      return {
        ...prevState,
        financeObject: {
          ...prevState.financeObject,
          immobilie: {
            ...prevState.financeObject?.immobilie,
            additionalInformation: {
              ...(prevState.financeObject?.immobilie?.additionalInformation || {}),
              additionalInformationProProductProvider: [...existingProviders, values]
            }
          }
        }
      };
    });
  };

  useEffect(() => {
    setFormDirty(!!formik.dirty);
  }, [formik.dirty]);

  React.useEffect(() => {
    if (submitForms) {
      submit();
    }
    if (Object.keys(formik.errors).length > 0) {
      return setSubmitForms(false);
    }
  }, [submitForms]);

  const submit = () => {
    formik.submitForm();
  };

  const switchValueAction = (key, value) => {
    formik.setFieldValue(key, value);
  };

  return (
    <>
      <Accordion expanded={expanded === 'panel1'} onChange={handleChange('panel1')}>
        <AccordionSummary aria-controls="panel1d-content" id="panel1d-header">
          <Box
            sx={{
              marginLeft: '8px',
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              gap: 2
            }}>
            <Image src={Bank1} width={20} height={20} alt="bank_one" />
            <Image src={Bank10} width={20} height={20} alt="bank_one" />

            <Image src={Bank13} width={20} height={20} alt="bank_one" />
            <Image src={Bank14} width={20} height={20} alt="bank_one" />
            <Image src={Bank15} width={20} height={20} alt="bank_one" />
            <Image src={Bank2} width={20} height={20} alt="bank_one" />
            <Image src={Bank3} width={20} height={20} alt="bank_one" />
            <Image src={Bank4} width={20} height={20} alt="bank_one" />
            <Image src={Bank8} width={20} height={20} alt="bank_one" />
            <Image src={Bank9} width={20} height={20} alt="bank_one" />
            <Image src={Bank12} width={20} height={20} alt="bank_one" />
          </Box>
        </AccordionSummary>
        <AccordionDetails sx={{ padding: '1.8rem 1rem !important' }}>
          <form onSubmit={formik.handleSubmit}>
            <Typography as="p" variant="label3" mb={2}>
              Beleihungswertermittlungen{' '}
              <Typography as="span" fontWeight={400} variant="label3" sx={{display: 'inline !important'}}>
                {' '}
                Möchtest du Anpassungen nach BelWertV vornehmen?
              </Typography>
            </Typography>
            <Box p={3} style={{ background: '#f4f2f2', padding: '14px' }}>
              <Stack direction="row" flexWrap="wrap" alignItems={'center'} mb={2} gap={4}>
                <Box>
                  {hide && (
                    <Typography as="p" variant="label3" fontWeight={400}>
                      Keine Anpassungen vornehmen
                    </Typography>
                  )}
                </Box>
                <Box>
                  {hide && (
                    <Button
                      variant="outlined"
                      color="secondary"
                      size="small"
                      onClick={() => setHide(false)}>
                      Anpassungen vornehmen
                    </Button>
                  )}
                </Box>
                <Box ml={'auto'}>
                  {!hide && (
                    <Button
                      variant="outlined"
                      color="secondary"
                      size="small"
                      onClick={() => setHide(true)}>
                      Keine Anpassungen vornehmen
                    </Button>
                  )}
                </Box>
              </Stack>
              {!hide && (
                <Grid container spacing={4}>
                  {/* Allgemeine Wertermittlung */}
                  <Grid item xs={12} md={6}>
                    <Typography as="p" variant="label3" mb={4}>
                      Allgemeine Wertermittlung
                    </Typography>
                    <Grid container spacing={2} mt={1}>
                      <Grid item xs={6}>
                        <Typography as="p" variant="label4" mb={1}>
                          Restnutzungsdauer
                        </Typography>
                        <FormikField
                          formik={formik}
                          name="adjustmentsAccordingToBelWertV.mortgageValueDetails.generalValuation.remainingUsefulLifeInYears"
                          fullWidth
                          InputProps={{ endAdornment: 'Jahre' }}
                        />
                      </Grid>
                      <Grid item xs={6}>
                        <Typography as="p" variant="label4" mb={1}>
                          Abzug zur Wertanpassung
                        </Typography>
                        <FormikField
                          formik={formik}
                          name="adjustmentsAccordingToBelWertV.mortgageValueDetails.generalValuation.deductionForValueAdjustment.amount"
                          fullWidth
                          InputProps={{ endAdornment: '€' }}
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <Typography as="p" variant="label4" mb={1}>
                          Abzug wegen
                        </Typography>
                        <FormikField
                          formik={formik}
                          name="adjustmentsAccordingToBelWertV.mortgageValueDetails.generalValuation.deductionForValueAdjustment.reason"
                          fullWidth
                        />
                      </Grid>
                      <Grid item xs={6}>
                        <Typography as="p" variant="label4" mb={1}>
                          Sicherheitsabschlag
                        </Typography>
                        <FormikField
                          formik={formik}
                          name="adjustmentsAccordingToBelWertV.mortgageValueDetails.generalValuation.safetyDiscount"
                          fullWidth
                          InputProps={{ endAdornment: '%' }}
                        />
                      </Grid>
                      <Grid item xs={6}>
                        <FormControl>
                          <Typography as="p" variant="label4" mb={1}>
                            Eigennutzungsfähigkeit
                          </Typography>
                          <RadioGroup
                            row
                            name="adjustmentsAccordingToBelWertV.mortgageValueDetails.generalValuation.selfUsageCapability"
                            value={
                              formik.values?.adjustmentsAccordingToBelWertV?.mortgageValueDetails
                                ?.generalValuation?.selfUsageCapability
                            }
                            onChange={(e) => formik.handleChange(e)}
                            size="small">
                            <FormControlLabel
                              value={true}
                              control={<Radio size="small" />}
                              label="Vorhanden"
                            />
                            <FormControlLabel
                              value={false}
                              control={<Radio size="small" />}
                              label="Nicht vorhanden"
                            />
                          </RadioGroup>
                        </FormControl>
                      </Grid>
                    </Grid>
                  </Grid>

                  {/* Ertragswertermittlung */}
                  <Grid item xs={12} md={6}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography as="p" variant="label3" mb={4}>
                        Ertragswertermittlung
                      </Typography>
                    </Box>

                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell sx={cellStyle} />
                            <TableCell sx={cellStyle}>
                              <Typography
                                fontWeight="bold"
                                variant="label4"
                                sx={{ textTransform: 'initial' }}>
                                Wohnwirtschaftlich
                              </Typography>
                            </TableCell>
                            <TableCell sx={cellStyle}>
                              <Typography
                                fontWeight="bold"
                                variant="label4"
                                sx={{ textTransform: 'initial' }}>
                                Gewerblich
                              </Typography>
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          <TableRow>
                            <TableCell sx={cellStyle}>
                              <Typography as="p" variant="label3" fontWeight={400}>
                                Liegenschaftszins
                              </Typography>
                            </TableCell>
                            <TableCell sx={cellStyle}>
                              <FormikField
                                formik={formik}
                                name="adjustmentsAccordingToBelWertV.incomeValueEstimation.residential.details.landInterestRate"
                                fullWidth
                                size="small"
                                variant="outlined"
                                InputProps={{ endAdornment: '%' }}
                              />
                            </TableCell>
                            <TableCell sx={cellStyle}>
                              <FormikField
                                formik={formik}
                                name="adjustmentsAccordingToBelWertV.incomeValueEstimation.commercial.landInterestRate"
                                fullWidth
                                size="small"
                                variant="outlined"
                                InputProps={{ endAdornment: '%' }}
                              />
                            </TableCell>
                          </TableRow>

                          <TableRow>
                            <TableCell sx={cellStyle}>
                              {' '}
                              <Typography as="p" variant="label3" fontWeight={400}>
                                Kapitalisierungszins
                              </Typography>
                            </TableCell>
                            <TableCell sx={cellStyle}>
                              <FormikField
                                formik={formik}
                                name="adjustmentsAccordingToBelWertV.incomeValueEstimation.residential.details.capitalizationRate"
                                fullWidth
                                size="small"
                                variant="outlined"
                                InputProps={{ endAdornment: '%' }}
                              />
                            </TableCell>
                            <TableCell sx={cellStyle}>
                              <FormikField
                                formik={formik}
                                name="adjustmentsAccordingToBelWertV.incomeValueEstimation.commercial.capitalizationRate"
                                fullWidth
                                size="small"
                                variant="outlined"
                                InputProps={{ endAdornment: '%' }}
                              />
                            </TableCell>
                          </TableRow>

                          <TableRow>
                            <TableCell sx={cellStyle}>
                              {' '}
                              <Typography as="p" variant="label3" fontWeight={400}>
                                Verwaltungskosten
                              </Typography>
                            </TableCell>
                            <TableCell sx={cellStyle}>
                              <FormikField
                                formik={formik}
                                name="adjustmentsAccordingToBelWertV.incomeValueEstimation.residential.details.administrationCosts"
                                fullWidth
                                size="small"
                                variant="outlined"
                                InputProps={{ endAdornment: '€' }}
                              />
                            </TableCell>
                            <TableCell sx={cellStyle}>
                              <FormikField
                                formik={formik}
                                name="adjustmentsAccordingToBelWertV.incomeValueEstimation.commercial.administrationCosts"
                                fullWidth
                                size="small"
                                variant="outlined"
                                InputProps={{ endAdornment: '%' }}
                              />
                            </TableCell>
                          </TableRow>

                          <TableRow>
                            <TableCell sx={cellStyle}>
                              {' '}
                              <Typography as="p" variant="label3" fontWeight={400}>
                                Instandhaltungskosten
                              </Typography>
                            </TableCell>
                            <TableCell sx={cellStyle}>
                              <FormikField
                                formik={formik}
                                name="adjustmentsAccordingToBelWertV.incomeValueEstimation.residential.details.maintenanceCosts"
                                fullWidth
                                size="small"
                                variant="outlined"
                                InputProps={{ endAdornment: '€' }}
                              />
                            </TableCell>
                            <TableCell sx={cellStyle}>
                              <FormikField
                                formik={formik}
                                name="adjustmentsAccordingToBelWertV.incomeValueEstimation.commercial.maintenanceCosts"
                                fullWidth
                                size="small"
                                variant="outlined"
                                InputProps={{ endAdornment: '€' }}
                              />
                            </TableCell>
                          </TableRow>

                          <TableRow>
                            <TableCell sx={cellStyle}>
                              {' '}
                              <Typography as="p" variant="label3" fontWeight={400}>
                                Mietausfallwagnis
                              </Typography>
                            </TableCell>
                            <TableCell sx={cellStyle}>
                              <FormikField
                                formik={formik}
                                name="adjustmentsAccordingToBelWertV.incomeValueEstimation.residential.details.rentalLossRisk"
                                InputProps={{ endAdornment: '%' }}
                                fullWidth
                                size="small"
                                variant="outlined"
                              />
                            </TableCell>
                            <TableCell sx={cellStyle}>
                              <FormikField
                                formik={formik}
                                name="adjustmentsAccordingToBelWertV.incomeValueEstimation.commercial.rentalLossRisk"
                                fullWidth
                                size="small"
                                variant="outlined"
                                InputProps={{ endAdornment: '%' }}
                              />
                            </TableCell>
                          </TableRow>

                          <TableRow>
                            <TableCell sx={cellStyle}>
                              {' '}
                              <Typography as="p" variant="label3" fontWeight={400}>
                                Nicht umlagefähige Betriebskosten
                              </Typography>
                            </TableCell>
                            <TableCell sx={cellStyle}>
                              <FormikField
                                formik={formik}
                                name="adjustmentsAccordingToBelWertV.incomeValueEstimation.residential.details.nonAllocableOperatingCosts"
                                fullWidth
                                size="small"
                                variant="outlined"
                                InputProps={{ endAdornment: '€' }}
                              />
                            </TableCell>
                            <TableCell sx={cellStyle}>
                              <FormikField
                                formik={formik}
                                name="adjustmentsAccordingToBelWertV.incomeValueEstimation.commercial.nonAllocableOperatingCosts"
                                fullWidth
                                size="small"
                                variant="outlined"
                                InputProps={{ endAdornment: '€' }}
                              />
                            </TableCell>
                          </TableRow>

                          <TableRow>
                            <TableCell sx={cellStyle}>
                              {' '}
                              <Typography as="p" variant="label3" fontWeight={400}>
                                Modernisierungsrisiko
                              </Typography>
                            </TableCell>
                            <TableCell sx={cellStyle}>
                              <FormikField
                                formik={formik}
                                name="adjustmentsAccordingToBelWertV.incomeValueEstimation.residential.details.modernizationRisk"
                                fullWidth
                                size="small"
                                variant="outlined"
                                InputProps={{ endAdornment: '€' }}
                              />
                            </TableCell>
                            <TableCell sx={cellStyle}>
                              <FormikField
                                formik={formik}
                                name="adjustmentsAccordingToBelWertV.incomeValueEstimation.commercial.modernizationRisk"
                                fullWidth
                                size="small"
                                variant="outlined"
                                InputProps={{ endAdornment: '€' }}
                              />
                            </TableCell>
                          </TableRow>

                          <TableRow>
                            <TableCell sx={cellStyle}>
                              {' '}
                              <Typography as="p" variant="label3" fontWeight={400}>
                                Bewirtschaftungskosten Garage
                              </Typography>
                            </TableCell>
                            <TableCell sx={cellStyle}>
                              <FormikField
                                formik={formik}
                                name="adjustmentsAccordingToBelWertV.incomeValueEstimation.residential.garageOperatingCosts"
                                fullWidth
                                size="small"
                                variant="outlined"
                                InputProps={{ endAdornment: '€' }}
                              />
                            </TableCell>
                            <TableCell sx={cellStyle} />
                          </TableRow>

                          <TableRow>
                            <TableCell sx={cellStyle}>
                              {' '}
                              <Typography as="p" variant="label3" fontWeight={400}>
                                Bewirtschaftungskosten Stellplätze
                              </Typography>
                            </TableCell>
                            <TableCell sx={cellStyle}>
                              <FormikField
                                formik={formik}
                                name="adjustmentsAccordingToBelWertV.incomeValueEstimation.residential.parkingSpaceOperatingCosts"
                                fullWidth
                                size="small"
                                variant="outlined"
                                InputProps={{ endAdornment: '€' }}
                              />
                            </TableCell>
                            <TableCell sx={cellStyle} />
                          </TableRow>
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Grid>

                  <Grid item xs={12}>
                    <Divider />
                  </Grid>

                  {/* Sachwertermittlung */}
                  <Grid item xs={12}>
                    <Typography as="p" variant="label3" mb={4}>
                      Sachwertermittlung
                    </Typography>
                    <Grid container spacing={2} mt={1}>
                      <Grid item xs={3}>
                        <Typography as="p" variant="label4" mb={1}>
                          Außenanlagen
                        </Typography>
                        <FormikField
                          formik={formik}
                          name="adjustmentsAccordingToBelWertV.assetValueEstimation.externalFacilities"
                          fullWidth
                          InputProps={{ endAdornment: '%' }}
                        />
                      </Grid>
                      <Grid item xs={3}>
                        <Typography as="p" variant="label4" mb={1}>
                          Baunebenkosten
                        </Typography>
                        <FormikField
                          formik={formik}
                          name="adjustmentsAccordingToBelWertV.assetValueEstimation.ancillaryBuildingCosts"
                          fullWidth
                          InputProps={{ endAdornment: '%' }}
                        />
                      </Grid>
                      <Grid item xs={3}>
                        <Typography as="p" variant="label4" mb={1}>
                          Regionalfaktor
                        </Typography>
                        <FormikField
                          formik={formik}
                          name="adjustmentsAccordingToBelWertV.assetValueEstimation.regionalFactor"
                          fullWidth
                        />
                      </Grid>
                      <Grid item xs={3}>
                        <Typography as="p" variant="label4" mb={1}>
                          Sachwertfaktor / Nachhaltigkeitsfaktor
                        </Typography>
                        <FormikField
                          formik={formik}
                          name="adjustmentsAccordingToBelWertV.assetValueEstimation.assetValueSustainabilityFactor"
                          fullWidth
                        />
                      </Grid>
                      <Grid item xs={3}>
                        <Typography as="p" variant="label4" mb={1}>
                          Stellplatz
                        </Typography>
                        <FormikField
                          formik={formik}
                          name="adjustmentsAccordingToBelWertV.mortgageValueDetails.generalValuation.parkingSpace"
                          fullWidth
                          InputProps={{ endAdornment: '€' }}
                        />
                      </Grid>
                      <Grid item xs={3}>
                        <Typography as="p" variant="label4" mb={1}>
                          Carport
                        </Typography>
                        <FormikField
                          formik={formik}
                          name="adjustmentsAccordingToBelWertV.mortgageValueDetails.generalValuation.carport"
                          fullWidth
                          InputProps={{ endAdornment: '€' }}
                        />
                      </Grid>
                      <Grid item xs={3}>
                        <Typography as="p" variant="label4" mb={1}>
                          Garage
                        </Typography>
                        <FormikField
                          formik={formik}
                          name="adjustmentsAccordingToBelWertV.mortgageValueDetails.generalValuation.garage"
                          fullWidth
                          InputProps={{ endAdornment: '€' }}
                        />
                      </Grid>
                      <Grid item xs={3}>
                        <Typography as="p" variant="label4" mb={1}>
                          Tiefgarage
                        </Typography>
                        <FormikField
                          formik={formik}
                          name="adjustmentsAccordingToBelWertV.mortgageValueDetails.generalValuation.undergroundGarage"
                          fullWidth
                          InputProps={{ endAdornment: '€' }}
                        />
                      </Grid>
                    </Grid>
                  </Grid>

                  {/* Bottom text area */}
                  <Grid item xs={12}>
                    <Typography as="p" variant="label4" mb={1}>
                      Begründung der vorgenommenen Anpassungen
                    </Typography>
                    <CsTextAreaSM
                      name="adjustmentsAccordingToBelWertV.reasonForChanges"
                      value={formik.values?.adjustmentsAccordingToBelWertV?.reasonForChanges}
                      onChange={formik.handleChange}
                      fullWidth
                      multiline
                      rows={2}
                    />
                  </Grid>
                </Grid>
              )}
            </Box>
          </form>
        </AccordionDetails>
      </Accordion>
    </>
  );
};

export default Genopace;

const FormikField = ({ formik, name, ...props }) => (
  <CsTextFieldSM
    name={name}
    value={getIn(formik.values, name)}
    onChange={formik.handleChange}
    {...props}
  />
);

const Accordion = styled((props) => (
  <MuiAccordion disableGutters elevation={0} square {...props} />
))(({ theme }) => ({
  border: `1px solid ${theme.palette.divider}`,
  '&:not(:last-child)': {
    borderBottom: 0
  },
  '&::before': {
    display: 'none'
  }
}));

const AccordionSummary = styled((props) => (
  <MuiAccordionSummary
    expandIcon={<Icon icon="ph:plus-bold" width="1.2em" height="1.2em" />}
    {...props}
  />
))(({ theme }) => ({
  backgroundColor:
    theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, .05)' : 'rgba(0, 0, 0, .03)',
  flexDirection: 'row-reverse',
  '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': {
    transform: 'rotate(90deg)'
  },
  '& .MuiAccordionSummary-content': {
    marginLeft: theme.spacing(1)
  }
}));

const AccordionDetails = styled(MuiAccordionDetails)(({ theme }) => ({
  padding: theme.spacing(2),
  borderTop: '1px solid rgba(0, 0, 0, .125)'
}));
