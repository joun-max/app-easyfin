import { CsTextFieldSM, CsSelectSM, CsTextAreaSM } from '@/@core/components/styledComponents';
import { useAuth } from '@/hooks/useAuth';
import { NoOfSalariesPerYearEnum } from '@/utils/LoanAppEnums ';
import { applicantOneSchema } from '@/utils/Schemas';
import { countries, euCountry, serverDateFormat } from '@/utils/hepler';
import {
  Box,
  Divider,
  FormControlLabel,
  Grid,
  Radio,
  RadioGroup,
  Stack,
  Typography,
  FormControl,
  MenuItem,
  Checkbox
} from '@mui/material';
import { useFormik } from 'formik';
import React, { useEffect } from 'react';

function Applicant1({ submitForms, setSubmitForms, collectData }) {
  const { applicantData } = useAuth();
  const formik = useFormik({
    initialValues: applicantData?.households[0].applicants.firstApplicant,
    validationSchema: applicantOneSchema,
    onSubmit: (values) => {
      console.log('values', values);
      if (submitForms) collectData('firstApplicant', values);
    }
  });

  useEffect(() => {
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

  return (
    <>
      <Typography as="p" fontWeight={600} mb={2}>
        {console.log('ERRORS', formik.errors)}
        Antragsteller 1
      </Typography>
      <form>
        <Box className="applicant_form" mt={-0.5}>
          <Grid container columnSpacing={4} rowSpacing={2}>
            <Grid item xs={12}>
              <FormControl>
                <RadioGroup
                  row
                  aria-labelledby="demo-row-radio-buttons-group-label"
                  name={`personData.person.gender`}
                  value={formik.values.personData?.person?.gender}
                  onChange={formik.handleChange}>
                  <FormControlLabel value="HERR" control={<Radio />} label="Herr" />
                  <FormControlLabel value="FRAU" control={<Radio />} label="Frau" />
                </RadioGroup>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="body1" mb={1}>
                First name
              </Typography>
              <CsTextFieldSM
                fullWidth
                name={`personData.person.firstName`}
                value={formik.values.personData?.person?.firstName}
                onChange={formik.handleChange}
                error={
                  formik.touched.personData?.person?.firstName &&
                  Boolean(formik.errors.personData?.person?.firstName)
                }
                helperText={
                  formik.touched.personData?.person?.firstName &&
                  formik.errors.personData?.person?.firstName
                }
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="body1" mb={1}>
                Last name
              </Typography>
              <CsTextFieldSM
                fullWidth
                name={`personData.person.lastName`}
                value={formik.values.personData?.person?.lastName}
                className="border_0 c_input"
                onChange={formik.handleChange}
                error={
                  formik.touched.personData?.person?.lastName &&
                  Boolean(formik.errors.personData?.person?.lastName)
                }
                helperText={
                  formik.touched.personData?.person?.lastName &&
                  formik.errors.personData?.person?.lastName
                }
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="body1" mb={1}>
                Telephone
              </Typography>
              <Stack direction="row" gap={1}>
                <Box flexBasis={'30%'}>
                  <CsTextFieldSM
                    fullWidth
                    type="number"
                    className="border_0 c_input"
                    name={`contactInfo.telephone.phonePrefix`}
                    value={formik.values.contactInfo?.telephone?.phonePrefix}
                    onChange={formik.handleChange}
                  />
                </Box>
                <Box alignSelf="center">-</Box>
                <Box flex="1">
                  <CsTextFieldSM
                    fullWidth
                    type="number"
                    className="border_0 c_input"
                    name={`contactInfo.telephone.phoneNumber`}
                    value={formik.values.contactInfo?.telephone?.phoneNumber}
                    onChange={formik.handleChange}
                  />
                </Box>
              </Stack>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="body1" mb={1}>
                Email
              </Typography>
              <CsTextFieldSM
                fullWidth
                type="email"
                name={`contactInfo.email`}
                value={formik.values.contactInfo?.email}
                className="border_0 c_input"
                onChange={formik.handleChange}
                error={
                  formik.touched.contactInfo?.email && Boolean(formik.errors.contactInfo?.email)
                }
                helperText={formik.touched.contactInfo?.email && formik.errors.contactInfo?.email}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Stack direction="row" gap={1}>
                <Box flexBasis={'50%'}>
                  <Typography as="label" variant="body1" mb={1}>
                    Date of birth
                  </Typography>

                  <CsTextFieldSM
                    fullWidth
                    type="date"
                    className="border_0 c_input"
                    name={`personData.dob`}
                    value={serverDateFormat(formik.values.personData?.dob)}
                    onChange={formik.handleChange}
                  />
                </Box>
                <Box flexBasis="50%">
                  <Typography as="label" variant="body1" mb={1}>
                    Birth place
                  </Typography>

                  <CsTextFieldSM
                    fullWidth
                    type="text"
                    className="border_0 c_input"
                    name={`personData.birthPlace`}
                    value={formik.values.personData?.birthPlace}
                    onChange={formik.handleChange}
                  />
                </Box>
              </Stack>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="body1" mb={1}>
                Further contact option
              </Typography>
              <CsTextAreaSM
                fullWidth
                multiline
                sx={{ minHeight: '30px' }}
                name={`contactInfo.additionalInfo`}
                value={formik.values.contactInfo?.additionalInfo}
                className="text_area"
                onChange={formik.handleChange}
              />
            </Grid>
            <Grid item xs={12}>
              <Divider sx={{ borderColor: '#fff', borderWidth: '2px' }} />
            </Grid>
            <Grid item xs={12}>
              <Typography as="label" fontWeight={600} variant="body1" mb={1}>
                Address
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="label" variant="body1" mb={1}>
                Street
              </Typography>
              <CsTextFieldSM
                fullWidth
                type="text"
                className="border_0 c_input"
                name="livingSituation.address.street"
                value={formik.values.livingSituation?.address?.street}
                onChange={formik.handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={2}>
              <Typography as="label" variant="body1" mb={1}>
                Nr
              </Typography>
              <CsTextFieldSM
                fullWidth
                type="text"
                className="border_0 c_input"
                name="livingSituation.address.houseNo"
                value={formik.values.livingSituation?.address?.houseNo}
                onChange={formik.handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={2}>
              <Typography as="label" variant="body1" mb={1}>
                Zip code
              </Typography>
              <CsTextFieldSM
                fullWidth
                type="text"
                className="border_0 c_input"
                name="livingSituation.address.plz"
                value={formik.values.livingSituation?.address?.plz}
                onChange={formik.handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="label" variant="body1" mb={1}>
                City
              </Typography>
              <CsTextFieldSM
                fullWidth
                type="text"
                className="border_0 c_input"
                name="livingSituation.address.ort"
                value={formik.values.livingSituation?.address?.ort}
                onChange={formik.handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="label" variant="body1" mb={1}>
                Residence since
              </Typography>
              <CsTextFieldSM
                fullWidth
                type="date"
                className="border_0 c_input"
                name="livingSituation.residenseSince"
                value={serverDateFormat(formik.values.livingSituation?.residenseSince)}
                onChange={formik.handleChange}
              />
            </Grid>
            <Grid item xs={12}>
              <Divider sx={{ borderColor: '#fff', borderWidth: '2px' }} />
            </Grid>
            <Grid item xs={12}>
              <Typography as="label" fontWeight={600} variant="body1" mb={1}>
                Previous address
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="label" variant="body1" mb={1}>
                Street
              </Typography>
              <CsTextFieldSM
                fullWidth
                type="text"
                className="border_0 c_input"
                name="livingSituation.previousAddress.street"
                value={formik.values.livingSituation?.previousAddress?.street}
                onChange={formik.handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={2}>
              <Typography as="label" variant="body1" mb={1}>
                Nr
              </Typography>
              <CsTextFieldSM
                fullWidth
                type="text"
                className="border_0 c_input"
                name="livingSituation.previousAddress.houseNo"
                value={formik.values.livingSituation?.previousAddress?.houseNo}
                onChange={formik.handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={2}>
              <Typography as="label" variant="body1" mb={1}>
                Zip code
              </Typography>
              <CsTextFieldSM
                fullWidth
                type="text"
                className="border_0 c_input"
                name="livingSituation.previousAddress.plz"
                value={formik.values.livingSituation?.previousAddress?.plz}
                onChange={formik.handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="label" variant="body1" mb={1}>
                City
              </Typography>
              <CsTextFieldSM
                fullWidth
                type="text"
                className="border_0 c_input"
                name="livingSituation.previousAddress.ort"
                value={formik.values.livingSituation?.previousAddress?.ort}
                onChange={formik.handleChange}
              />
            </Grid>
            <Grid item xs={12}>
              <Divider sx={{ borderColor: '#fff', borderWidth: '2px' }} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="body1" mb={1}>
                marital status
              </Typography>
              <FormControl fullWidth>
                <CsSelectSM
                  className="border_0 c_input"
                  name="personData.maritalStatus['@type']"
                  value={formik.values.personData?.maritalStatus?.['@type']}
                  onChange={formik.handleChange}>
                  <MenuItem value="">--select--</MenuItem>
                  <MenuItem value="LEDIG">Single</MenuItem>
                  <MenuItem value="VERHEIRATET">Married</MenuItem>
                  <MenuItem value="VERWITWET">Widowed</MenuItem>
                  <MenuItem value="GESCHIEDEN">Divorced</MenuItem>
                  <MenuItem value="GETRENNT_LEBEND">Separated</MenuItem>
                  <MenuItem value="LEBENSPARTNERSCHAFT">Civil Partnership</MenuItem>
                </CsSelectSM>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              {['GETRENNT_LEBEND', 'LEBENSPARTNERSCHAFT', 'VERHEIRATET'].includes(
                formik.values.personData?.maritalStatus?.['@type']
              ) && (
                <>
                  <Typography as="label" variant="body1" mb={1}>
                    Separation of goods agreed upon
                  </Typography>
                  <FormControl fullWidth>
                    <RadioGroup
                      row
                      aria-labelledby="demo-row-radio-buttons-group-label"
                      name={`personData.maritalStatus.separateGoodAgreed`}
                      value={formik.values.personData?.maritalStatus?.separateGoodAgreed}
                      onChange={formik.handleChange}>
                      <FormControlLabel value={true} control={<Radio />} label="Yes" />
                      <FormControlLabel value={false} control={<Radio />} label="No" />
                    </RadioGroup>
                  </FormControl>
                </>
              )}
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="body1" mb={1}>
                Nationality
              </Typography>
              <FormControl fullWidth>
                <CsSelectSM
                  className="border_0 c_input"
                  name="personData.nationality"
                  value={formik.values.personData?.nationality}
                  onChange={formik.handleChange}>
                  {countries.map((country) => {
                    return (
                      <MenuItem value={country.code} key={country.code}>
                        {country.label}
                      </MenuItem>
                    );
                  })}
                </CsSelectSM>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={3}>
              <Typography as="label" variant="body1" mb={1}>
                Tax Id
              </Typography>
              <CsTextFieldSM
                fullWidth
                type="text"
                className="border_0 c_input"
                name="financialData.taxId"
                value={formik.values.financialData?.taxId}
                onChange={formik.handleChange}
              />
            </Grid>
            {!euCountry.includes(formik.values.personData?.nationality) && (
              <>
                <Grid item xs={12} sm={6}>
                  <Typography as="label" variant="body1" mb={1}>
                    In Germany Since
                  </Typography>
                  <CsTextFieldSM
                    fullWidth
                    type="date"
                    className="border_0 c_input"
                    name="personData.notEUCitizen.inGermanySince"
                    value={serverDateFormat(formik.values.personData?.notEUCitizen?.inGermanySince)}
                    onChange={formik.handleChange}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography as="label" variant="body1" mb={1}>
                    Residence permit
                  </Typography>
                  <FormControl fullWidth>
                    <CsSelectSM
                      className="border_0 c_input"
                      name="personData.notEUCitizen.residencePermit['@type']"
                      value={
                        formik.values.personData?.notEUCitizen?.residencePermit?.['@type'] || ''
                      }
                      onChange={formik.handleChange}>
                      <MenuItem value="">Select</MenuItem>
                      <MenuItem value="VISUM">Visa</MenuItem>
                      <MenuItem value="AUFENTHALTSERLAUBNIS">Residence permit</MenuItem>
                      <MenuItem value="NIEDERLASSUNGSERLAUBNIS">Settlement permit</MenuItem>
                      <MenuItem value="DAUERAUFENTHALT_EU">
                        Permanent residence permit (EU)
                      </MenuItem>
                    </CsSelectSM>
                  </FormControl>
                </Grid>
                {['VISUM', 'AUFENTHALTSERLAUBNIS'].includes(
                  formik.values.personData?.notEUCitizen?.residencePermit?.['@type']
                ) && (
                  <>
                    <Grid item xs={12} sm={6}>
                      <Typography as="label" variant="body1" mb={1}>
                        Limited until
                      </Typography>
                      <CsTextFieldSM
                        fullWidth
                        type="date"
                        className="border_0 c_input"
                        name="personData.notEUCitizen.residencePermit.limitedTo"
                        value={serverDateFormat(
                          formik.values.personData?.notEUCitizen?.residencePermit?.limitedTo
                        )}
                        onChange={formik.handleChange}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography as="label" variant="body1" mb={1}>
                        Work permit
                      </Typography>
                      <FormControl fullWidth>
                        <CsSelectSM
                          className="border_0 c_input"
                          name="personData.notEUCitizen.residencePermit.workPermit['@type']"
                          value={
                            formik.values.personData?.notEUCitizen?.residencePermit?.workPermit?.[
                              '@type'
                            ]
                          }
                          onChange={formik.handleChange}>
                          <MenuItem value="ARBEITSERLAUBNIS_VORHANDEN">
                            Work permit available
                          </MenuItem>
                          <MenuItem value="KEINE_ARBEITSERLAUBNIS">No work permit</MenuItem>
                        </CsSelectSM>
                      </FormControl>
                    </Grid>
                    {formik.values.personData?.notEUCitizen?.residencePermit?.workPermit?.[
                      '@type'
                    ] === 'ARBEITSERLAUBNIS_VORHANDEN' && (
                      <Grid item xs={12} sm={6}>
                        <Typography as="label" variant="body1" mb={1}>
                          work permit Limited until
                        </Typography>
                        <CsTextFieldSM
                          fullWidth
                          type="date"
                          className="border_0 c_input"
                          name="personData.notEUCitizen.residencePermit.workPermit.limitedTo"
                          value={serverDateFormat(
                            formik.values.personData?.notEUCitizen?.residencePermit?.workPermit
                              ?.limitedTo
                          )}
                          onChange={formik.handleChange}
                        />
                      </Grid>
                    )}
                  </>
                )}
              </>
            )}

            <Grid item xs={12}>
              <Divider sx={{ borderColor: '#fff', borderWidth: '2px' }} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="body1" mb={1}>
                Type of employment
              </Typography>
              <FormControl fullWidth>
                <CsSelectSM
                  className="border_0 c_input"
                  name="financialData.occupation['@type']"
                  value={formik.values.financialData?.occupation?.['@type'] || ''}
                  onChange={formik.handleChange}>
                  <MenuItem value="">--select--</MenuItem>
                  <MenuItem value="ANGESTELLTER">Employee</MenuItem>
                  <MenuItem value="ARBEITER">Workers</MenuItem>
                  <MenuItem value="ARBEITSLOSER">Unemployed</MenuItem>
                  <MenuItem value="BEAMTER">Civil servant</MenuItem>
                  <MenuItem value="FREIBERUFLER">freelancer</MenuItem>
                  <MenuItem value="HAUSHALTENDE_PERSON">Housewife/househusband</MenuItem>
                  <MenuItem value="RENTNER">Retiree</MenuItem>
                  <MenuItem value="SELBSTSTAENDIGER">Self-employed person</MenuItem>
                </CsSelectSM>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={3}>
              <Typography as="label" variant="body1" mb={1}>
                Net income
              </Typography>
              <CsTextFieldSM
                fullWidth
                type="number"
                className="border_0 c_input"
                name={`financialData.monthlyIncome`}
                value={formik.values.financialData?.monthlyIncome}
                onChange={formik.handleChange}
              />
            </Grid>
            {[
              'ANGESTELLTER',
              'ARBEITER',
              'ARBEITSLOSER',
              'BEAMTER',
              'FREIBERUFLER',
              'HAUSHALTENDE_PERSON',
              'SELBSTSTAENDIGER'
            ].includes(formik.values.financialData?.occupation?.['@type']) && (
              <Grid item xs={12} sm={6}>
                <Typography as="label" variant="body1" mb={1}>
                  Profession
                </Typography>
                <CsTextFieldSM
                  fullWidth
                  className="border_0 c_input"
                  name="financialData.occupation.profession"
                  value={formik.values.financialData?.occupation?.profession}
                  onChange={formik.handleChange}
                />
              </Grid>
            )}
            {['ANGESTELLTER', 'ARBEITER', 'BEAMTER'].includes(
              formik.values.financialData?.occupation?.['@type']
            ) && (
              <Grid item xs={12} sm={6}>
                <Typography as="label" variant="body1" mb={1}>
                  Number of salaries per year
                </Typography>
                <FormControl fullWidth>
                  <CsSelectSM
                    className="border_0 c_input"
                    name="financialData.occupation.employmentType.noOfSalriesPerYear"
                    value={
                      formik.values.financialData?.occupation?.employmentType?.noOfSalriesPerYear
                    }
                    onChange={formik.handleChange}>
                    <MenuItem value={NoOfSalariesPerYearEnum.ZWOELF}>12</MenuItem>
                    <MenuItem value={NoOfSalariesPerYearEnum.ZWOELF_EINHALB}>12,5</MenuItem>
                    <MenuItem value={NoOfSalariesPerYearEnum.DREIZEHN}>13</MenuItem>
                    <MenuItem value={NoOfSalariesPerYearEnum.DREIZEHN_EINHALB}>13,5</MenuItem>
                    <MenuItem value={NoOfSalariesPerYearEnum.VIERZEHN}>14</MenuItem>
                    <MenuItem value={NoOfSalariesPerYearEnum.VIERZEHN_EINHALB}>14,5</MenuItem>
                    <MenuItem value={NoOfSalariesPerYearEnum.FUENFZEHN}>15</MenuItem>
                  </CsSelectSM>
                </FormControl>
              </Grid>
            )}
            {['ANGESTELLTER', 'ARBEITER', 'BEAMTER'].includes(
              formik.values.financialData?.occupation?.['@type']
            ) && (
              <Grid item xs={12} sm={6}>
                <Typography as="label" variant="body1" mb={1}>
                  Employer
                </Typography>
                <CsTextFieldSM
                  fullWidth
                  type="text"
                  className="border_0 c_input"
                  name="financialData.occupation.employmentType.employer.name"
                  value={formik.values.financialData?.occupation?.employmentType?.employer?.name}
                  onChange={formik.handleChange}
                />
              </Grid>
            )}
            {['ANGESTELLTER', 'ARBEITER', 'BEAMTER'].includes(
              formik.values.financialData?.occupation?.['@type']
            ) && (
              <Grid item xs={12} sm={6}>
                <Typography as="label" variant="body1" mb={1}>
                  Is the employer based in Germany?
                </Typography>
                <FormControl>
                  <RadioGroup
                    row
                    aria-labelledby="emplyoye-row-radio-buttons-group-label"
                    name="financialData.occupation.employmentType.employer.inGermany"
                    value={
                      formik.values.financialData?.occupation?.employmentType?.employer?.inGermany
                    }
                    onChange={formik.handleChange}>
                    <FormControlLabel value={true} control={<Radio />} label="Yes" />
                    <FormControlLabel value={false} control={<Radio />} label="No" />
                  </RadioGroup>
                </FormControl>
              </Grid>
            )}
            {['ANGESTELLTER', 'ARBEITER', 'BEAMTER'].includes(
              formik.values.financialData?.occupation?.['@type']
            ) && (
              <Grid item xs={12} sm={6}>
                <Typography as="label" variant="body1" mb={1}>
                  Employed since
                </Typography>
                <CsTextFieldSM
                  fullWidth
                  type="date"
                  className="border_0 c_input"
                  name="financialData.occupation.employmentType.employmentSince"
                  value={serverDateFormat(
                    formik.values.financialData?.occupation?.employmentType?.employmentSince
                  )}
                  onChange={formik.handleChange}
                />
              </Grid>
            )}
            {['FREIBERUFLER', 'SELBSTSTAENDIGER'].includes(
              formik.values.financialData?.occupation?.['@type']
            ) && (
              <>
                <Grid item xs={12} sm={6}>
                  <Typography as="label" variant="body1" mb={1}>
                    Active since
                  </Typography>
                  <CsTextFieldSM
                    fullWidth
                    type="date"
                    className="border_0 c_input"
                    name="financialData.occupation.independentActivity.workingSince"
                    value={serverDateFormat(
                      formik.values.financialData?.occupation?.independentActivity?.workingSince
                    )}
                    onChange={formik.handleChange}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography as="label" variant="body1" mb={1}>
                    Job title
                  </Typography>
                  <FormControl fullWidth>
                    <CsSelectSM
                      name="financialData.occupation.independentActivity.jobTitle"
                      value={formik.values.financialData?.occupation?.independentActivity?.jobTitle}
                      onChange={formik.handleChange}>
                      <MenuItem value="">Select</MenuItem>
                      <MenuItem value="ALTENPFLEGER">elderly care nurse</MenuItem>
                      <MenuItem value="AMBULANTER_KRANKENPFLEGER">home care nurse</MenuItem>
                    </CsSelectSM>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography as="label" variant="body1" mb={1}>
                    company
                  </Typography>
                  <CsTextFieldSM
                    fullWidth
                    type="text"
                    className="border_0 c_input"
                    name="financialData.occupation.independentActivity.company"
                    value={formik.values.financialData?.occupation?.independentActivity?.company}
                    onChange={formik.handleChange}
                  />
                </Grid>
              </>
            )}
            {['ANGESTELLTER', 'ARBEITER', 'BEAMTER'].includes(
              formik.values.financialData?.occupation?.['@type']
            ) && (
              <Grid item xs={12} sm={6}>
                <Typography as="label" variant="body1" mb={1}>
                  &nbsp;
                </Typography>
                <Checkbox
                  checked={
                    formik.values.financialData?.occupation?.employmentType?.probationaryPeriod
                  }
                  name="financialData.occupation.employmentType.probationaryPeriod"
                  id="probationaryPeriod"
                  onChange={(e) =>
                    formik.setFieldValue(
                      'financialData.occupation.employmentType.probationaryPeriod',
                      e.target.checked
                    )
                  }
                />
                <label
                  className="f15w400"
                  style={{ marginLeft: '5px' }}
                  htmlFor="probationaryPeriod">
                  Probationary period
                </label>
              </Grid>
            )}
            {['ANGESTELLTER', 'ARBEITER'].includes(
              formik.values.financialData?.occupation?.['@type']
            ) && (
              <Grid item xs={12} sm={6}>
                <Typography as="label" variant="body1" mb={1}>
                  Employment status
                </Typography>
                <FormControl>
                  <RadioGroup
                    row
                    aria-labelledby="emplyoye-row-radio-buttons-group-label"
                    name="financialData.occupation.employmentStatus"
                    value={formik.values.financialData?.occupation?.employmentStatus}
                    onChange={formik.handleChange}>
                    <FormControlLabel value={'UNBEFRISTET'} control={<Radio />} label="Permanent" />
                    <FormControlLabel value={'BEFRISTET'} control={<Radio />} label="Limited" />
                  </RadioGroup>
                </FormControl>
              </Grid>
            )}
            <Grid item xs={12}>
              <Divider sx={{ borderColor: '#fff', borderWidth: '2px' }} />
              <Typography as="h4" mt={1} fontWeight={600}>
                Situation after retirement
              </Typography>
            </Grid>
            <Grid item xs={12} sm={3}>
              <Typography as="label" variant="body1" mb={1}>
                Start of retirement
              </Typography>
              <CsTextFieldSM
                fullWidth
                type="date"
                className="border_0 c_input"
                name="financialData.occupation.situationAfterRetirement.retirementDate"
                value={serverDateFormat(
                  formik.values.financialData?.occupation?.situationAfterRetirement?.retirementDate
                )}
                onChange={formik.handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <Typography as="label" variant="body1" mb={1}>
                Statutory pension
              </Typography>
              <CsTextFieldSM
                fullWidth
                type="number"
                className="border_0 c_input"
                name="financialData.occupation.situationAfterRetirement.statutoryPensionMonthly"
                value={
                  formik.values.financialData?.occupation?.situationAfterRetirement
                    ?.statutoryPensionMonthly
                }
                onChange={formik.handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <Typography as="label" variant="body1" mb={1}>
                Private Rent
              </Typography>
              <CsTextFieldSM
                fullWidth
                type="number"
                className="border_0 c_input"
                name="financialData.occupation.situationAfterRetirement.privatePensionMonthly"
                value={
                  formik.values.financialData?.occupation?.situationAfterRetirement
                    ?.privatePensionMonthly
                }
                onChange={formik.handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <Typography as="label" variant="body1" mb={1}>
                Other income
              </Typography>
              <CsTextFieldSM
                fullWidth
                type="number"
                className="border_0 c_input"
                name="financialData.occupation.situationAfterRetirement.otherIncomeMonthly"
                value={
                  formik.values.financialData?.occupation?.situationAfterRetirement
                    ?.otherIncomeMonthly
                }
                onChange={formik.handleChange}
              />
            </Grid>
            <Grid item xs={12}>
              <Divider sx={{ borderColor: '#fff', borderWidth: '2px' }} />
              <Typography as="h4" mt={1} fontWeight={600}>
                Riester information
              </Typography>
            </Grid>
            <Grid item xs={12} sm={5}>
              <Typography as="label" variant="body1" mb={1}>
                Social Security Number
              </Typography>
              <CsTextFieldSM
                fullWidth
                type="text"
                className="border_0 c_input"
                name={`financialData.otherInfo.socialSecurityNumber`}
                value={formik.values.financialData?.otherInfo?.socialSecurityNumber}
                onChange={formik.handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="label" variant="body1" mb={1}>
                Income previous year
              </Typography>
              <CsTextFieldSM
                fullWidth
                type="number"
                className="border_0 c_input"
                name={`financialData.otherInfo.prevGrossAnnualIncome`}
                value={formik.values.financialData?.otherInfo?.prevGrossAnnualIncome}
                onChange={formik.handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <Typography as="label" variant="body1" mb={1}>
                Income act. Year
              </Typography>
              <CsTextFieldSM
                fullWidth
                type="number"
                className="border_0 c_input"
                name={`financialData.otherInfo.grossAnnualIncomeExpected`}
                value={formik.values.financialData?.otherInfo?.grossAnnualIncomeExpected}
                onChange={formik.handleChange}
              />
            </Grid>
          </Grid>
        </Box>
      </form>
    </>
  );
}

export default Applicant1;
