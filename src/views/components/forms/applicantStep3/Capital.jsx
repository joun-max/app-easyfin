import { Stack, Box } from "@mui/material";
import React from "react";

function Capital({ formik }) {
  return (
    <>
      <Stack direction="row" justifyContent="space-between">
        <Box>Capital to be raised</Box>
        <Box>Capital to be raised: 0 €</Box>
      </Stack>
      <Box className="bg_main applicant_form">
        <Stack direction="row" alignItems="center" gap={4}>
            <Box flexBasis="20%">
            <Stack direction="row" alignItems="center" gap={3}>
              <label className="f15w400 label_block">
                <input
                  type="radio"
                  name="CapitalToBeRaised"
                  value="yes"
                  onChange={formik.handleChange}
                  style={{ marginRight: "5px" }}
                />{" "}
                Yes
              </label>
              <label className="f15w400 label_block">
                <input
                  type="radio"
                  name="CapitalToBeRaised"
                  value="no"
                  onChange={formik.handleChange}
                  style={{ marginRight: "5px" }}
                />{" "}
                No
              </label>
            </Stack>
            </Box>
            <Box flexBasis={"15%"}>
                {formik.values.CapitalToBeRaised==="yes" && (
                    <>
                      <label className="f15w400 label_block">Amount</label>
                        <Box position='relative'>
                            <input
                                type='number'
                                className='w_100 c_input border_0'
                                name='amount'
                            />
                            <span className='input-props'>€</span>
                        </Box>
                    </>
                )}
              

            </Box>

        </Stack>
      </Box>

    </>
  );
}

export default Capital;
