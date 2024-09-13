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

import React from 'react';
import { useFormik } from 'formik';
import { useAuth } from '@/hooks/useAuth';
import { zipCity } from '@/data/zipCity';
import Translations from '@/layouts/components/Translations';
import { FinancePurposeEnum } from '@/utils/LoanAppEnums ';
import { Icon } from '@iconify/react';

function Basisangaben({
  type,
  editIndex,
  handleDestroyUse,
  collectData,
  submitForms,
  setSubmitForms
}) {
  const { applicantData, setApplicantData, setFormDirty } = useAuth();
  const [findCity, setFindCity] = React.useState(false);
  const [cities, setCities] = React.useState([]);
  const formik = useFormik({
    initialValues:
      type === 'existingProperty'
        ? applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
            ?.existingImmobilien?.[editIndex]
          ? applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien?.[editIndex]
          : {}
        : applicantData.financeObject
          ? applicantData.financeObject
          : {},

    onSubmit: (values) => {
      if (submitForms) {
        if (type) {
          collectData('building', values);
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
    if (formik.values?.immobilie?.address?.plz) {
      setCities(zipCity.filter((item) => item.PLZ === formik.values?.immobilie?.address?.plz));
    }
  }, [findCity]);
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
          <Typography as="label" variant="label4" mb={1}>
            <Translations text="COMMON.ADDRESS.STREET" />
          </Typography>
          <CsTextFieldSM
            fullWidth
            type="text"
            name="immobilie.address.street"
            value={formik.values?.immobilie?.address?.street}
            onChange={formik.handleChange}
          />
          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.street && formik.errors.street}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={1}>
          <Typography as="label" variant="label4" mb={1}>
            <Translations text="COMMON.ADDRESS.HOUSE_NO" />
          </Typography>
          <CsTextFieldSM
            fullWidth
            type="text"
            name="immobilie.address.houseNo"
            value={formik.values?.immobilie?.address?.houseNo}
            onChange={formik.handleChange}
          />
          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.no && formik.errors.no}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={2}>
          <Typography as="label" variant="label4" mb={1}>
            <Translations text="COMMON.ADDRESS.ZIP" />
          </Typography>
          <CsTextFieldSM
            fullWidth
            type="text"
            name="immobilie.address.plz"
            value={formik.values?.immobilie?.address?.plz}
            onChange={(e) => (e.target.value.length <= 5 ? formik.handleChange(e) : () => {})}
            onBlur={() => setFindCity((prev) => !prev)}
          />
          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.zipcode && formik.errors.zipcode}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Typography as="label" variant="label4" mb={1}>
            <Translations text="COMMON.ADDRESS.CITY" />
          </Typography>

          <CsAutoCompleteSM
            freeSolo
            name="immobilie.address.ort"
            onChange={(event, newValue) => {
              let city = newValue.Ortstteil
                ? newValue.Ort + '(' + newValue.Ortstteil + ')'
                : newValue.Ort;
              formik.setFieldValue('immobilie.address.ort', city || '');
            }}
            inputValue={formik.values?.immobilie?.address?.ort}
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
          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.city && formik.errors.city}
          </Typography>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Typography as="label" variant="label4" mb={1}>
            <Translations text="REAL_ESTATE.BASIC_INFO.TYPE_OF_PROPERTY" />
          </Typography>
          <FormControl fullWidth>
            <CsSelectSM
              name="immobilie.typ['@type']"
              value={formik.values?.immobilie?.typ?.['@type']}
              onChange={(e) => {
                formik.setFieldValue(`immobilie.typ['@type']`, e.target.value);
                if (e.target.value === 'BAUGRUNDSTUECK') {
                  handleDestroyUse(true);
                } else {
                  handleDestroyUse(false);
                }
              }}>
              <MenuItem value="">--select--</MenuItem>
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
          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.immobilie?.typ?.['@type'] &&
              formik.errors.immobilie?.typ?.['@type'].message}
          </Typography>
        </Grid>
        {/* plot size */}
        <Grid item xs={12} sm={3}>
          <Typography as="label" variant="label4" mb={1}>
            <Translations text="REAL_ESTATE.BASIC_INFO.PLOT_SIZE" />
          </Typography>
          <Box position="relative">
            <CsTextFieldSM
              fullWidth
              type="text"
              className="w_100 c_input border_0"
              name="immobilie.typ.plotSize"
              value={formik.values?.immobilie?.typ?.plotSize}
              onChange={formik.handleChange}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    m<sup>2</sup>
                  </InputAdornment>
                )
              }}
            />
          </Box>
          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.plotSize && formik.errors.plotSize}
          </Typography>
        </Grid>
        {/* property type */}
        {['BAUGRUNDSTUECK'].includes(formik.values?.immobilie?.typ?.['@type']) && (
          <Grid item xs={12} sm={6}>
            <Typography as="label" variant="label4" mb={1}>
              <Translations text="REAL_ESTATE.BASIC_INFO.LAND_TYPE.PROPERTY_TYPE" />
            </Typography>
            <FormControl>
              <RadioGroup
                name="immobilie.typ.propertyType"
                value={formik.values?.immobilie?.typ?.propertyType}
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
                  label={<Translations text="REAL_ESTATE.BASIC_INFO.LAND_TYPE.AGRICULTURAL_PLOT" />}
                />
                <FormControlLabel
                  sx={{ fontSize: '14px' }}
                  value="SONSTIGES_GRUNDSTUECK"
                  control={<Radio sx={{ padding: '5px' }} />}
                  label={<Translations text="REAL_ESTATE.BASIC_INFO.LAND_TYPE.OTHER_TYPE" />}
                />
              </RadioGroup>
            </FormControl>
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
              <Grid item xs={12} sm={3}>
                <Typography as="label" variant="label4" mb={1}>
                  <Translations text="REAL_ESTATE.BASIC_INFO.YEAR_OF_CONSTRUCTION" />
                </Typography>
                <CsTextFieldSM
                  fullWidth
                  type="number"
                  name="immobilie.typ.building.constructionYear"
                  value={formik.values?.immobilie?.typ?.building?.constructionYear}
                  onChange={formik.handleChange}
                />
              </Grid>
            </>
          )}
        {/* building object ends*/}
        {/* house type */}
        {['MEHRFAMILIENHAUS', 'REIHENHAUS', 'ZWEIFAMILIENHAUS'].includes(
          formik.values?.immobilie?.typ?.['@type']
        ) && (
          <Grid item xs={12}>
            <Typography as="label" variant="label4" mb={1}>
              <Translations text="REAL_ESTATE.BASIC_INFO.HOUSE_TYPE" />
            </Typography>

            <RadioGroup
              row
              onChange={formik.handleChange}
              name="immobilie.typ.houseType"
              value={formik.values?.immobilie?.typ?.houseType}>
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
          </Grid>
        )}
        {/* Granny flat */}
        {['DOPPELHAUSHAELFTE', 'EINFAMILIENHAUS', 'REIHENHAUS'].includes(
          formik.values?.immobilie?.typ?.['@type']
        ) && (
          <Grid item xs={12}>
            <Typography as="label" variant="label4" mb={1}>
              <Translations text="REAL_ESTATE.BASIC_INFO.GRANNY_FLAT" />
            </Typography>
            <FormControl>
              <RadioGroup
                row
                onChange={formik.handleChange}
                aria-labelledby="demo-row-radio-buttons-group-label"
                name="immobilie.typ.grannyFlatPresent"
                value={formik.values?.immobilie?.typ?.grannyFlatPresent}>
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
            <Grid item xs={12} sm={4}>
              <Typography as="label" variant="label4" mb={1}>
                <Translations text="REAL_ESTATE.BASIC_INFO.NO_OF_FLOORS" />
              </Typography>

              <CsTextFieldSM
                type="text"
                className="w_100 c_input border_0"
                name="immobilie.typ.building.numberOfFloors"
                value={formik.values?.immobilie?.typ?.building?.numberOfFloors}
                onChange={formik.handleChange}
                sx={{ maxWidth: { xs: '100%', sm: '30%' } }}
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <Typography as="label" variant="label4" mb={1}>
                <Translations text="REAL_ESTATE.BASIC_INFO.CONSTRUCTION_METHOD" />
              </Typography>
              <FormControl fullwidth>
                <CsSelectSM
                  name="immobilie.typ.building.constructionMethod"
                  value={formik.values?.immobilie?.typ?.building?.constructionMethod}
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
            </Grid>
          </>
        )}

        {/* fabricated */}
        {['DOPPELHAUSHAELFTE', 'EINFAMILIENHAUS', 'ZWEIFAMILIENHAUS'].includes(
          formik.values?.immobilie?.typ?.['@type']
        ) && (
          <Grid item xs={12}>
            <Typography as="label" variant="label4" mb={1}>
              <Translations text="REAL_ESTATE.BASIC_INFO.PREFABRICATED_HOUSE" />
            </Typography>
            <FormControl>
              <RadioGroup
                row
                onChange={formik.handleChange}
                aria-labelledby="demo-row-radio-buttons-group-label"
                name="immobilie.typ.prefabHouse"
                value={formik.values?.immobilie?.typ?.prefabHouse}>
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
              <Typography as="label" variant="label4" mb={1}>
                <Translations text="REAL_ESTATE.BASIC_INFO.ATTIC" />
              </Typography>
              <FormControl fullWidth>
                <RadioGroup
                  aria-labelledby="demo-controlled-radio-buttons-group"
                  name="immobilie.typ.usableSpace.topFloor"
                  value={formik.values?.immobilie?.typ?.usableSpace?.topFloor}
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
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="label4" mb={1}>
                <Translations text="REAL_ESTATE.BASIC_INFO.BASEMENT" />
              </Typography>
              <FormControl fullWidth>
                <RadioGroup
                  aria-labelledby="demo-controlled-radio-buttons-group"
                  name="immobilie.typ.usableSpace.basement"
                  value={formik.values?.immobilie?.typ?.usableSpace?.basement}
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
            </Grid>
          </>
        )}
        {/* co-owner share */}
        {['EIGENTUMSWOHNUNG'].includes(formik.values?.immobilie?.typ?.['@type']) && (
          <>
            <Grid item xs={12}>
              <Divider sx={{ borderColor: '#222', borderWidth: '1px' }} />
            </Grid>
            <Grid item xs={12} sx={{display:"flex",flexDirection:"row",gap:2}}>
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
              <Typography as="label" variant="label4" mb={1}>
                <Translations text="REAL_ESTATE.BASIC_INFO.PROPORTION" />
              </Typography>

              <CsTextFieldSM
                fullWidth
                type="number"
                className="w_100 c_input border_0"
                name="immobilie.typ.coOwnershipShare.portion"
                value={formik.values?.immobilie?.typ?.coOwnershipShare?.portion}
                onChange={formik.handleChange}
              />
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
              <Typography as="label" variant="label4" mb={1}>
                <Translations text="REAL_ESTATE.BASIC_INFO.TOTALLY" />
              </Typography>

              <CsTextFieldSM
                fullWidth
                type="number"
                className="w_100 c_input border_0"
                name="immobilie.typ.coOwnershipShare.total"
                value={formik.values?.immobilie?.typ?.coOwnershipShare?.total}
                onChange={formik.handleChange}
              />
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
              <Typography as="label" variant="label4" mb={1}>
                <Translations text="REAL_ESTATE.BASIC_INFO.NO_OF_RESIDENTIAL_UNITS" />
              </Typography>

              <CsTextFieldSM
                fullWidth
                type="number"
                className="w_100 c_input border_0"
                name="immobilie.typ.noOfResiUnitsInProperty"
                value={formik.values?.immobilie?.typ?.noOfResiUnitsInProperty}
                onChange={formik.handleChange}
              />
            </Grid>
          </>
        )}
        {['EIGENTUMSWOHNUNG', 'MEHRFAMILIENHAUS'].includes(
          formik.values?.immobilie?.typ?.['@type']
        ) && (
          <Grid item xs={12} sm={6}>
            <Typography as="label" variant="label4" mb={1}>
              <Translations text="REAL_ESTATE.BASIC_INFO.NO_OF_COMMERCIAL_UNITS" />
            </Typography>

            <CsTextFieldSM
              fullWidth
              type="number"
              className="w_100 c_input border_0"
              name="immobilie.typ.noOfCommUnitsInProperty"
              value={formik.values?.immobilie?.typ?.noOfCommUnitsInProperty}
              onChange={formik.handleChange}
            />
          </Grid>
        )}
        {['EIGENTUMSWOHNUNG'].includes(formik.values?.immobilie?.typ?.['@type']) && (
          <Grid item xs={12} sm={6}>
            <Typography as="label" variant="label4" mb={1}>
              <Translations text="REAL_ESTATE.BASIC_INFO.DESIGNATION_HOUSING_UNIT" />
            </Typography>
            <CsTextFieldSM
              fullWidth
              type="text"
              className="w_100 c_input border_0"
              name="immobilie.typ.designationResiUnit"
              value={formik.values?.immobilie?.typ?.designationResiUnit}
              onChange={formik.handleChange}
            />
          </Grid>
        )}
      </Grid>
    </form>
  );
}

export default Basisangaben;
