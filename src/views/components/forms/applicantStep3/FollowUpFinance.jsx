import { Grid, Box, Stack } from "@mui/material";
import React from "react";

function FollowUpFinance({ formik }) {
  return (
    <>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={3}>
          <label className="f15w400 label_block">Aready paid cost</label>
          <Box position="relative">
            <input
              type="text"
              className="w_100 c_input border_0"
              name="alreadyPaidCost"
            />
            <span className="input-props">€</span>
          </Box>
        </Grid>
        <Grid item xs={12} sm={2}>
          <label className="f15w400 label_block">
            Modernization cost recording
          </label>
          <Stack direction="row" gap={5} alignItems="center">
            <label className="f15w400 label_block">
              <input
                type="radio"
                value="yes"
                name="modernizationCost"
                style={{ marginRight: "6px" }}
                onChange={formik.handleChange}
              />
              Yes
            </label>
            <label className="f15w400 label_block">
              <input
                type="radio"
                value="no"
                name="modernizationCost"
                style={{ marginRight: "6px" }}
                onChange={formik.handleChange}
              />
              NO
            </label>
          </Stack>
        </Grid>

        <Grid item xs={12} sm={4}>
          {formik.values.modernizationCost === "yes" && (
            <>
              <label className="f15w400 label_block">
                Modernization costs including personal contributions
              </label>
              <Box position="relative">
                <input
                  type="text"
                  className="w_100 c_input border_0"
                  name="modernizationCosts"
                />
                <span className="input-props">€</span>
              </Box>
            </>
          )}
        </Grid>
        <Grid item xs={12} sm={3}>
          {formik.values.modernizationCost === "yes" && (
            <>
              <label className="f15w400 label_block">Renovation costs</label>
              <Box position="relative">
                <input
                  type="text"
                  className="w_100 c_input border_0"
                  name="renovationCosts"
                />
                <span className="input-props">€</span>
              </Box>
            </>
          )}
        </Grid>

        <Grid item xs={12} sm={3}>
          <label className="f15w400 label_block">
            Capital to be raised recording
          </label>
          <Stack direction="row" gap={5} alignItems="center">
            <label className="f15w400 label_block">
              <input
                type="radio"
                value="yes"
                name="capitalRaised"
                onChange={formik.handleChange}
                style={{ marginRight: "6px" }}
              />
              Yes
            </label>
            <label className="f15w400 label_block">
              <input
                type="radio"
                value="no"
                name="capitalRaised"
                onChange={formik.handleChange}
                style={{ marginRight: "6px" }}
              />
              NO
            </label>
          </Stack>
        </Grid>
        {formik.values.capitalRaised === "yes" && (
          <Grid item xs={12} sm={3}>
            <label className="f15w400 label_block">Amount</label>
            <Box position="relative">
              <input
                type="number"
                className="w_100 c_input border_0"
                name="capitalRaisedAmount"
              />
              <span className="input-props">€</span>
            </Box>
          </Grid>
        )}
        <Grid item xs={12} sm={3}>
          <label className="f15w400 label_block">Market value</label>
          <Box position="relative">
            <input
              type="number"
              className="w_100 c_input border_0"
              name="marketValueFinancingObject"
              onChange={formik.handleChange}
            />
            <span className="input-props">€</span>
          </Box>
        </Grid>
        <Grid item xs={12} sm={3}></Grid>
      </Grid>
    </>
  );
}

export default FollowUpFinance;
