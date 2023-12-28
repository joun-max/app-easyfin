import { CsSelectSM, CsTextFieldSM, CsFomControlLabel } from '@/@core/components/styledComponents';
import {
  Grid,
  Typography,
  Box,
  Divider,
  FormControl,
  MenuItem,
  RadioGroup,
  Radio
} from '@mui/material';
import React, { useState } from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';

function Basisangaben({ type, editIndex }) {
  const { applicantData, setApplicantData } = useAuth();
  const formik = useFormik({
    initialValues:
      type === 'existingProperty'
        ? applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
            ?.existingImmobilien[editIndex]
        : {},
    validationSchema: {},
    onSubmit: (values) => {
      console.log(values);
    }
  });

  return (
    <>{console.log(formik.values)}
      <Grid item xs={12} sm={4}>
        <Typography as="label" variant="label1" mb={1}>
          Street
        </Typography>
        <CsTextFieldSM
          fullWidth
          type="text"
          className="w_100 border_0 c_input"
          name="immobilie.address.street"
          value={formik.values.immobilie?.address?.street}
          onChange={formik.handleChange}
        />
        <Typography as="p" fontSize="13px" color="error.main">
          {formik.touched.street && formik.errors.street}
        </Typography>
      </Grid>
      <Grid item xs={12} sm={2}>
        <Typography as="label" variant="label1" mb={1}>
          house No
        </Typography>
        <CsTextFieldSM
          fullWidth
          type="text"
          className="w_100 border_0 c_input"
          name="immobilie.address.houseNo"
          value={formik.values.immobilie?.address?.houseNo}
          onChange={formik.handleChange}
        />
        <Typography as="p" fontSize="13px" color="error.main">
          {formik.touched.no && formik.errors.no}
        </Typography>
      </Grid>
      <Grid item xs={12} sm={2}>
        <Typography as="label" variant="label1" mb={1}>
          zipcode
        </Typography>
        <CsTextFieldSM
          fullWidth
          type="text"
          className="w_100 border_0 c_input"
          name="immobilie.address.plz"
          value={formik.values.immobilie?.address?.plz}
          onChange={formik.handleChange}
        />
        <Typography as="p" fontSize="13px" color="error.main">
          {formik.touched.zipcode && formik.errors.zipcode}
        </Typography>
      </Grid>
      <Grid item xs={12} sm={4}>
        <Typography as="label" variant="label1" mb={1}>
          City
        </Typography>
        <CsTextFieldSM
          fullWidth
          type="text"
          className="w_100 border_0 c_input"
          name="immobilie.address.ort"
          value={formik.values.immobilie?.address?.ort}
          onChange={formik.handleChange}
        />
        <Typography as="p" fontSize="13px" color="error.main">
          {formik.touched.city && formik.errors.city}
        </Typography>
      </Grid>
      <Grid item xs={12} sm={6}>
        <FormControl fullwidth>
          <Typography as="label" variant="label1" mb={1}>
            Type of property
          </Typography>
          <CsSelectSM
            name="propertyType"
            onChange={formik.handleChange}
            className="w_100 border_0 c_input">
            <MenuItem value="">--select--</MenuItem>
            <MenuItem value="Building ground">Building ground</MenuItem>
            <MenuItem value="Semi-detached house">Semi-detached house</MenuItem>
            <MenuItem value="condominium">condominium</MenuItem>
            <MenuItem value="detached house">detached house</MenuItem>
            <MenuItem value="PropertyWithoutType">Property Without Type</MenuItem>
            <MenuItem value="Apartment building">Apartment building</MenuItem>
            <MenuItem value="townhouse">Town house</MenuItem>
            <MenuItem value="Two-family house">Two-family house</MenuItem>
          </CsSelectSM>
        </FormControl>
        <Typography as="p" fontSize="13px" color="error.main">
          {formik.touched.art && formik.errors.art}
        </Typography>
      </Grid>
      {/* plot size */}
      <Grid item xs={12} sm={4}>
        <Typography as="label" variant="label1" mb={1}>
          plot size
        </Typography>
        <Box position="relative">
          <CsTextFieldSM
            fullWidth
            type="text"
            className="w_100 c_input border_0"
            name="plotSize"
            value={formik.values.plotSize}
            onChange={formik.handleChange}
          />
          <span className="input-props">
            m<sup>2</sup>
          </span>
        </Box>
        <Typography as="p" fontSize="13px" color="error.main">
          {formik.touched.plotSize && formik.errors.plotSize}
        </Typography>
      </Grid>

      {/* property type */}
      {['Building ground'].includes(formik.values.propertyType) && (
        <Grid item xs={12} sm={6}>
          <Typography as="label" variant="label1" mb={1}>
            Property Type
          </Typography>
          <label className="label_block">
            <input
              value="UNBUILT_RESIDENTIAL PLOT"
              type="radio"
              name="basement"
              onChange={formik.handleChange}
              id="UNBUILT_RESIDENTIAL"
            />
            <label
              className="f15w400"
              style={{ textTransform: 'capitalize', marginLeft: '8px' }}
              htmlFor="UNBUILT_RESIDENTIAL">
              UNBUILT_RESIDENTIAL PLOT
            </label>
          </label>
          <label className="label_block">
            <input
              value="UNBUILT_MIXED PLOT"
              type="radio"
              name="basement"
              onChange={formik.handleChange}
              id="UNBUILT_MIXED"
            />
            <label
              className="f15w400"
              style={{ textTransform: 'capitalize', marginLeft: '8px' }}
              htmlFor="UNBUILT_MIXED">
              UNBUILT_MIXED PLOT
            </label>
          </label>
          <label className="label_block">
            <input
              value="UNBUILT COMMERCIAL PLOT"
              type="radio"
              name="basement"
              onChange={formik.handleChange}
              id="UNBUILT_COMMERCIAL"
            />
            <label
              className="f15w400"
              style={{ textTransform: 'capitalize', marginLeft: '8px' }}
              htmlFor="UNBUILT_COMMERCIAL">
              UNBUILT COMMERCIAL PLOT
            </label>
          </label>
          <label className="label_block">
            <input
              value="AGRICULTURAL_PLOT"
              type="radio"
              name="basement"
              onChange={formik.handleChange}
              id="AGRICULTURAL_PLOT"
            />
            <label
              className="f15w400"
              style={{ textTransform: 'capitalize', marginLeft: '8px' }}
              htmlFor="AGRICULTURAL_PLOT">
              AGRICULTURAL_PLOT
            </label>
          </label>
          <label className="label_block">
            <input
              value="OTHER_PLOT"
              type="radio"
              name="basement"
              onChange={formik.handleChange}
              id="OTHER_PLOT"
            />
            <label
              className="f15w400"
              style={{ textTransform: 'capitalize', marginLeft: '8px' }}
              htmlFor="OTHER_PLOT">
              OTHER_PLOT
            </label>
          </label>
        </Grid>
      )}

      {/* building object */}
      {[
        'Semi-detached house',
        'condominium',
        'detached house',
        'PropertyWithoutType',
        'Apartment building',
        'townhouse',
        'Two-family house'
      ].includes(formik.values.propertyType) && (
        <>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label1" mb={1}>
              year of construction
            </Typography>
            <CsTextFieldSM
              fullWidth
              type="text"
              className="w_100 border_0 c_input"
              name="yearOfConstruction"
              value={formik.values.yearOfConstruction}
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label1" mb={1}>
              Number of full floors
            </Typography>

            <CsTextFieldSM
              fullWidth
              type="text"
              className="w_100 c_input border_0"
              name="noFullFloor"
              value={formik.values.noFullFloor}
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label1" mb={1}>
              Custruction method
            </Typography>
            <span>
              <input
                type="radio"
                value="FREESTANDING"
                name="custructionMethod"
                id="employerYes"
                onChange={formik.handleChange}
              />
              <label className="f15w400" style={{ marginLeft: '5px' }} htmlFor="employerYes">
                Solid
              </label>
            </span>
            <span style={{ marginLeft: '15px' }}>
              <input
                type="radio"
                value="other"
                name="custructionMethod"
                id="employerNo"
                onChange={formik.handleChange}
              />
              <label className="f15w400" style={{ marginLeft: '5px' }} htmlFor="employerNo">
                Other
              </label>
            </span>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label1" mb={1}>
              &nbsp;
            </Typography>
            {formik.values.custructionMethod === 'other' && (
              <FormControl fullwidth>
                <CsSelectSM className="w_100 border_0 c_input" onChange={formik.handleChange}>
                  <MenuItem value="SOLID">SOLID</MenuItem>
                  <MenuItem value="WOOD">WOOD</MenuItem>
                  <MenuItem value="GLASS_STEEL">GLASS_STEEL</MenuItem>
                  <MenuItem value="FACHWERK_WITH_BRICKS">FACHWERK_WITH_BRICKS</MenuItem>
                  <MenuItem value="FACHWERK_WITH_STROH_LEHM">FACHWERK_WITH_STROH_LEHM</MenuItem>
                </CsSelectSM>
              </FormControl>
            )}
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="label1" mb={1}>
              Condition
            </Typography>
            <FormControl fullwidth>
              <CsSelectSM className="w_100 border_0 c_input" onChange={formik.handleChange}>
                <MenuItem value="">--select--</MenuItem>
                <MenuItem value="VERY GOOD">VERY GOOD</MenuItem>
                <MenuItem value="GOOD">GOOD</MenuItem>
                <MenuItem value="MEDIUM">MEDIUM</MenuItem>
                <MenuItem value="MODERATE">MODERATE</MenuItem>
                <MenuItem value="BAD">BAD</MenuItem>
              </CsSelectSM>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="label1" mb={1}>
              Equipment
            </Typography>
            <FormControl fullwidth>
              <CsSelectSM className="w_100 border_0 c_input" onChange={formik.handleChange}>
                <MenuItem value="">--select--</MenuItem>
                <MenuItem value="STRONG_UPPORTED">STRONG_UPPORTED</MenuItem>
                <MenuItem value="RAISED">RAISED</MenuItem>
                <MenuItem value="MEDIUM">MEDIUM</MenuItem>
              </CsSelectSM>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="label1" mb={1}>
              Total area
            </Typography>

            <CsTextFieldSM
              fullWidth
              type="text"
              className="w_100 c_input border_0"
              name="totalArea"
              value={formik.values.totalArea}
              onChange={formik.handleChange}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="label1" mb={1}>
              Type of use
            </Typography>
            <FormControl fullwidth>
              <CsSelectSM
                name="typeOfUse"
                className="w_100 border_0 c_input"
                onChange={formik.handleChange}>
                <MenuItem value="">--select--</MenuItem>
                <MenuItem value="owner-occupied">Owner occupied</MenuItem>
                <MenuItem value="rented">Rented</MenuItem>
                <MenuItem value="partially rented">Partially rented</MenuItem>
              </CsSelectSM>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="label1" mb={1}>
              Commercial entry
            </Typography>
            <FormControl fullwidth>
              <CsSelectSM
                name="commercialEntry"
                className="w_100 border_0 c_input"
                onChange={formik.handleChange}>
                <MenuItem value="">--select--</MenuItem>
                <MenuItem value="Existing Business">Existing Business</MenuItem>
                <MenuItem value="No Business">No Business</MenuItem>
              </CsSelectSM>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="label1" mb={1}>
              Modernization Capture
            </Typography>
            <FormControl fullwidth>
              <CsSelectSM
                name="ModernizationCapture"
                className="w_100 border_0 c_input"
                onChange={formik.handleChange}>
                <MenuItem value="">--select--</MenuItem>
                <MenuItem value="Existing Modernization">Existing Modernization</MenuItem>
                <MenuItem value="No Modernization">No Modernization</MenuItem>
              </CsSelectSM>
            </FormControl>
          </Grid>
        </>
      )}
      {/* building object ends*/}

      {/* house type */}
      {['Apartment building', 'townhouse', 'Two-family house'].includes(
        formik.values.propertyType
      ) && (
        <Grid item xs={12} sm={4}>
          <Typography as="label" variant="label1" mb={1}>
            house type
          </Typography>
          <FormControl fullwidth>
            <CsSelectSM
              className="w_100 border_0 c_input"
              onChange={formik.handleChange}
              name="houseType">
              <MenuItem value="FREESTANDING">FREESTANDING</MenuItem>
              <MenuItem value="HEADHOUSE">HEADHOUSE</MenuItem>
              <MenuItem value="GLASS_STEEL">GLASS_STEEL</MenuItem>
              <MenuItem value="MIDDLE HOUSE">MIDDLE HOUSE</MenuItem>
            </CsSelectSM>
          </FormControl>
        </Grid>
      )}

      {/* Granny flat */}
      {['Semi-detached house', 'detached house', 'townhouse'].includes(
        formik.values.propertyType
      ) && (
        <Grid item xs={12} sm={6}>
          <Typography as="label" variant="label1" mb={1}>
            Granny flat available
          </Typography>
          <FormControl>
            <RadioGroup
              row
              onChange={formik.handleChange}
              aria-labelledby="demo-row-radio-buttons-group-label"
              name="grannyFlatAvailable">
              <CsFomControlLabel
                sx={{ fontSize: '12px !important' }}
                value="yes"
                control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                label="Yes"
              />
              <CsFomControlLabel
                sx={{ fontSize: '12px !important' }}
                value="no"
                control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                label="No"
              />
            </RadioGroup>
          </FormControl>
        </Grid>
      )}

      {/* fabricated */}
      {['Semi-detached house', 'detached house', 'Two-family house'].includes(
        formik.values.propertyType
      ) && (
        <Grid item xs={12} sm={6}>
          <Typography as="label" variant="label1" mb={1}>
            prefabricated house
          </Typography>
          <FormControl>
            <RadioGroup
              row
              onChange={formik.handleChange}
              aria-labelledby="demo-row-radio-buttons-group-label"
              name="custructionMethod">
              <CsFomControlLabel
                sx={{ fontSize: '12px !important' }}
                value="yes"
                control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                label="Yes"
              />
              <CsFomControlLabel
                sx={{ fontSize: '12px !important' }}
                value="no"
                control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                label="No"
              />
            </RadioGroup>
          </FormControl>
        </Grid>
      )}

      {/* Useable areas */}
      {[
        'Semi-detached house',
        'detached house',
        'Apartment building',
        'townhouse',
        'Two-family house'
      ].includes(formik.values.propertyType) && (
        <>
          <Grid item xs={12}>
            &nbsp;
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography as="label" variant="label1" mb={1}>
              Attic
            </Typography>
            <FormControl fullWidth>
              <RadioGroup
                aria-labelledby="demo-controlled-radio-buttons-group"
                name="controlled-radio-buttons-group"
                // value={value}
                onChange={formik.handleChange}>
                <CsFomControlLabel
                  sx={{ fontSize: '12px !important' }}
                  value="FULLY EQUIPPED"
                  control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                  label="FULLY EQUIPPED"
                />
                <CsFomControlLabel
                  sx={{ fontSize: '12px !important' }}
                  value="PARTIALLY DISCONNECTED"
                  control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                  label="PARTIALLY DISCONNECTED"
                />
                <CsFomControlLabel
                  sx={{ fontSize: '12px !important' }}
                  value="NOT_DEVELOPED"
                  control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                  label="NOT_DEVELOPED"
                />
                <CsFomControlLabel
                  sx={{ fontSize: '12px !important' }}
                  value="FLAT ROOF"
                  control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                  label="FLAT ROOF"
                />
              </RadioGroup>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography as="label" variant="label1" mb={1}>
              Basement
            </Typography>
            <FormControl fullWidth>
              <RadioGroup
                aria-labelledby="demo-controlled-radio-buttons-group"
                name="controlled-radio-buttons-group"
                // value={value}
                onChange={formik.handleChange}>
                <CsFomControlLabel
                  sx={{ fontSize: '12px !important' }}
                  value="BASEMENT"
                  control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                  label="BASEMENT"
                />
                <CsFomControlLabel
                  sx={{ fontSize: '12px !important' }}
                  value="PARTIAL_LOWER CELLAR"
                  control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                  label="PARTIAL_LOWER CELLAR"
                />
                <CsFomControlLabel
                  sx={{ fontSize: '12px !important' }}
                  value="NOT_LOWER CELLAR"
                  control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                  label="NOT_LOWER CELLAR"
                />
              </RadioGroup>
            </FormControl>
          </Grid>
        </>
      )}

      {/* co-owner share */}
      {['condominium'].includes(formik.values.propertyType) && (
        <>
          <Grid item xs={12}>
            <Divider sx={{ borderColor: '#fff', borderWidth: '2px' }} />
          </Grid>
          <Grid item xs={12}>
            <Typography as="p" variant="subtitle2">
              Co-ownership share
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography as="label" variant="label1" mb={1}>
              Proportion
            </Typography>

            <CsTextFieldSM
              fullWidth
              type="number"
              className="w_100 c_input border_0"
              name="proportion"
              value={formik.values.plotSize}
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography as="label" variant="label1" mb={1}>
              Totally
            </Typography>

            <CsTextFieldSM
              fullWidth
              type="number"
              className="w_100 c_input border_0"
              name="proportion"
              value={formik.values.plotSize}
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12}>
            <Divider sx={{ borderColor: '#fff', borderWidth: '2px' }} />
          </Grid>
        </>
      )}

      {['condominium', 'Apartment building'].includes(formik.values.propertyType) && (
        <>
          <Grid item xs={12} sm={6}>
            <Typography as="label" variant="label1" mb={1}>
              Number of residential units in the property
            </Typography>

            <CsTextFieldSM
              fullWidth
              type="number"
              className="w_100 c_input border_0"
              name="noResidentialUnits"
              value={formik.values.noResidentialUnits}
              onChange={formik.handleChange}
            />
          </Grid>
        </>
      )}
      {['condominium', 'Apartment building'].includes(formik.values.propertyType) && (
        <Grid item xs={12} sm={6}>
          <Typography as="label" variant="label1" mb={1}>
            Number of commercial units in the object
          </Typography>

          <CsTextFieldSM
            fullWidth
            type="number"
            className="w_100 c_input border_0"
            name="noCommercialUnits"
            value={formik.values.noCommercialUnits}
            onChange={formik.handleChange}
          />
        </Grid>
      )}
      {['condominium'].includes(formik.values.propertyType) && (
        <Grid item xs={12} sm={6}>
          <Typography as="label" variant="label1" mb={1}>
            designation housing unit
          </Typography>
          <CsTextFieldSM
            fullWidth
            type="text"
            className="w_100 c_input border_0"
            name="designationHousingUnit"
            value={formik.values.designationHousingUnit}
            onChange={formik.handleChange}
          />
        </Grid>
      )}
    </>
  );
}

export default Basisangaben;
