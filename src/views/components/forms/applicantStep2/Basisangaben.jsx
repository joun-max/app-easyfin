import {
  Grid,
  Typography,
  Box,
  Divider,
  FormControl,
  MenuItem,
  RadioGroup,
  Radio,
  InputAdornment,
  FormControlLabel,
  Tooltip
} from '@mui/material';
import {
  CsSelectSM,
  CsTextFieldSM,
  CsFomControlLabel,
  CsAutoCompleteSM,
  CustomeToolTip
} from '@/@core/components/styledComponents';

import React, { useEffect } from 'react';
import { useFormik } from 'formik';
import { useAuth } from '@/hooks/useAuth';

import Translations from '@/layouts/components/Translations';
import { FinancePurposeEnum } from '@/utils/LoanAppEnums';
import { Icon } from '@iconify/react';
import { mergeImmobileObjects, mergeImmobileWithDifferences } from '@/utils/hepler';
import FieldWithTooltip from '../../FieldWithTooltip';

function Basisangaben({
  type,
  editIndex,
  handleDestroyUse,
  collectData,
  submitForms,
  setSubmitForms
}) {
  const { applicantData, setApplicantData, setFormDirty, importData } = useAuth();
  const [findCity, setFindCity] = React.useState(false);
  const [cities, setCities] = React.useState([]);

  const fetchZipCityData = async (plz, setState) => {
    const response = await fetch('/data/zipCity.json');
    const zipCityR = await response.json();

    const filtered = zipCityR.filter((item) => item.PLZ === plz);

    setState(filtered);
  };

  const formik = useFormik({
    initialValues:
      type === 'existingProperty'
        ? mergeImmobileWithDifferences(
            applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien,
            importData.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien
          ).length > 0
          ? mergeImmobileObjects(
              applicantData.households?.[
                '0'
              ]?.financialSituation?.existingImmobilienCapture?.existingImmobilien.find(
                (item) => item._id === editIndex
              ),
              importData.households?.['0']?.financialSituation?.existingImmobilienCapture
                ?.existingImmobilien
                ? importData.households?.[
                    '0'
                  ]?.financialSituation?.existingImmobilienCapture?.existingImmobilien.find(
                    (item) => item._id === editIndex
                  )
                : {}
            )
          : {}
        : applicantData.financeObject || importData.financeObject
          ? mergeImmobileObjects(applicantData.financeObject, importData.financeObject)
          : {},

    onSubmit: (values) => {
      if (submitForms) {
        if (type) {
          // collectData('building', values);

          let property = mergeImmobileWithDifferences(
            applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien,
            importData?.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien
          );
          let index = property.findIndex((item) => item._id === editIndex);
          if (index || index === 0) {
            property[index] = {
              ...property?.[index],
              ...values
            };
          }

          setApplicantData((prevState) => ({
            ...prevState,
            households: prevState.households.map((household) => ({
              ...household,
              financialSituation: {
                ...household.financialSituation,
                existingImmobilienCapture: {
                  ...household.financialSituation.existingImmobilienCapture,
                  existingImmobilien: property
                }
              }
            }))
          }));
        } else {
          setApplicantData((prevState) => ({
            ...prevState,
            financeObject: {
              ...prevState.financeObject,
              immobilie: values.immobilie
            }
          }));
        }
      }
    }
  });

  React.useEffect(() => {
    formik.setFieldValue(
      'immobilie.typ.plotSize',
      applicantData?.financeObject?.immobilie?.typ?.plotSize
    );
  }, [applicantData?.financeObject?.immobilie?.typ?.plotSize]);

  useEffect(() => {
    if (!applicantData?.financeObject?.immobilie?.typ?.['@type']) {
      formik.setFieldValue('immobilie.typ["@type"]', 'IMMOBILIE_OHNE_TYP');
    }
  }, []);

  React.useEffect(() => {
    const plz = formik.values?.immobilie?.address?.plz;
    if (plz && plz.length > 2) fetchZipCityData(plz, setCities);
  }, [formik.values?.immobilie?.address?.plz]);

  React.useEffect(() => {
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
    if (name === "immobilie.typ['@type']") {
      if (value === 'BAUGRUNDSTUECK') {
        handleDestroyUse(true);
      } else {
        handleDestroyUse(false);
      }
    }
    formik.setFieldValue(key, value);
  };

  const marketValurHandler = (e) => {
    let val = e.target.value;
    setApplicantData((prev) => ({
      ...prev,
      financeRequirement: {
        ...prev.financeRequirement,
        finPurpose: {
          ...prev?.financeRequirement?.finPurpose,
          marketValueFinancingObject: val
        }
      }
    }));
  };

  return (
    <form>
      <Grid
        container
        columnSpacing={2}
        rowSpacing={2}
        marginLeft={0}
        width="100%"
        className={type ? 'bg_main applicant_form' : ''}>
        <Grid item xs={12} sm={5}>
          <FieldWithTooltip
            isDifference={formik.values?.immobilie?.isDifferent ?? false}
            action={switchValueAction}
            name="immobilie.address.street"
            label={<Translations text="COMMON.ADDRESS.STREET" />}
            serverData={
              formik.values?.immobilie?.server
                ? formik.values?.immobilie?.server?.address?.street
                : formik.values?.immobilie?.address?.street
            }
            thirdPartyData={formik.values?.immobilie?.thirdParty?.address?.street}>
            <CsTextFieldSM
              fullWidth
              type="text"
              name="immobilie.address.street"
              value={
                formik.values?.immobilie?.server
                  ? formik.values?.immobilie?.server?.address?.street
                  : formik.values?.immobilie?.address?.street
              }
              onChange={formik.handleChange}
            />
          </FieldWithTooltip>
          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.street && formik.errors.street}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={1}>
          <FieldWithTooltip
            isDifference={formik.values?.immobilie?.isDifferent ?? false}
            action={switchValueAction}
            name="immobilie.address.houseNo"
            label={<Translations text="COMMON.ADDRESS.HOUSE_NO" />}
            serverData={
              formik.values?.immobilie?.server
                ? formik.values?.immobilie?.server?.address?.houseNo
                : formik.values?.immobilie?.address?.houseNo
            }
            thirdPartyData={formik.values?.immobilie?.thirdParty?.address?.houseNo}>
            <Typography as="label" variant="label4" mb={1}></Typography>
            <CsTextFieldSM
              fullWidth
              type="text"
              name="immobilie.address.houseNo"
              value={
                formik.values?.immobilie?.server
                  ? formik.values?.immobilie?.server?.address?.houseNo
                  : formik.values?.immobilie?.address?.houseNo
              }
              onChange={formik.handleChange}
            />
          </FieldWithTooltip>
          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.no && formik.errors.no}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={2}>
          <FieldWithTooltip
            isDifference={formik.values?.immobilie?.isDifferent ?? false}
            action={switchValueAction}
            name="immobilie.address.plz"
            label={<Translations text="COMMON.ADDRESS.ZIP" />}
            serverData={
              formik.values?.immobilie?.server
                ? formik.values?.immobilie?.server?.address?.plz
                : formik.values?.immobilie?.address?.plz
            }
            thirdPartyData={formik.values?.immobilie?.thirdParty?.address?.plz}>
            <CsTextFieldSM
              fullWidth
              type="text"
              name="immobilie.address.plz"
              value={
                formik.values?.immobilie?.server
                  ? formik.values?.immobilie?.server?.address?.plz
                  : formik.values?.immobilie?.address?.plz
              }
              onChange={(e) => {
                if (e.target.value.length <= 5) {
                  formik.handleChange(e);
                  // setFindCity(false);
                  formik.setFieldValue('immobilie.address.ort', '');
                } else {
                  return () => {};
                }
              }}
              onBlur={() => setFindCity((prev) => !prev)}
            />
          </FieldWithTooltip>

          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.zipcode && formik.errors.zipcode}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={4}>
          <FieldWithTooltip
            isDifference={formik.values?.immobilie?.isDifferent ?? false}
            action={switchValueAction}
            name="immobilie.address.ort"
            label={<Translations text="COMMON.ADDRESS.CITY" />}
            serverData={
              formik.values?.immobilie?.server
                ? formik.values?.immobilie?.server?.address?.ort
                : formik.values?.immobilie?.address?.ort
            }
            thirdPartyData={formik.values?.immobilie?.thirdParty?.address?.ort}>
            <CsAutoCompleteSM
              key={formik.values?.immobilie?.address?.plz}
              freeSolo
              name="immobilie.address.ort"
              onChange={(event, newValue) => {
                let city = newValue?.Ortstteil
                  ? newValue?.Ort + '(' + newValue?.Ortstteil + ')'
                  : newValue?.Ort;
                formik.setFieldValue('immobilie.address.ort', city || '');
              }}
              inputValue={
                formik.values?.immobilie?.server
                  ? formik.values?.immobilie?.server?.address?.ort
                  : formik.values?.immobilie?.address?.ort
              }
              onInputChange={(event, newInputValue) => {
                formik.setFieldValue('immobilie.address.ort', newInputValue || '');
              }}
              size="small"
              disablePortal
              id="city-old"
              options={cities}
              getOptionLabel={(option) =>
                option.Ortstteil ? option.Ort + '(' + option.Ortstteil + ')' : option.Ort || ''
              }
              renderOption={(props, option) => (
                <Box component="li" {...props}>
                  <Typography as="p">
                    {option.Ort}
                    {option.Ortstteil ? `(${option.Ortstteil})` : ''}
                  </Typography>
                </Box>
              )}
              renderInput={(params) => <CsTextFieldSM {...params} name="immobilie.address.ort" />}
            />
          </FieldWithTooltip>

          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.city && formik.errors.city}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={5}>
          <FieldWithTooltip
            isDifference={formik.values?.immobilie?.isDifferent ?? false}
            action={switchValueAction}
            name="immobilie.typ['@type']"
            label={<Translations text="REAL_ESTATE.BASIC_INFO.TYPE_OF_PROPERTY" />}
            serverData={
              formik.values?.immobilie?.server
                ? formik.values?.immobilie?.server?.typ?.['@type']
                : formik.values?.immobilie?.typ?.['@type']
            }
            thirdPartyData={formik.values?.immobilie?.thirdParty?.typ?.['@type']}>
            <FormControl fullWidth>
              <CsSelectSM
                name="immobilie.typ['@type']"
                value={
                  formik.values?.immobilie?.server
                    ? formik.values?.immobilie?.server?.typ?.['@type']
                    : formik.values?.immobilie?.typ?.['@type']
                }
                onChange={(e) => {
                  formik.setFieldValue(`immobilie.typ['@type']`, e.target.value);
                  if (e.target.value === 'BAUGRUNDSTUECK') {
                    handleDestroyUse(true);
                  } else {
                    handleDestroyUse(false);
                  }
                }}>
                <MenuItem value="EINFAMILIENHAUS">
                  <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.DETACHED_HOUSE" />
                </MenuItem>
                <MenuItem value="EIGENTUMSWOHNUNG">
                  <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.CONDOMINIUM" />
                </MenuItem>
                <MenuItem value="REIHENHAUS">
                  <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.TOWN_HOUSE" />
                </MenuItem>
                <MenuItem value="DOPPELHAUSHAELFTE">
                  <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.SEMI_DETACHED_HOUSE" />
                </MenuItem>
                <MenuItem value="ZWEIFAMILIENHAUS">
                  <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.TWO_FAMILY_HOUSE" />
                </MenuItem>
                {/* <MenuItem value="IMMOBILIE_OHNE_TYP">
                  <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.PROPERTY_WITHOUT_TYPE" />
                </MenuItem> */}
                <MenuItem value="MEHRFAMILIENHAUS">
                  <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.APARTMENT_BUILDING" />
                </MenuItem>

                <MenuItem value="BAUGRUNDSTUECK">
                  <Translations text="REAL_ESTATE.BASIC_INFO.PROPERTY_TYPE.BUILDING_GROUND" />
                </MenuItem>
              </CsSelectSM>
            </FormControl>
          </FieldWithTooltip>

          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.immobilie?.typ?.['@type'] &&
              formik.errors.immobilie?.typ?.['@type'].message}
          </Typography>
        </Grid>
        {/* plot size */}
        <Grid item xs={12} sm={4} md={5} lg={4}>
          <FieldWithTooltip
            isDifference={formik.values?.immobilie?.isDifferent ?? false}
            action={switchValueAction}
            name="immobilie.typ.plotSize"
            label={<Translations text="REAL_ESTATE.BASIC_INFO.PLOT_SIZE" />}
            serverData={
              formik.values?.immobilie?.server
                ? formik.values?.immobilie?.server?.typ?.plotSize
                : formik.values?.immobilie?.typ?.plotSize
            }
            thirdPartyData={formik.values?.immobilie?.thirdParty?.typ?.plotSize}>
            <Box position="relative">
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="immobilie.typ.plotSize"
                value={
                  formik.values?.immobilie?.server
                    ? formik.values?.immobilie?.server?.typ?.plotSize
                    : formik.values?.immobilie?.typ?.plotSize
                }
                onChange={(e) => {
                  formik.handleChange(e);
                  setApplicantData((prevState) => ({
                    ...prevState,
                    financeObject: {
                      ...prevState.financeObject,
                      immobilie: {
                        ...prevState.financeObject?.immobilie,
                        typ: {
                          ...prevState.financeObject?.immobilie?.typ,
                          plotSize: e.target.value
                        }
                      }
                    }
                  }));
                }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      m<sup>2</sup>
                    </InputAdornment>
                  )
                }}
              />
            </Box>
          </FieldWithTooltip>

          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.plotSize && formik.errors.plotSize}
          </Typography>
        </Grid>
        {/* property type */}
        {['BAUGRUNDSTUECK'].includes(formik.values?.immobilie?.typ?.['@type']) && (
          <Grid item xs={12} sm={6}>
            <FieldWithTooltip
              isDifference={formik.values?.immobilie?.isDifferent ?? false}
              action={switchValueAction}
              name="immobilie.typ.propertyType"
              label={<Translations text="REAL_ESTATE.BASIC_INFO.LAND_TYPE.PROPERTY_TYPE" />}
              serverData={
                formik.values?.immobilie?.server
                  ? formik.values?.immobilie?.server?.typ?.propertyType
                  : formik.values?.immobilie?.typ?.propertyType
              }
              thirdPartyData={formik.values?.immobilie?.thirdParty?.typ?.propertyType}>
              <FormControl>
                <RadioGroup
                  name="immobilie.typ.propertyType"
                  value={
                    formik.values?.immobilie?.server
                      ? formik.values?.immobilie?.server?.typ?.propertyType
                      : formik.values?.immobilie?.typ?.propertyType
                  }
                  onChange={formik.handleChange}>
                  <FormControlLabel
                    sx={{ fontSize: '14px' }}
                    value="UNBEBAUTES_WOHNGRUNDSTUECK"
                    control={<Radio sx={{ padding: '5px' }} />}
                    label={
                      <Translations text="REAL_ESTATE.BASIC_INFO.LAND_TYPE.UNBUILD_RESIDENCIAL_PLOT" />
                    }
                  />
                  <FormControlLabel
                    sx={{ fontSize: '14px' }}
                    value="UNBEBAUTES_MISCHGRUNDSTUECK"
                    control={<Radio sx={{ padding: '5px' }} />}
                    label={
                      <Translations text="REAL_ESTATE.BASIC_INFO.LAND_TYPE.UNBUILD_MIXED_PLOT" />
                    }
                  />
                  <FormControlLabel
                    sx={{ fontSize: '14px' }}
                    value="UNBEBAUTES_GEWERBEGRUNDSTUECK"
                    control={<Radio sx={{ padding: '5px' }} />}
                    label={
                      <Translations text="REAL_ESTATE.BASIC_INFO.LAND_TYPE.UNBUILD_COMMERCIAL_PLOT" />
                    }
                  />
                  <FormControlLabel
                    sx={{ fontSize: '14px' }}
                    value="LANDWIRTSCHAFTLICHES_GRUNDSTUECK"
                    control={<Radio sx={{ padding: '5px' }} />}
                    label={
                      <Translations text="REAL_ESTATE.BASIC_INFO.LAND_TYPE.AGRICULTURAL_PLOT" />
                    }
                  />
                  <FormControlLabel
                    sx={{ fontSize: '14px' }}
                    value="SONSTIGES_GRUNDSTUECK"
                    control={<Radio sx={{ padding: '5px' }} />}
                    label={<Translations text="REAL_ESTATE.BASIC_INFO.LAND_TYPE.OTHER_TYPE" />}
                  />
                </RadioGroup>
              </FormControl>
            </FieldWithTooltip>
          </Grid>
        )}
        {/* building object */}

        {(applicantData?.financeRequirement?.finPurpose?.['@type'] ===
          FinancePurposeEnum.ANSCHLUSSFINANZIERUNG ||
          applicantData?.financeRequirement?.finPurpose?.['@type'] ===
            FinancePurposeEnum.KAPITALBESCHAFFUNG ||
          applicantData?.financeRequirement?.finPurpose?.['@type'] === FinancePurposeEnum.KAUF ||
          applicantData?.financeRequirement?.finPurpose?.['@type'] ===
            FinancePurposeEnum.MODERNISIERUNG_UMBAU_ANBAU ||
          applicantData?.financeRequirement?.finPurpose?.['@type'] ===
            FinancePurposeEnum.ANSCHLUSSFINANZIERUNG) &&
          [
            'DOPPELHAUSHAELFTE',
            'EIGENTUMSWOHNUNG',
            'EINFAMILIENHAUS',
            'IMMOBILIE_OHNE_TYP',
            'MEHRFAMILIENHAUS',
            'REIHENHAUS',
            'ZWEIFAMILIENHAUS'
          ].includes(formik.values?.immobilie?.typ?.['@type']) && (
            <>
              <Grid item xs={12} sm={2}>
                <FieldWithTooltip
                  isDifference={formik.values?.immobilie?.isDifferent ?? false}
                  action={switchValueAction}
                  name="immobilie.typ.building.constructionYear"
                  label={<Translations text="REAL_ESTATE.BASIC_INFO.YEAR_OF_CONSTRUCTION" />}
                  serverData={
                    formik.values?.immobilie?.server
                      ? formik.values?.immobilie?.server?.typ?.building?.constructionYear
                      : formik.values?.immobilie?.typ?.building?.constructionYear
                  }
                  thirdPartyData={
                    formik.values?.immobilie?.thirdParty?.typ?.building?.constructionYear
                  }>
                  <CsTextFieldSM
                    fullWidth
                    type="number"
                    name="immobilie.typ.building.constructionYear"
                    value={
                      formik.values?.immobilie?.server
                        ? formik.values?.immobilie?.server?.typ?.building?.constructionYear
                        : formik.values?.immobilie?.typ?.building?.constructionYear
                    }
                    onChange={formik.handleChange}
                  />
                </FieldWithTooltip>
              </Grid>
            </>
          )}
        {/* building object ends*/}
        {/* house type */}
        {['MEHRFAMILIENHAUS', 'REIHENHAUS', 'ZWEIFAMILIENHAUS'].includes(
          formik.values?.immobilie?.typ?.['@type']
        ) && (
          <Grid item xs={12}>
            <FieldWithTooltip
              isDifference={formik.values?.immobilie?.isDifferent ?? false}
              action={switchValueAction}
              name="immobilie.typ.houseType"
              label={<Translations text="REAL_ESTATE.BASIC_INFO.HOUSE_TYPE" />}
              serverData={
                formik.values?.immobilie?.server
                  ? formik.values?.immobilie?.server?.typ?.houseType
                  : formik.values?.immobilie?.typ?.houseType
              }
              thirdPartyData={formik.values?.immobilie?.thirdParty?.typ?.houseType}>
              <RadioGroup
                row
                onChange={formik.handleChange}
                name="immobilie.typ.houseType"
                value={
                  formik.values?.immobilie?.server
                    ? formik.values?.immobilie?.server?.typ?.houseType
                    : formik.values?.immobilie?.typ?.houseType
                }>
                {formik.values?.immobilie?.typ?.['@type'] !== 'REIHENHAUS' && (
                  <FormControlLabel
                    sx={{ fontSize: '14px' }}
                    value="FREISTEHEND"
                    control={<Radio sx={{ padding: '5px' }} />}
                    label={<Translations text="REAL_ESTATE.BASIC_INFO.DETACHED_HOUSE" />}
                  />
                )}

                <FormControlLabel
                  sx={{ fontSize: '14px' }}
                  value="KOPFHAUS"
                  control={<Radio sx={{ padding: '5px' }} />}
                  label={<Translations text="REAL_ESTATE.BASIC_INFO.END_OF_TERRACE_HOUSE" />}
                />
                <FormControlLabel
                  sx={{ fontSize: '14px' }}
                  value="MITTELHAUS"
                  control={<Radio sx={{ padding: '5px' }} />}
                  label={<Translations text="REAL_ESTATE.BASIC_INFO.MID_TERRACE_HOUSE" />}
                />
              </RadioGroup>
            </FieldWithTooltip>
          </Grid>
        )}
        {/* Granny flat */}
        {['DOPPELHAUSHAELFTE', 'EINFAMILIENHAUS', 'REIHENHAUS'].includes(
          formik.values?.immobilie?.typ?.['@type']
        ) && (
          <Grid item xs={12}>
            <FieldWithTooltip
              isDifference={formik.values?.immobilie?.isDifferent ?? false}
              action={switchValueAction}
              name="immobilie.typ.grannyFlatPresent"
              label={<Translations text="REAL_ESTATE.BASIC_INFO.GRANNY_FLAT" />}
              serverData={
                formik.values?.immobilie?.server
                  ? formik.values?.immobilie?.server?.typ?.grannyFlatPresent
                  : formik.values?.immobilie?.typ?.grannyFlatPresent
              }
              thirdPartyData={formik.values?.immobilie?.thirdParty?.typ?.grannyFlatPresent}>
              <FormControl>
                <RadioGroup
                  row
                  onChange={formik.handleChange}
                  aria-labelledby="demo-row-radio-buttons-group-label"
                  name="immobilie.typ.grannyFlatPresent"
                  value={
                    formik.values?.immobilie?.server
                      ? formik.values?.immobilie?.server?.typ?.grannyFlatPresent
                      : formik.values?.immobilie?.typ?.grannyFlatPresent
                  }>
                  <CsFomControlLabel
                    sx={{ fontSize: '12px !important' }}
                    value={true}
                    control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                    label={<Translations text="COMMON.YES" />}
                  />
                  <CsFomControlLabel
                    sx={{ fontSize: '12px !important' }}
                    value={false}
                    control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                    label={<Translations text="COMMON.NO" />}
                  />
                </RadioGroup>
              </FormControl>
            </FieldWithTooltip>
          </Grid>
        )}
        {[
          'DOPPELHAUSHAELFTE',
          'EIGENTUMSWOHNUNG',
          'EINFAMILIENHAUS',
          'IMMOBILIE_OHNE_TYP',
          'MEHRFAMILIENHAUS',
          'REIHENHAUS',
          'ZWEIFAMILIENHAUS'
        ].includes(formik.values?.immobilie?.typ?.['@type']) && (
          <>
            <Grid item xs={12} sm={6}>
              <FieldWithTooltip
                isDifference={formik.values?.immobilie?.isDifferent ?? false}
                action={switchValueAction}
                name="immobilie.typ.building.numberOfFloors"
                label={<Translations text="REAL_ESTATE.BASIC_INFO.NO_OF_FLOORS" />}
                serverData={
                  formik.values?.immobilie?.server
                    ? formik.values?.immobilie?.server?.typ?.building?.numberOfFloors
                    : formik.values?.immobilie?.typ?.building?.numberOfFloors
                }
                thirdPartyData={
                  formik.values?.immobilie?.thirdParty?.typ?.building?.numberOfFloors
                }>
                <CsTextFieldSM
                  type="text"
                  className="w_100 c_input border_0"
                  name="immobilie.typ.building.numberOfFloors"
                  value={
                    formik.values?.immobilie?.server
                      ? formik.values?.immobilie?.server?.typ?.building?.numberOfFloors
                      : formik.values?.immobilie?.typ?.building?.numberOfFloors
                  }
                  onChange={formik.handleChange}
                  sx={{ maxWidth: { xs: '100%', sm: '30%' } }}
                />
              </FieldWithTooltip>
            </Grid>
            <Grid item xs={12} sm={3}>
              <FieldWithTooltip
                isDifference={formik.values?.immobilie?.isDifferent ?? false}
                action={switchValueAction}
                name="immobilie.typ.building.constructionMethod"
                label={<Translations text="REAL_ESTATE.BASIC_INFO.CONSTRUCTION_METHOD" />}
                serverData={
                  formik.values?.immobilie?.server
                    ? formik.values?.immobilie?.server?.typ?.building?.constructionMethod
                    : formik.values?.immobilie?.typ?.building?.constructionMethod
                }
                thirdPartyData={
                  formik.values?.immobilie?.thirdParty?.typ?.building?.constructionMethod
                }>
                <FormControl fullwidth>
                  <CsSelectSM
                    name="immobilie.typ.building.constructionMethod"
                    value={
                      formik.values?.immobilie?.server
                        ? formik.values?.immobilie?.server?.typ?.building?.constructionMethod
                        : formik.values?.immobilie?.typ?.building?.constructionMethod
                    }
                    onChange={formik.handleChange}>
                    <MenuItem value="MASSIV">
                      <Translations text="REAL_ESTATE.BASIC_INFO.SOLID" />
                    </MenuItem>
                    <MenuItem value="HOLZ">
                      <Translations text="REAL_ESTATE.BASIC_INFO.WOOD" />
                    </MenuItem>
                    <MenuItem value="GLAS_STAHL">
                      <Translations text="REAL_ESTATE.BASIC_INFO.GLASS_STEEL" />
                    </MenuItem>
                    <MenuItem value="FACHWERK_MIT_ZIEGELN">
                      <Translations text="REAL_ESTATE.BASIC_INFO.TIMBER_BRICKS" />
                    </MenuItem>
                    <MenuItem value="FACHWERK_MIT_STROH_LEHM">
                      <Translations text="REAL_ESTATE.BASIC_INFO.TIMBER_STRAW_CLAY" />
                    </MenuItem>
                  </CsSelectSM>
                </FormControl>
              </FieldWithTooltip>
            </Grid>
          </>
        )}

        {/* fabricated */}
        {['DOPPELHAUSHAELFTE', 'EINFAMILIENHAUS', 'ZWEIFAMILIENHAUS'].includes(
          formik.values?.immobilie?.typ?.['@type']
        ) && (
          <Grid item xs={12}>
            <FieldWithTooltip
              isDifference={formik.values?.immobilie?.isDifferent ?? false}
              action={switchValueAction}
              name="immobilie.typ.prefabHouse"
              label={<Translations text="REAL_ESTATE.BASIC_INFO.PREFABRICATED_HOUSE" />}
              serverData={
                formik.values?.immobilie?.server
                  ? formik.values?.immobilie?.server?.typ?.prefabHouse
                  : formik.values?.immobilie?.typ?.prefabHouse
              }
              thirdPartyData={formik.values?.immobilie?.thirdParty?.typ?.prefabHouse}>
              <FormControl>
                <RadioGroup
                  row
                  onChange={formik.handleChange}
                  aria-labelledby="demo-row-radio-buttons-group-label"
                  name="immobilie.typ.prefabHouse"
                  value={
                    formik.values?.immobilie?.server
                      ? formik.values?.immobilie?.server?.typ?.prefabHouse
                      : formik.values?.immobilie?.typ?.prefabHouse
                  }>
                  <CsFomControlLabel
                    sx={{ fontSize: '12px !important' }}
                    value="true"
                    control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                    label={<Translations text="COMMON.YES" />}
                  />
                  <CsFomControlLabel
                    sx={{ fontSize: '12px !important' }}
                    value="false"
                    control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                    label={<Translations text="COMMON.NO" />}
                  />
                </RadioGroup>
              </FormControl>
            </FieldWithTooltip>
          </Grid>
        )}
        {/* Useable areas */}
        {[
          'DOPPELHAUSHAELFTE',
          'EINFAMILIENHAUS',
          'MEHRFAMILIENHAUS',
          'REIHENHAUS',
          'ZWEIFAMILIENHAUS'
        ].includes(formik.values?.immobilie?.typ?.['@type']) && (
          <>
            <Grid item xs={12}></Grid>
            <Grid item xs={12} sm={6}>
              <FieldWithTooltip
                isDifference={formik.values?.immobilie?.isDifferent ?? false}
                action={switchValueAction}
                name="immobilie.typ.usableSpace.topFloor"
                label={<Translations text="REAL_ESTATE.BASIC_INFO.ATTIC" />}
                serverData={
                  formik.values?.immobilie?.server
                    ? formik.values?.immobilie?.server?.typ?.usableSpace?.topFloor
                    : formik.values?.immobilie?.typ?.usableSpace?.topFloor
                }
                thirdPartyData={formik.values?.immobilie?.thirdParty?.typ?.usableSpace?.topFloor}>
                <FormControl fullWidth>
                  <RadioGroup
                    aria-labelledby="demo-controlled-radio-buttons-group"
                    name="immobilie.typ.usableSpace.topFloor"
                    value={
                      formik.values?.immobilie?.server
                        ? formik.values?.immobilie?.server?.typ?.usableSpace?.topFloor
                        : formik.values?.immobilie?.typ?.usableSpace?.topFloor
                    }
                    onChange={formik.handleChange}>
                    <CsFomControlLabel
                      sx={{ fontSize: '12px !important' }}
                      value="VOLL_AUSGEBAUT"
                      control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                      label={<Translations text="REAL_ESTATE.BASIC_INFO.FULLY_DEVELOPED" />}
                    />
                    <CsFomControlLabel
                      sx={{ fontSize: '12px !important' }}
                      value="TEILWEISE_AUSGEBAUT"
                      control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                      label={<Translations text="REAL_ESTATE.BASIC_INFO.PARTIALLY_DEVELOPED" />}
                    />
                    <CsFomControlLabel
                      sx={{ fontSize: '12px !important' }}
                      value="NICHT_AUSGEBAUT"
                      control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                      label={<Translations text="REAL_ESTATE.BASIC_INFO.NOT_DEVELOPED" />}
                    />
                    <CsFomControlLabel
                      sx={{ fontSize: '12px !important' }}
                      value="FLACHDACH"
                      control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                      label={<Translations text="REAL_ESTATE.BASIC_INFO.FLAT_ROOF" />}
                    />
                  </RadioGroup>
                </FormControl>
              </FieldWithTooltip>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FieldWithTooltip
                isDifference={formik.values?.immobilie?.isDifferent ?? false}
                action={switchValueAction}
                name="immobilie.typ.usableSpace.basement"
                label={<Translations text="REAL_ESTATE.BASIC_INFO.BASEMENT" />}
                serverData={
                  formik.values?.immobilie?.server
                    ? formik.values?.immobilie?.server?.typ?.usableSpace?.basement
                    : formik.values?.immobilie?.typ?.usableSpace?.basement
                }
                thirdPartyData={formik.values?.immobilie?.thirdParty?.typ?.usableSpace?.basement}>
                <FormControl fullWidth>
                  <RadioGroup
                    aria-labelledby="demo-controlled-radio-buttons-group"
                    name="immobilie.typ.usableSpace.basement"
                    value={
                      formik.values?.immobilie?.server
                        ? formik.values?.immobilie?.server?.typ?.usableSpace?.basement
                        : formik.values?.immobilie?.typ?.usableSpace?.basement
                    }
                    onChange={formik.handleChange}>
                    <CsFomControlLabel
                      sx={{ fontSize: '12px !important' }}
                      value="UNTERKELLERT"
                      control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                      label={<Translations text="REAL_ESTATE.BASIC_INFO.BASEMENT" />}
                    />
                    <CsFomControlLabel
                      sx={{ fontSize: '12px !important' }}
                      value="TEILWEISE_UNTERKELLERT"
                      control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                      label={<Translations text="REAL_ESTATE.BASIC_INFO.PARTIALLY_BASEMENT" />}
                    />
                    <CsFomControlLabel
                      sx={{ fontSize: '12px !important' }}
                      value="NICHT_UNTERKELLERT"
                      control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                      label={<Translations text="REAL_ESTATE.BASIC_INFO.NO_BASEMENT" />}
                    />
                  </RadioGroup>
                </FormControl>
              </FieldWithTooltip>
            </Grid>
          </>
        )}
        {/* co-owner share */}
        {['EIGENTUMSWOHNUNG'].includes(formik.values?.immobilie?.typ?.['@type']) && (
          <>
            <Grid item xs={12}>
              <Divider sx={{ borderColor: '#222', borderWidth: '1px' }} />
            </Grid>
            <Grid item xs={12} sx={{ display: 'flex', flexDirection: 'row', gap: 2 }}>
              <Typography as="p" variant="label1">
                <Translations text="REAL_ESTATE.BASIC_INFO.CO_OWNERSHIP" />
              </Typography>
              <Tooltip
                title={
                  'Entnehme diese Angaben bitte der Teilungserklärung, dem Kaufvertrag oder dem Grundbuchauszug.'
                }
                arrow>
                <Icon icon="mingcute:information-line" width="1rem" height="1rem" />
              </Tooltip>
            </Grid>
            <Grid item xs={12} sm={4}>
              <FieldWithTooltip
                isDifference={formik.values?.immobilie?.isDifferent ?? false}
                action={switchValueAction}
                name="immobilie.typ.coOwnershipShare.portion"
                label={<Translations text="REAL_ESTATE.BASIC_INFO.PROPORTION" />}
                serverData={
                  formik.values?.immobilie?.server
                    ? formik.values?.immobilie?.server?.typ?.coOwnershipShare?.portion
                    : formik.values?.immobilie?.typ?.coOwnershipShare?.portion
                }
                thirdPartyData={
                  formik.values?.immobilie?.thirdParty?.typ?.coOwnershipShare?.portion
                }>
                <CsTextFieldSM
                  fullWidth
                  type="number"
                  className="w_100 c_input border_0"
                  name="immobilie.typ.coOwnershipShare.portion"
                  value={
                    formik.values?.immobilie?.server
                      ? formik.values?.immobilie?.server?.typ?.coOwnershipShare?.portion
                      : formik.values?.immobilie?.typ?.coOwnershipShare?.portion
                  }
                  onChange={formik.handleChange}
                />
              </FieldWithTooltip>
            </Grid>
            <Grid item xs={12} sm={1}>
              <Typography as="p" variant="label1">
                &nbsp;
              </Typography>
              <Typography
                as="p"
                variant="label1"
                textAlign="center"
                alignSelf="center"
                sx={{ marginTop: '10px', fontSize: '22px' }}>
                /
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <FieldWithTooltip
                isDifference={formik.values?.immobilie?.isDifferent ?? false}
                action={switchValueAction}
                name="immobilie.typ.coOwnershipShare.total"
                label={<Translations text="REAL_ESTATE.BASIC_INFO.TOTALLY" />}
                serverData={
                  formik.values?.immobilie?.server
                    ? formik.values?.immobilie?.server?.typ?.coOwnershipShare?.total
                    : formik.values?.immobilie?.typ?.coOwnershipShare?.total
                }
                thirdPartyData={formik.values?.immobilie?.thirdParty?.typ?.coOwnershipShare?.total}>
                <CsTextFieldSM
                  fullWidth
                  type="number"
                  className="w_100 c_input border_0"
                  name="immobilie.typ.coOwnershipShare.total"
                  value={
                    formik.values?.immobilie?.server
                      ? formik.values?.immobilie?.server?.typ?.coOwnershipShare?.total
                      : formik.values?.immobilie?.typ?.coOwnershipShare?.total
                  }
                  onChange={formik.handleChange}
                />
              </FieldWithTooltip>
            </Grid>
            <Grid item xs={12}>
              <Divider sx={{ borderColor: '#222', borderWidth: '1px' }} />
            </Grid>
          </>
        )}
        {['EIGENTUMSWOHNUNG', 'MEHRFAMILIENHAUS'].includes(
          formik.values?.immobilie?.typ?.['@type']
        ) && (
          <>
            <Grid item xs={12} sm={6}>
              <FieldWithTooltip
                isDifference={formik.values?.immobilie?.isDifferent ?? false}
                action={switchValueAction}
                name="immobilie.typ.noOfResiUnitsInProperty"
                label={<Translations text="REAL_ESTATE.BASIC_INFO.NO_OF_RESIDENTIAL_UNITS" />}
                serverData={
                  formik.values?.immobilie?.server
                    ? formik.values?.immobilie?.server?.typ?.noOfResiUnitsInProperty
                    : formik.values?.immobilie?.typ?.noOfResiUnitsInProperty
                }
                thirdPartyData={formik.values?.immobilie?.thirdParty?.typ?.noOfResiUnitsInProperty}>
                <CsTextFieldSM
                  fullWidth
                  type="number"
                  className="w_100 c_input border_0"
                  name="immobilie.typ.noOfResiUnitsInProperty"
                  value={
                    formik.values?.immobilie?.server
                      ? formik.values?.immobilie?.server?.typ?.noOfResiUnitsInProperty
                      : formik.values?.immobilie?.typ?.noOfResiUnitsInProperty
                  }
                  onChange={formik.handleChange}
                />
              </FieldWithTooltip>
            </Grid>
          </>
        )}
        {['EIGENTUMSWOHNUNG', 'MEHRFAMILIENHAUS'].includes(
          formik.values?.immobilie?.typ?.['@type']
        ) && (
          <Grid item xs={12} sm={6}>
            <FieldWithTooltip
              isDifference={formik.values?.immobilie?.isDifferent ?? false}
              action={switchValueAction}
              name="immobilie.typ.noOfResiUnitsInProperty"
              label={<Translations text="REAL_ESTATE.BASIC_INFO.NO_OF_COMMERCIAL_UNITS" />}
              serverData={
                formik.values?.immobilie?.server
                  ? formik.values?.immobilie?.server?.typ?.noOfCommUnitsInProperty
                  : formik.values?.immobilie?.typ?.noOfCommUnitsInProperty
              }
              thirdPartyData={formik.values?.immobilie?.thirdParty?.typ?.noOfCommUnitsInProperty}>
              <CsTextFieldSM
                fullWidth
                type="number"
                className="w_100 c_input border_0"
                name="immobilie.typ.noOfCommUnitsInProperty"
                value={
                  formik.values?.immobilie?.server
                    ? formik.values?.immobilie?.server?.typ?.noOfCommUnitsInProperty
                    : formik.values?.immobilie?.typ?.noOfCommUnitsInProperty
                }
                onChange={formik.handleChange}
              />
            </FieldWithTooltip>
          </Grid>
        )}
        {['EIGENTUMSWOHNUNG'].includes(formik.values?.immobilie?.typ?.['@type']) && (
          <Grid item xs={12} sm={6}>
            <FieldWithTooltip
              isDifference={formik.values?.immobilie?.isDifferent ?? false}
              action={switchValueAction}
              name="immobilie.typ.designationResiUnit"
              label={<Translations text="REAL_ESTATE.BASIC_INFO.DESIGNATION_HOUSING_UNIT" />}
              serverData={
                formik.values?.immobilie?.server
                  ? formik.values?.immobilie?.server?.typ?.designationResiUnit
                  : formik.values?.immobilie?.typ?.designationResiUnit
              }
              thirdPartyData={formik.values?.thirdParty?.mmobilie?.typ?.designationResiUnit}>
              <CsTextFieldSM
                fullWidth
                type="text"
                className="w_100 c_input border_0"
                name="immobilie.typ.designationResiUnit"
                value={
                  formik.values?.immobilie?.server
                    ? formik.values?.immobilie?.server?.typ?.designationResiUnit
                    : formik.values?.immobilie?.typ?.designationResiUnit
                }
                onChange={formik.handleChange}
              />
            </FieldWithTooltip>
          </Grid>
        )}

        {!['BAUGRUNDSTUECK'].includes(formik.values?.immobilie?.typ?.['@type']) && (
          <Grid item xs={12} sm={6}>
            <div style={{ marginTop: '.3rem' }}>
              <FieldWithTooltip
                isDifference={formik.values?.immobilie?.isDifferent ?? false}
                action={switchValueAction}
                name="immobilie?.typ?.building?.monumnetProtection"
                label={<Translations text="REAL_ESTATE.BASIC_INFO.MONUMENT_PROTECTED" />}
                serverData={
                  formik.values?.immobilie?.server
                    ? formik.values?.immobilie?.server?.typ?.building?.monumnetProtection
                    : formik.values?.immobilie?.typ?.building?.monumnetProtection
                }
                thirdPartyData={
                  formik.values?.immobilie?.thirdParty?.typ?.building?.monumnetProtection
                }>
                <FormControl fullWidth>
                  <RadioGroup
                    row
                    aria-labelledby="demo-controlled-radio-buttons-group"
                    name="immobilie.typ.building.monumnetProtection"
                    value={
                      formik.values?.immobilie?.server
                        ? formik.values?.immobilie?.server?.typ?.building?.monumnetProtection
                        : formik.values?.immobilie?.typ?.building?.monumnetProtection
                    }
                    onChange={formik.handleChange}>
                    <CsFomControlLabel
                      sx={{ fontSize: '12px !important' }}
                      value={true}
                      control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                      label={<Translations text="COMMON.YES" />}
                    />
                    <CsFomControlLabel
                      sx={{ fontSize: '12px !important' }}
                      value={false}
                      control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                      label={<Translations text="COMMON.NO" />}
                    />
                  </RadioGroup>
                </FormControl>
              </FieldWithTooltip>
            </div>
          </Grid>
        )}
        {['MODERNISIERUNG_UMBAU_ANBAU', 'ANSCHLUSSFINANZIERUNG', 'KAPITALBESCHAFFUNG'].includes(
          applicantData?.financeRequirement?.finPurpose?.['@type']
        ) && (
          <>
            <Grid item xs={12}>
              <Divider sx={{ borderColor: '#222', borderWidth: '1px' }} />
            </Grid>
            <Grid item xs={4}>
              <Typography as="label" variant="label4" mb={1}>
                Marktwert
              </Typography>

              <CsTextFieldSM
                fullWidth
                type="number"
                className="w_100 c_input border_0"
                name="marketValueFinancingObject"
                value={applicantData?.financeRequirement?.finPurpose?.marketValueFinancingObject}
                onChange={marketValurHandler}
              />
            </Grid>
          </>
        )}
      </Grid>
    </form>
  );
}

export default Basisangaben;
