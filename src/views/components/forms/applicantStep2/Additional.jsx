import React from "react";
import { Grid, Box, Typography, Stack, Divider } from "@mui/material";

function Additional({ formik }) {
  return (
    <>
      <Grid item xs={12} sm={4}>
        <label className="f15w400 label_block">Furnishing</label>
        <select
          className="w_100 border_0 c_input"
          onChange={formik.handleChange}
        >
          <option value="">--select--</option>
          <option value="STRONG_SUPPORTED">STRONG SUPPORTED</option>
          <option value="RAISED">RAISED</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="SIMPLY">SIMPLY</option>
        </select>
      </Grid>
      <Grid item xs={12} sm={4}>
        <label className="f15w400 label_block">Condition</label>
        <select
          className="w_100 border_0 c_input"
          onChange={formik.handleChange}
        >
          <option value="">--select--</option>
          <option value="VERY GOOD">VERY GOOD</option>
          <option value="GOOD">GOOD</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="MODERATE">MODERATE</option>
          <option value="BAD">BAD</option>
        </select>
      </Grid>

      <Grid item xs={12}>
        <Divider sx={{ borderColor: "#fff", borderWidth: "2px" }} />
      </Grid>
      <Grid item xs={12} sm={6}>
        <label className="f15w400 label_block">
          Leasehold building rights available?
        </label>
        <Stack direction="row" gap={"15px"} mt={1}>
          <Box>
            <label className="f15w400 flex_label">
              <input
                type="radio"
                value="yes"
                name="leaseholdRights"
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
                name="leaseholdRights"
                onChange={formik.handleChange}
              />
              NO
            </label> 
          </Box>
        </Stack>
      </Grid>
      {formik.values.leaseholdRights === "yes" && (
        <Grid item xs={12} sm={4}>
          <Stack direction="column" gap={3}>
            <Box>
              <label className="f15w400 label_block">
                Ground rent annually
              </label>
              <Box position="relative">
                <input
                  type="number"
                  className="w_100 c_input border_0"
                  name="groundRentAnnually"
                  value={formik.values.groundRentAnnually}
                  onChange={formik.handleChange}
                />
                <span className="input-props">€</span>
              </Box>
            </Box>
            <Box>
            <label className="f15w400 label_block">
        Property owner
        </label>
        <Stack direction="column" gap={"5px"} mt={1}>
          <Box>
            <label className="f15w400 flex_label">
              <input
                type="radio"
                value="public"
                name="propertyOwner"
                onChange={formik.handleChange}
              />
              Public
            </label>
          </Box>
          <Box>
            <label className="f15w400 flex_label">
              <input
                type="radio"
                value="other"
                name="propertyOwner"
                onChange={formik.handleChange}
              />
              Other
            </label>
          </Box>
        </Stack>
            </Box>
            <label className="f15w400 label_block">
                Duration until
              </label>
              <Box position="relative">
                <input
                  type="text"
                  className="w_100 c_input border_0"
                  name="groundRentAnnually"
                  value={formik.values.groundRentAnnually}
                  onChange={formik.handleChange}
                />
               
            </Box>
          </Stack>
        </Grid>
      )}
    </>
  );
}

export default Additional;
