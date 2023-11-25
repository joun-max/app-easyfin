import React from "react";
import { Box, Button, Divider, Grid, Stack, Typography } from "@mui/material";

function CostsNewBuilding({ formik }) {
  return (
    <>
      <Stack direction="row" justifyContent="space-between">
        <Box>Cost</Box>
        <Box>Cost: 0 €</Box>
      </Stack>
      <Box className="bg_main applicant_form">
        <Grid container spacing={5}>
          <Grid item xs={12} sm={3}>
            <label className="f15w400">Property purchase cost</label>
            <Box position="relative">
              <input
                type="text"
                className="w_100 c_input border_0"
                name="propertyPurchaseCost"
              />
              <span className="input-props">€</span>
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <label className="f15w400 label_block">&nbsp;</label>
            <label className="f15w400">
              <input type="checkbox" name="alreadyPaid" /> Already paid
            </label>
          </Grid>
          <Grid item xs={12} sm={3}>
            <label className="f15w400 label_block">Development cost</label>
            <Box position="relative">
              <input
                type="text"
                className="w_100 c_input border_0"
                name="propertyPurchaseCost"
              />
              <span className="input-props">€</span>
            </Box>
          </Grid>
          <Grid item xs={{ display: { xs: "none" } }} sm={3}>
            &nbsp;
          </Grid>
          <Grid item xs={12} sm={3}>
            <label className="f15w400 label_block">Manufacturing cost</label>
            <Box position="relative">
              <input
                type="text"
                className="w_100 c_input border_0"
                name="manufacturingCost"
              />
              <span className="input-props">€</span>
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <label className="f15w400 label_block">
              Number of partial payments
            </label>
            <Box position="relative">
              <input
                type="text"
                className="w_100 c_input border_0"
                name="partialPayments"
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <label className="f15w400 label_block">
              Real estate transfer tax
            </label>
            <Box position="relative">
              <input
                type="text"
                className="w_100 c_input border_0"
                name="partialPayments"
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <label className="f15w400 label_block">&nbsp;</label>
            <Box position="relative">
              <input
                type="text"
                className="w_100 c_input border_0"
                name="partialPaymentsApi"
              />
              <span className="input-props">€</span>
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <label className="f15w400 label_block">Furniture Costs</label>
            <Box position="relative">
              <input
                type="text"
                className="w_100 c_input border_0"
                name="furnitureCosts"
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <label className="f15w400 label_block">Outdoor facilities</label>
            <Box position="relative">
              <input
                type="text"
                className="w_100 c_input border_0"
                name="outdoorFacilities"
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <label className="f15w400 label_block">Notary fees</label>
            <Box position="relative">
              <input
                type="text"
                className="w_100 c_input border_0"
                name="notaryFees"
              />
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <label className="f15w400 label_block">&nbsp;</label>
            <Box position="relative">
              <input
                type="text"
                className="w_100 c_input border_0"
                name="notaryFees"
              />
              <span className="input-props">€</span>
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <label className="f15w400 label_block">Other costs</label>
            <Box position="relative">
              <input
                type="text"
                className="w_100 c_input border_0"
                name="otherCosts"
              />
              <span className="input-props">€</span>
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <label className="f15w400 label_block">
              Additional construnction costs
            </label>
            <Box position="relative">
              <input
                type="text"
                className="w_100 c_input border_0"
                name="additionalConstrctionCosts"
              />
              <span className="input-props">€</span>
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <label className="f15w400 label_block">Brokerage cost</label>
            <Box position="relative">
              <input
                type="text"
                className="w_100 c_input border_0"
                name="brokerageCost"
              />
              <span className="input-props">€</span>
            </Box>
          </Grid>
          <Grid item xs={12} sm={3}>
            <label className="f15w400 label_block">&nbsp;</label>
            <Box position="relative">
              <input
                type="text"
                className="w_100 c_input border_0"
                name="brokerageCostApi"
              />
              <span className="input-props">€</span>
            </Box>
          </Grid>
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

export default CostsNewBuilding;
