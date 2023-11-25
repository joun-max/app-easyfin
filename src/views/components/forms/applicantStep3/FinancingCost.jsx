import { Stack, Box } from "@mui/material";
import React from "react";

function FinancingCost({ formik }) {
  return (
    <>
      <Stack direction="row" justifyContent="space-between">
        <Box>Financing cost</Box>
        <Box>Consulting fee: 0 €</Box>
      </Stack>
      <Box className="bg_main applicant_form">
        <Stack direction="row" alignItems="center" gap={4}>
          <Box>
            <label className="label_block f15w400">Consulting fee</label>
            <Box position="relative">
              <input
                type="text"
                className="w_100 c_input border_0"
                name="consultingFee"
                value={formik.values.consultingFee}
                onChange={formik.handleChange}
              />
              <span className="input-props">€</span>
            </Box>
          </Box>
        </Stack>
      </Box>
    </>
  );
}

export default FinancingCost;
