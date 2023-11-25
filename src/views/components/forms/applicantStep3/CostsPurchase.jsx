import React from "react";
import { Box, Button, Divider, Grid, Stack, Typography } from "@mui/material";

function CostsPurchase({ formik }) {
  return (
    <>
      <Stack direction="row" justifyContent="space-between">
        <Box>Cost</Box>
        <Box>Cost: 0 €</Box>
      </Stack>
      <Box className="bg_main applicant_form">
        <Grid container spacing={5}>
          <Grid item xs={12} sm={4}>
            <label className="f15w400">Purchase price</label>
            <Box position="relative">
              <input
                type="number"
                className="w_100 c_input border_0"
                name="purchasePrice"
              />
              <span className="input-props">€</span>
            </Box>
          </Grid>

          <Grid item xs={12} sm={4}>
            <label className="f15w400 label_block">Real estate transfer tax</label>
            <Box position="relative">
              <input
                type="text"
                className="w_100 c_input border_0"
                name="realEstateTax.value"
              />
              <span className="input-props">%</span>
            </Box>
          </Grid>
          <Grid item xs={12} sm={4}>
            <label className="f15w400 label_block">&nbsp;</label>
            <Box position="relative">
              <input
                type="text"
                className="w_100 c_input border_0"
                name="realEstateTax.unit"
              />
              <span className="input-props">€</span>
            </Box>
          </Grid>
          <Grid item xs={12} sm={4}>
            <label className="f15w400 label_block">
            furniture costs
            </label>
            <Box position="relative">
              <input
                type="text"
                className="w_100 c_input border_0"
                name="furnitureCosts"
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={4}>
            <label className="f15w400 label_block">
            Notary fee
            </label>
            <Box position="relative">
              <input
                type="text"
                className="w_100 c_input border_0"
                name="notaryFee.value"
              />
              <span className="input-props">%</span>
            </Box>
          </Grid>
          <Grid item xs={12} sm={4}>
            <label className="f15w400 label_block">&nbsp;</label>
            <Box position="relative">
              <input
                type="text"
                className="w_100 c_input border_0"
                name="notaryFee.unit"
              />
              <span className="input-props">€</span>
            </Box>
          </Grid>
          <Grid item xs={12} sm={4}>
            <label className="f15w400 label_block">Other costs</label>
            <Box position="relative">
              <input
                type="text"
                className="w_100 c_input border_0"
                name="OtherCosts"
              />
                            <span className="input-props">€</span>


            </Box>
          </Grid>
          <Grid item xs={12} sm={4}>
            <label className="f15w400 label_block">Brokerage fee</label>
            <Box position="relative">
              <input
                type="number"
                className="w_100 c_input border_0"
                name="brokerageFee.value"
              />
              <span className="input-props">%</span>

            </Box>
          </Grid>
          <Grid item xs={12} sm={4}>
            <label className="f15w400 label_block">&nbsp;</label>
            <Box position="relative">
              <input
                type="text"
                className="w_100 c_input border_0"
                name="brokerageFee.unit"
              />
              <span className="input-props">%</span>

            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <label className="f15w400 label_block">Sell ​​your property to be modernized</label>
            <Stack direction="row" alignItems="center" gap={3}>
              <label className="f15w400 label_block">
                <input
                  type="radio"
                  name="toModernize"
                  value="yes"
                  onChange={formik.handleChange}
                  style={{ marginRight: "5px" }}
                />{" "}
                Yes
              </label>
              <label className="f15w400 label_block">
                <input
                  type="radio"
                  name="toModernize"
                  value="no"
                  onChange={formik.handleChange}
                  style={{ marginRight: "5px" }}
                />{" "}
                No
              </label>
            </Stack>
          </Grid>
          {
            formik.values.toModernize === 'yes' && (
              <>
                <Grid item xs={12} sm={3}>
            <label className="f15w400 label_block">Modernization costs including personal contributions</label>
            <Box position="relative">
              <input
                type="text"
                className="w_100 c_input border_0"
                name="modernizeCost"
              />
              <span className="input-props">€</span>

            </Box>
          </Grid>
                <Grid item xs={12} sm={3}>
            <label className="f15w400 label_block">Renovation costs</label>
            <Box position="relative">
              <input
                type="text"
                className="w_100 c_input border_0"
                name="renovationCosts"
              />
              <span className="input-props">€</span>

            </Box>
          </Grid>
                <Grid item xs={12} sm={3}>
            <label className="f15w400 label_block">Personal contribution</label>
            <Box position="relative">
              <input
                type="text"
                className="w_100 c_input border_0"
                name="personalContribution"
              />
              <span className="input-props">kWh/m<sup>2</sup>a</span>

            </Box>
          </Grid>
              </>
            )
          }
          
          

          <Grid item xs={12}>
            <Divider sx={{ borderColor: "#000" }} />
          </Grid>
          <Grid item xs={12} sm={3}>
            <label className="f15w400 label_block">total cost</label>

            <Typography as="p" variant="sutitle1">
              €0
            </Typography>
          </Grid>
          <Grid item xs={12} sm={3}>
            <label className="f15w400 label_block">
              Of these, costs already paid
            </label>
            <Box position="relative">
              <input
                type="text"
                className="w_100 c_input border_0"
                name="paidOfTotal"
              />
              <span className="input-props">€</span>
            </Box>
          </Grid>
          <Grid item xs={12} sm={6} alignSelf="center" textAlign="right">
            <Button variant="text" size="small">
              Get an installment loan
            </Button>
          </Grid>
        </Grid>
      </Box>
    </>
  );
}

export default CostsPurchase;
