import { Stack, Box } from "@mui/material";
import React from "react";

function FinancingCost({ formik }) {
  return (
    <>
     
      <Stack direction="row" justifyContent="space-between">
        <Box>Personal contributions</Box>
        <Box>Planned personal contributions: €0</Box>
      </Stack>
      <Box className="bg_main applicant_form">
        <Stack direction="row" alignItems="center" gap={4}>
          <Box>
            <label className="label_block f15w400">
              Is work done in-house?
            </label>
            <Stack direction="row" alignItems="center" gap={3}>
              <label className="f15w400 label_block">
                <input
                  type="radio"
                  name="insterestRateFixed"
                  value="yes"
                  onChange={formik.handleChange}
                  style={{ marginRight: "5px" }}
                />{" "}
                Yes
              </label>
              <label className="f15w400 label_block">
                <input
                  type="radio"
                  name="insterestRateFixed"
                  value="no"
                  onChange={formik.handleChange}
                  style={{ marginRight: "5px" }}
                />{" "}
                No
              </label>
            </Stack>
          </Box>
        </Stack>
      </Box>
    </>
  );
}

export default FinancingCost;
