import React from "react";
import { FormControl, Grid, MenuItem, InputAdornment } from "@mui/material";
import {
  CsFormLabel,
  CsSelect,
  CsTextField,
} from "../../../@core/components/styledComponents";

function FinanceTypeForm({ value, foundProperty, landOwned, formik }) {
  return (
    <>
      {console.log(value, foundProperty, landOwned)}
      <Grid container spacing={3} mt={2}>
        {(value === "Buy a new building from developer" ||
          value === "Buy an existing property") && (
          <Grid item xs={6}>
            <FormControl fullWidth>
              <CsFormLabel className="required">Purchase price</CsFormLabel>
              <CsTextField
                type="text"
                name="purchasePrice"
                value={formik.values.purchasePrice}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.purchasePrice &&
                  Boolean(formik.errors.purchasePrice)
                }
                helperText={
                  formik.touched.purchasePrice && formik.errors.purchasePrice
                }
              />
            </FormControl>
          </Grid>
        )}
        {value === "Capital Raising" && (
          <Grid item xs={6}>
            <FormControl fullWidth>
              <CsFormLabel className="required">
                Capital raising amount
              </CsFormLabel>
              <CsTextField
                type="number"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">€</InputAdornment>
                  ),
                }}
                name="capitalRaisingPrice"
                value={formik.values.capitalRaisingPrice}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.capitalRaisingPrice &&
                  Boolean(formik.errors.capitalRaisingPrice)
                }
                helperText={
                  formik.touched.capitalRaisingPrice &&
                  formik.errors.capitalRaisingPrice
                }
              />
            </FormControl>
          </Grid>
        )}
        {value === "Modernization" && (
          <Grid item xs={6}>
            <FormControl fullWidth>
              <CsFormLabel className="required">Modernization cost</CsFormLabel>
              <CsTextField
                type="number"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">€</InputAdornment>
                  ),
                }}
                name="modernizationCost"
                value={formik.values.modernizationCost}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.modernizationCost &&
                  Boolean(formik.errors.modernizationCost)
                }
                helperText={
                  formik.touched.modernizationCost &&
                  formik.errors.modernizationCost
                }
              />
            </FormControl>
          </Grid>
        )}
        {value === "Own construction project" && (
          <Grid item xs={6}>
            <FormControl fullWidth>
              <CsFormLabel className="required">Construction cost</CsFormLabel>
              <CsTextField
                type="number"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">€</InputAdornment>
                  ),
                }}
                name="constructionCost"
                value={formik.values.constructionCost}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.constructionCost &&
                  Boolean(formik.errors.constructionCost)
                }
                helperText={
                  formik.touched.constructionCost &&
                  formik.errors.constructionCost
                }
              />
            </FormControl>
          </Grid>
        )}
        {value === "Refinance" && (
          <Grid item xs={6}>
            <FormControl fullWidth>
              <CsFormLabel className="required">
                Refinance amount needs
              </CsFormLabel>
              <CsTextField
                type="number"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">€</InputAdornment>
                  ),
                }}
                name="refinanceAmount"
                value={formik.values.refinanceAmount}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.refinanceAmount &&
                  Boolean(formik.errors.refinanceAmount)
                }
                helperText={
                  formik.touched.refinanceAmount &&
                  formik.errors.refinanceAmount
                }
              />
            </FormControl>
          </Grid>
        )}
        {value && (
          <Grid item xs={6}>
            <FormControl fullWidth>
              <CsFormLabel className="required">MaxDown payment</CsFormLabel>
              <CsTextField
                type="text"
                name="maxDownPayment"
                value={formik.values.maxDownPayment}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.maxDownPayment &&
                  Boolean(formik.errors.maxDownPayment)
                }
                helperText={
                  formik.touched.maxDownPayment && formik.errors.maxDownPayment
                }
              />
            </FormControl>
          </Grid>
        )}
        {(value === "Capital Raising" ||
          value === "Modernization" ||
          value === "Refinance") && (
          <Grid item xs={6}>
            <FormControl fullWidth>
              <CsFormLabel className="required">
                Current property value
              </CsFormLabel>
              <CsTextField
                type="number"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">€</InputAdornment>
                  ),
                }}
                name="currentPropertyValue"
                value={formik.values.currentPropertyValue}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.currentPropertyValue &&
                  Boolean(formik.errors.currentPropertyValue)
                }
                helperText={
                  formik.touched.currentPropertyValue &&
                  formik.errors.currentPropertyValue
                }
              />
            </FormControl>
          </Grid>
        )}
        {(value === "Buy a new building from developer" ||
          value === "Buy an existing property") && (
          <Grid item xs={6}>
            <FormControl fullWidth>
              <CsFormLabel>Found property</CsFormLabel>
              <CsSelect
                defaultValue={"No"}
                name="foundProperty"
                value={formik.values.foundProperty}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.foundProperty &&
                  Boolean(formik.errors.foundProperty)
                }
                helperText={
                  formik.touched.foundProperty && formik.errors.foundProperty
                }
              >
                <MenuItem value="Yes">yes</MenuItem>
                <MenuItem value="No">No</MenuItem>
              </CsSelect>
            </FormControl>
          </Grid>
        )}
        {(value === "Buy a new building from developer" ||
          value === "Buy an existing property") &&
          foundProperty === "Yes" && (
            <Grid item xs={6}>
              <FormControl fullWidth>
                <CsFormLabel>Property type</CsFormLabel>
                <CsSelect
                  defaultValue={"No"}
                  name="propertyType"
                  value={formik.values.propertyType}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.propertyType &&
                    Boolean(formik.errors.propertyType)
                  }
                  helperText={
                    formik.touched.propertyType && formik.errors.propertyType
                  }
                >
                  <MenuItem value="Yes">yes</MenuItem>
                  <MenuItem value="No">No</MenuItem>
                </CsSelect>
              </FormControl>
            </Grid>
          )}
        {value === "Own construction project" && (
          <Grid item xs={6}>
            <FormControl fullWidth>
              <CsFormLabel>Land owned</CsFormLabel>
              <CsSelect
                defaultValue={"No"}
                name="landOwned"
                value={formik.values.landOwned}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.landOwned && Boolean(formik.errors.landOwned)
                }
                helperText={formik.touched.landOwned && formik.errors.landOwned}
              >
                <MenuItem value="Yes">yes</MenuItem>
                <MenuItem value="No">No</MenuItem>
              </CsSelect>
            </FormControl>
          </Grid>
        )}
        {value === "Own construction project" && landOwned === "Yes" && (
          <Grid item xs={6}>
            <FormControl fullWidth>
              <CsFormLabel>Land value</CsFormLabel>

              <CsTextField
                type="number"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">€</InputAdornment>
                  ),
                }}
                name="landValue"
                value={formik.values.landValue}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
            </FormControl>
          </Grid>
        )}
        {value === "Own construction project" && landOwned === "No" && (
          <Grid item xs={6}>
            <FormControl fullWidth>
              <CsFormLabel>Land purchase price</CsFormLabel>

              <CsTextField
                type="number"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">€</InputAdornment>
                  ),
                }}
                name="landPurchasePrice"
                value={formik.values.landPurchasePrice}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
            </FormControl>
          </Grid>
        )}
        {value && (
          <>
            <Grid item xs={6}>
              <FormControl fullWidth>
                <CsFormLabel className="required">Zip</CsFormLabel>
                <CsTextField
                  type="number"
                  name="zip"
                  value={formik.values.zip}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.zip && Boolean(formik.errors.zip)}
                  helperText={formik.touched.zip && formik.errors.zip}
                />
              </FormControl>
            </Grid>

            <Grid item xs={6}>
              <FormControl fullWidth>
                <CsFormLabel className="required">City</CsFormLabel>
                <CsTextField
                  type="text"
                  name="city"
                  value={formik.values.city}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.city && Boolean(formik.errors.city)}
                  helperText={formik.touched.city && formik.errors.city}
                />
              </FormControl>
            </Grid>
          </>
        )}

        {(value === "Buy a new building from developer" ||
          value === "Buy an existing property" ||
          value === "Own construction project") && (
          <Grid item xs={6}>
            <FormControl fullWidth>
              <CsFormLabel>Real estate fees</CsFormLabel>
              <CsTextField
                type="number"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">€</InputAdornment>
                  ),
                }}
                name="reaseEstateAgentFee"
                value={formik.values.reaseEstateAgentFee}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.reaseEstateAgentFee &&
                  Boolean(formik.errors.reaseEstateAgentFee)
                }
                helperText={
                  formik.touched.reaseEstateAgentFee &&
                  formik.errors.reaseEstateAgentFee
                }
              />
            </FormControl>
          </Grid>
        )}
      </Grid>
    </>
  );
}

export default FinanceTypeForm;
