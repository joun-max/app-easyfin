import { Stack, Box, Typography,IconButton } from "@mui/material";
import React from "react";
import { Icon } from "@iconify/react";


function PropertyUsedHousehold({formik}) {
  return (
    <>
      <Stack direction="row" alignItems="center" gap={5}>
        <Box>Properties to be used Household 1: Mustermann</Box>
        <Box marginLeft="auto">Real estate sales: 0 €</Box>
        <Box>Additional security: 0 €</Box>
      </Stack>
      <Box className="bg_main applicant_form">
      <Stack
          direction="row"
          alignItems="start"
        //   justifyContent="space-between"
          gap={5}
        >
          <Box  flexBasis={"20%"}>
            <Typography as="p" variant="subtitle1" fontWeight={600}>
            Mortgage charge: 0€
            </Typography>
          </Box>
          <Box flexBasis={"10%"}>
            <label className="f15w400 label_block">Market value</label>
            <Box position="relative">
              <input
                type="number"
                className="w_100 c_input border_0"
                name="marketValues"
                value={formik.values.value}
                onChange={formik.handleChange}
              />
              <span className="input-props">€</span>
            </Box>
          </Box>
          <Box  flexBasis={"30%"}>
            <label className="f15w400 label_block">
              How should the property be used?
            </label>
            <Stack direction="row" gap={3} alignItems="center">
              <label className="f15w400 label_block">
                <input
                  type="radio"
                  value="not at all"
                  name="howAssetsUsed"
                  onChange={formik.handleChange}
                  style={{ marginRight: "5px" }}
                />
                <span>Not at all</span>
              </label>
              <label className="f15w400 label_block">
                <input
                  type="radio"
                  value="sell"
                  name="howAssetsUsed"
                  onChange={formik.handleChange}
                  style={{ margiRight: "5px" }}
                />
                <span> Sell</span>
              </label>
              <label className="f15w400 label_block">
                <input
                  type="radio"
                  value="assign repayment"
                  name="additionalSecurity"
                  onChange={formik.handleChange}
                  style={{ marginRight: "5px" }}
                />
                <span>As additional security</span>
              </label>
            </Stack>
          </Box>
        
        </Stack>
      </Box>
    </>
  );
}

export default PropertyUsedHousehold;
