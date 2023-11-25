import { Grid, Box, Typography, Stack, Divider } from "@mui/material";
import React from "react";

function Nutzung({ formik }) {
  return (
    <>
      <Grid item xs={12} sm={3}>
        <label className="f15w400 label_block">Total living space</label>
        <Box position="relative">
          <input
            type="text"
            className="w_100 c_input border_0"
            name="totalLivingSpace"
            value={formik.values.totalLivingSpace}
            onChange={formik.handleChange}
          />
          <span className="input-props">
            m<sup>2</sup>
          </span>
        </Box>
      </Grid>
      <Grid item xs={12}>
        <label className="f15w400 label_block">
          How is the living space used?
        </label>
        <Stack direction="row" gap={"15px"} mt={1}>
          <Box>
            <label className="f15w400 flex_label">
              <input
                type="radio"
                value="selfUsed"
                name="livingSpaceUsed"
                id="selfUsed"
                onChange={formik.handleChange}
              />
              self used
            </label>
          </Box>
          <Box>
            <label className="f15w400 flex_label">
              <input
                type="radio"
                value="rented"
                name="livingSpaceUsed"
                onChange={formik.handleChange}
              />
              Rented
            </label>
          </Box>
          <Box>
            <label className="f15w400 flex_label">
              <input
                type="radio"
                value="both"
                name="livingSpaceUsed"
                id="both"
                onChange={formik.handleChange}
              />
              Both
            </label>
          </Box>
        </Stack>
      </Grid>
      {["rented", "both"].includes(formik.values.livingSpaceUsed) && (
        <Grid item xs={12} sm={6}>
          <label className="f15w400 label_block">Rental income</label>
          <Box position="relative">
            <input
              type="text"
              className="w_100 c_input border_0"
              name="rentalIncome"
              value={formik.values.rentalIncome}
              onChange={formik.handleChange}
            />
            <span className="input-props">€</span>
          </Box>
        </Grid>
      )}
      <Grid item xs={12} sm={6}>
        {["both"].includes(formik.values.livingSpaceUsed) && (
          <>
            <label className="f15w400 label_block">Rented living space</label>
            <Box position="relative">
              <input
                type="text"
                className="w_100 c_input border_0"
                name="rentedLivingSpace"
                value={formik.values.rentedLivingSpace}
                onChange={formik.handleChange}
              />
              <span className="input-props">
                m<sup>2</sup>
              </span>
            </Box>
          </>
        )}
      </Grid>
      <Grid item xs={12}>
        <Divider sx={{ borderColor: "#fff", borderWidth: "2px" }} />
      </Grid>
      <Grid item xs={12}>
        <label className="f15w400 label_block">
          Commercial space available
        </label>
        <Stack direction="row" gap={"15px"} mt={1}>
          <Box>
            <label className="f15w400 flex_label">
              <input
                type="radio"
                value="yes"
                name="commerciaSpaceAvailable"
                onChange={formik.handleChange}
              />
              Yes
            </label>
          </Box>
          <Box>
            <label className="f15w400 flex_label">
              <input
                type="radio"
                value="no"
                name="commerciaSpaceAvailable"
                onChange={formik.handleChange}
              />
              NO
            </label>
          </Box>
        </Stack>
      </Grid>
      {formik.values.commerciaSpaceAvailable === "yes" && (
        <Grid item xs={12} sm={4}>
          <label className="f15w400 label_block">Enter commercial area</label>
          <Box position="relative">
            <input
              type="text"
              className="w_100 c_input border_0"
              name="commmercialArea"
              value={formik.values.commmercialArea}
              onChange={formik.handleChange}
            />
            <span className="input-props">
              m<sup>2</sup>
            </span>
          </Box>
        </Grid>
      )}
 {formik.values.commerciaSpaceAvailable === "yes" && (
      <Grid item xs={12}>
        <label className="f15w400 label_block">
          How is the Commercial area used?
        </label>
        <Stack direction="row" gap={"15px"} mt={1}>
          <Box>
            <label className="f15w400 flex_label">
              <input
                type="radio"
                value="selfUsed"
                name="commercialSpaceUsed"
                id="selfUsed"
                onChange={formik.handleChange}
              />
              self used
            </label>
          </Box>
          <Box>
            <label className="f15w400 flex_label">
              <input
                type="radio"
                value="rented"
                name="commercialSpaceUsed"
                onChange={formik.handleChange}
              />
              Rented
            </label>
          </Box>
          <Box>
            <label className="f15w400 flex_label">
              <input
                type="radio"
                value="both"
                name="commercialSpaceUsed"
                id="both"
                onChange={formik.handleChange}
              />
              Both
            </label>
          </Box>
        </Stack>
      </Grid>
 )}
      {["rented", "both"].includes(formik.values.commercialSpaceUsed) && formik.values.commerciaSpaceAvailable === "yes" && (
        <Grid item xs={12} sm={6}>
          <label className="f15w400 label_block">Rental income</label>
          <Box position="relative">
            <input
              type="text"
              className="w_100 c_input border_0"
              name="CommmercialrentalIncome"
              value={formik.values.CommmercialrentalIncome}
              onChange={formik.handleChange}
            />
            <span className="input-props">€</span>
          </Box>
        </Grid>
      )}
      <Grid item xs={12} sm={6}>
        {["both"].includes(formik.values.commercialSpaceUsed) && formik.values.commerciaSpaceAvailable === "yes" && (
          <>
            <label className="f15w400 label_block">Rented living space</label>
            <Box position="relative">
              <input
                type="text"
                className="w_100 c_input border_0"
                name="rentedCommercialSpace"
                value={formik.values.rentedCommercialSpace}
                onChange={formik.handleChange}
              />
              <span className="input-props">
                m<sup>2</sup>
              </span>
            </Box>
          </>
        )}
      </Grid>
    </>
  );
}

export default Nutzung;
