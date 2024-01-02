import { CsSelectSM, CsTextFieldSM, CsFomControlLabel } from '@/@core/components/styledComponents';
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
  FormLabel,
  FormControlLabel
} from '@mui/material';
import React, { useState } from 'react';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import { ModernizationCaptureEnum } from '@/utils/LoanAppEnums ';

function Basisangaben({ type, editIndex }) {
  const { applicantData, setApplicantData } = useAuth();
  const formik = useFormik({
    initialValues:
      type === 'existingProperty'
        ? applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
            ?.existingImmobilien[editIndex]
        : {},

    onSubmit: (values) => {
      console.log(values);
    }
  });

  return (
    <>
      {console.log('IMMOBILE', formik.values)}
      <Grid item xs={12} sm={4}>
        <Typography as="label" variant="label1" mb={1}>
          Street
        </Typography>
        <CsTextFieldSM
          fullWidth
          type="text"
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
            name="immobilie.typ['@type']"
            value={formik.values.immobilie?.typ?.['@type']}
            onChange={formik.handleChange}>
            <MenuItem value="">--select--</MenuItem>
            <MenuItem value="BAUGRUNDSTUECK">Building ground</MenuItem>
            <MenuItem value="DOPPELHAUSHAELFTE">Semi-detached house</MenuItem>
            <MenuItem value="EIGENTUMSWOHNUNG">condominium</MenuItem>
            <MenuItem value="EINFAMILIENHAUS">detached house</MenuItem>
            <MenuItem value="IMMOBILIE_OHNE_TYP">Property Without Type</MenuItem>
            <MenuItem value="MEHRFAMILIENHAUS">Apartment building</MenuItem>
            <MenuItem value="REIHENHAUS">Town house</MenuItem>
            <MenuItem value="ZWEIFAMILIENHAUS">Two-family house</MenuItem>
          </CsSelectSM>
        </FormControl>
        <Typography as="p" fontSize="13px" color="error.main">
          {formik.touched.immobilie?.typ?.['@type'] &&
            formik.errors.immobilie?.typ?.['@type'].message}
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
            name="immobilie.typ.plotSize"
            value={formik.values.immobilie?.typ?.plotSize}
            onChange={formik.handleChange}
            inputProps={{
              endAdornment: (
                <InputAdornment position="start">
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
      {['BAUGRUNDSTUECK'].includes(formik.values.immobilie?.typ?.['@type']) && (
        <Grid item xs={12} sm={6}>
          <Typography as="label" variant="label1" mb={1}>
            Property Type
          </Typography>
          <FormControl>
            <RadioGroup
              name="immobilie.typ.propertyType"
              value={formik.values.immobilie?.typ?.propertyType}
              onChange={formik.handleChange}>
              <FormControlLabel
                value="UNBEBAUTES_WOHNGRUNDSTUECK"
                control={<Radio sx={{ padding: '5px' }} />}
                label="Unbuilt Residential Plot"
              />
              <FormControlLabel
                value="UNBEBAUTES_MISCHGRUNDSTUECK"
                control={<Radio sx={{ padding: '5px' }} />}
                label="Unbuilt Mixed-Use Plot"
              />
              <FormControlLabel
                value="UNBEBAUTES_GEWERBEGRUNDSTUECK"
                control={<Radio sx={{ padding: '5px' }} />}
                label="Unbuilt Commercial Plot"
              />
              <FormControlLabel
                value="LANDWIRTSCHAFTLICHES_GRUNDSTUECK"
                control={<Radio sx={{ padding: '5px' }} />}
                label="Agricultural Land"
              />
              <FormControlLabel
                value="SONSTIGES_GRUNDSTUECK"
                control={<Radio sx={{ padding: '5px' }} />}
                label="Other Type of Land"
              />
            </RadioGroup>
          </FormControl>
        </Grid>
      )}

      {/* building object */}
      {[
        'DOPPELHAUSHAELFTE',
        'EIGENTUMSWOHNUNG',
        'EINFAMILIENHAUS',
        'IMMOBILIE_OHNE_TYP',
        'MEHRFAMILIENHAUS',
        'REIHENHAUS',
        'ZWEIFAMILIENHAUS'
      ].includes(formik.values.immobilie?.typ?.['@type']) && (
        <>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label1" mb={1}>
              year of construction
            </Typography>
            <CsTextFieldSM
              fullWidth
              type="number"
              name="immobilie.typ.building.constructionYear"
              value={formik.values.immobilie?.typ?.building?.constructionYear}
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
              name="immobilie.typ.building.numberOfFloors"
              value={formik.values.immobilie?.typ?.building?.numberOfFloors}
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="label1" mb={1}>
              Custruction method
            </Typography>
            <FormControl fullwidth>
              <CsSelectSM
                name="immobilie.typ.building.constructionMethod"
                value={formik.values.immobilie?.typ?.building?.constructionMethod}
                onChange={formik.handleChange}>
                <MenuItem value="MASSIV">Solid</MenuItem>
                <MenuItem value="HOLZ">Wood</MenuItem>
                <MenuItem value="GLAS_STAHL">Glass and Steel </MenuItem>
                <MenuItem value="FACHWERK_MIT_ZIEGELN">Timber Frame with Bricks</MenuItem>
                <MenuItem value="FACHWERK_MIT_STROH_LEHM">imber Frame with Straw and Clay</MenuItem>
              </CsSelectSM>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={4}>
            <FormControl fullwidth>
              <Typography as="label" variant="label1" mb={1}>
                Condition
              </Typography>
              <CsSelectSM
                name="immobilie.typ.building.condition"
                value={formik.values.immobilie?.typ?.building?.condition}
                onChange={formik.handleChange}>
                <MenuItem value="">--select--</MenuItem>
                <MenuItem value="VERY SEHR_GUT">Very Good</MenuItem>
                <MenuItem value="GUT">Good</MenuItem>
                <MenuItem value="MITTEL">Average/Medium</MenuItem>
                <MenuItem value="MAESSIG">Poor/Moderate</MenuItem>
                <MenuItem value="SCHLECHT">Bad</MenuItem>
              </CsSelectSM>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <FormControl fullwidth>
              <Typography as="label" variant="label1" mb={1}>
                Equipment
              </Typography>
              <CsSelectSM
                name="immobilie.typ.building.furnishing"
                value={formik.values.immobilie?.typ?.building?.furnishing}
                onChange={formik.handleChange}>
                <MenuItem value="">--select--</MenuItem>
                <MenuItem value="STARK_GEHOBEN">High-End</MenuItem>
                <MenuItem value="GEHOBEN">Medium</MenuItem>
                <MenuItem value="MITTEL">MEDIUM</MenuItem>
                <MenuItem value="EINFACH">Simple</MenuItem>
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
              name="immobilie.typ.building.use.reside.totalArea"
              value={formik.values.immobilie?.typ?.building?.use?.totalArea}
              onChange={formik.handleChange}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <FormControl fullwidth>
              <Typography as="label" variant="label1" mb={1}>
                Type of use
              </Typography>
              <CsSelectSM
                name="immobilie.typ.building.use.reside.typeOfUse['@type']"
                value={formik.values.immobilie?.typ?.building?.use?.reside?.typeOfUse?.['@type']}
                onChange={formik.handleChange}>
                <MenuItem value="">--select--</MenuItem>
                <MenuItem value="EIGENGENUTZT">Owner-Occupied</MenuItem>
                <MenuItem value="VERMIETET">Rented</MenuItem>
                <MenuItem value="TEILVERMIETET">Partially Rented</MenuItem>
              </CsSelectSM>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="label1" mb={1}>
              Commercial entry
            </Typography>
            <FormControl fullwidth>
              <CsSelectSM
                name="immobilie.typ.building.use.businessCapture.typeOfUse['@type']"
                value={formik.values.immobilie?.typ?.building?.use?.businessCapture?.['@type']}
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
                name="immobilie.typ.building.modernizationCapture['@type']"
                value={formik.values.immobilie?.typ?.building?.modernizationCapture?.['@type']}
                onChange={formik.handleChange}>
                <MenuItem value="">--select--</MenuItem>
                <MenuItem value={ModernizationCaptureEnum.VORHANDENE_MODERNISIERUNG}>
                  Existing Modernization
                </MenuItem>
                <MenuItem value={ModernizationCaptureEnum.KEINE_MODERNISIERUNG}>
                  No Modernization
                </MenuItem>
              </CsSelectSM>
            </FormControl>
          </Grid>
        </>
      )}
      {/* building object ends*/}

      {/* house type */}
      {['MEHRFAMILIENHAUS', 'REIHENHAUS', 'ZWEIFAMILIENHAUS'].includes(
        formik.values.immobilie?.typ?.['@type']
      ) && (
        <Grid item xs={12} sm={4}>
          <Typography as="label" variant="label1" mb={1}>
            house type
          </Typography>
          <FormControl fullwidth>
            <CsSelectSM onChange={formik.handleChange} name="houseType">
              <MenuItem value="FREISTEHEND">Detached House</MenuItem>
              <MenuItem value="KOPFHAUS">End-of-Terrace House</MenuItem>
              <MenuItem value="MITTELHAUS">Mid-Terrace House</MenuItem>
            </CsSelectSM>
          </FormControl>
        </Grid>
      )}

      {/* Granny flat */}
      {['DOPPELHAUSHAELFTE', 'EINFAMILIENHAUS', 'REIHENHAUS'].includes(
        formik.values.immobilie?.typ?.['@type']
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
              name="immobilie.typ.grannyFlatPresent"
              value={formik.values.immobilie?.typ?.grannyFlatPresent}>
              <CsFomControlLabel
                sx={{ fontSize: '12px !important' }}
                value={true}
                control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                label="Yes"
              />
              <CsFomControlLabel
                sx={{ fontSize: '12px !important' }}
                value={false}
                control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                label="No"
              />
            </RadioGroup>
          </FormControl>
        </Grid>
      )}

      {/* fabricated */}
      {['DOPPELHAUSHAELFTE', 'EINFAMILIENHAUS', 'ZWEIFAMILIENHAUS'].includes(
        formik.values.immobilie?.typ?.['@type']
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
              name="immobilie.typ.prefabHouse"
              value={formik.values.immobilie?.typ?.prefabHouse}>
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
        'DOPPELHAUSHAELFTE',
        'EINFAMILIENHAUS',
        'MEHRFAMILIENHAUS',
        'REIHENHAUS',
        'ZWEIFAMILIENHAUS'
      ].includes(formik.values.immobilie?.typ?.['@type']) && (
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
                name="immobilie?.typ?.usableSpace?.topFloor"
                value={formik.values.immobilie?.typ?.usableSpace?.topFloor}
                onChange={formik.handleChange}>
                <CsFomControlLabel
                  sx={{ fontSize: '12px !important' }}
                  value="VOLL_AUSGEBAUT"
                  control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                  label="Fully Developed"
                />
                <CsFomControlLabel
                  sx={{ fontSize: '12px !important' }}
                  value="TEILWEISE_AUSGEBAUT"
                  control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                  label="Partially Developed"
                />
                <CsFomControlLabel
                  sx={{ fontSize: '12px !important' }}
                  value="NICHT_AUSGEBAUT"
                  control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                  label="Not Developed"
                />
                <CsFomControlLabel
                  sx={{ fontSize: '12px !important' }}
                  value="FLACHDACH"
                  control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                  label="Flat Roof"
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
                name="immobilie?.typ?.usableSpace?.topFloor"
                value={formik.values.immobilie?.typ?.usableSpace?.basement}
                onChange={formik.handleChange}>
                <CsFomControlLabel
                  sx={{ fontSize: '12px !important' }}
                  value="UNTERKELLERT"
                  control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                  label="Basement"
                />
                <CsFomControlLabel
                  sx={{ fontSize: '12px !important' }}
                  value="TEILWEISE_UNTERKELLERT"
                  control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                  label="Partially Basement"
                />
                <CsFomControlLabel
                  sx={{ fontSize: '12px !important' }}
                  value="NICHT_UNTERKELLERT"
                  control={<Radio sx={{ padding: '0 5px' }} size="small" />}
                  label="No Basement"
                />
              </RadioGroup>
            </FormControl>
          </Grid>
        </>
      )}

      {/* co-owner share */}
      {['EIGENTUMSWOHNUNG'].includes(formik.values.immobilie?.typ?.['@type']) && (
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
              name="immobilie?.typ.coOwnershipShare.portion"
              value={formik.values.immobilie?.typ?.coOwnershipShare?.portion}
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
              name="immobilie?.typ.coOwnershipShare.total"
              value={formik.values.immobilie?.typ?.coOwnershipShare?.total}
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12}>
            <Divider sx={{ borderColor: '#fff', borderWidth: '2px' }} />
          </Grid>
        </>
      )}

      {['EIGENTUMSWOHNUNG', 'MEHRFAMILIENHAUS'].includes(
        formik.values.immobilie?.typ?.['@type']
      ) && (
        <>
          <Grid item xs={12} sm={6}>
            <Typography as="label" variant="label1" mb={1}>
              Number of residential units in the property
            </Typography>

            <CsTextFieldSM
              fullWidth
              type="number"
              className="w_100 c_input border_0"
              name="immobilie?.typ.noOfResiUnitsInProperty"
              value={formik.values.immobilie?.typ?.noOfResiUnitsInProperty}
              onChange={formik.handleChange}
            />
          </Grid>
        </>
      )}
      {['EIGENTUMSWOHNUNG', 'MEHRFAMILIENHAUS'].includes(
        formik.values.immobilie?.typ?.['@type']
      ) && (
        <Grid item xs={12} sm={6}>
          <Typography as="label" variant="label1" mb={1}>
            Number of commercial units in the object
          </Typography>

          <CsTextFieldSM
            fullWidth
            type="number"
            className="w_100 c_input border_0"
            name="immobilie?.typ.noOfCommUnitsInProperty"
            value={formik.values.immobilie?.typ?.noOfCommUnitsInProperty}
            onChange={formik.handleChange}
          />
        </Grid>
      )}
      {['EIGENTUMSWOHNUNG'].includes(formik.values.immobilie?.typ?.['@type']) && (
        <Grid item xs={12} sm={6}>
          <Typography as="label" variant="label1" mb={1}>
            designation housing unit
          </Typography>
          <CsTextFieldSM
            fullWidth
            type="text"
            className="w_100 c_input border_0"
            name="immobilie?.typ.designationResiUnit"
            value={formik.values.immobilie?.typ?.designationResiUnit}
            onChange={formik.handleChange}
          />
        </Grid>
      )}
    </>
  );
}

export default Basisangaben;
