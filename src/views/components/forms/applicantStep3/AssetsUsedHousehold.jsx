import { Box, Divider, IconButton, Stack, Typography } from "@mui/material";
import React from "react";
import { Icon } from "@iconify/react";

function AssetsUsedHousehold({ formik }) {
  return (
    <>
      <Stack direction="row" alignItems="center" gap={5}>
        <Box>Assets to be used Household 1: Mustermann</Box>
        <Box marginLeft="auto">Assigned assets: 0 €</Box>
        <Box>Assets used: 0 €</Box>
      </Stack>
      <Box className="bg_main applicant_form" mt={1}>
        <Stack
          direction="row"
          alignItems="center"
          gap={2}
          sx={{ cursor: "pointer" }}
          onClick={() => addToFieldArray("parkingSpace")}
        >
          <Box>
            <Icon
              icon="typcn:plus"
              className="plus_icon"
              width={12}
              height={12}
            />
          </Box>
          <Box>
            <Typography as="p" color="primary.main" variant="subtitle1">
              Building savings contract
            </Typography>
          </Box>
        </Stack>

        <Divider sx={{ borderColor: "#fff", margin: "12px 0" }} />
        <Stack
          direction="row"
          alignItems="start"
        //   justifyContent="space-between"
          gap={5}
        >
          <Box  flexBasis={"20%"}>
            <Typography as="p" variant="subtitle1" fontWeight={600}>
              Life/pension insurance
            </Typography>
          </Box>
          <Box flexBasis={"10%"}>
            <label className="f15w400 label_block">Value</label>
            <Box position="relative">
              <input
                type="number"
                className="w_100 c_input border_0"
                name="value"
                value={formik.values.value}
                onChange={formik.handleChange}
              />
              <span className="input-props">€</span>
            </Box>
          </Box>
          <Box  flexBasis={"30%"}>
            <label className="f15w400 label_block">
              How should the assets be used?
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
                  value="dissolve"
                  name="howAssetsUsed"
                  onChange={formik.handleChange}
                  style={{ margiRight: "5px" }}
                />
                <span> Dissolve</span>
              </label>
              <label className="f15w400 label_block">
                <input
                  type="radio"
                  value="assign repayment"
                  name="howAssetsUsed"
                  onChange={formik.handleChange}
                  style={{ marginRight: "5px" }}
                />
                <span>Assign/substitue repayment</span>
              </label>
            </Stack>
          </Box>
          <Box  flexBasis={"15%"}>
            <label className="f15w400 label_block">
              Maximum amount to be used
            </label>
            <Box position="relative">
              <input
                type="number"
                className="w_100 c_input border_0"
                name="maxAmount"
                value={formik.values.maxAmount}
                onChange={formik.handleChange}
              />
              <span className="input-props">€</span>
            </Box>
          </Box>
          <Box marginLeft="auto">
            <IconButton>
              <Icon icon="carbon:trash-can" width={15} height={15} />
            </IconButton>
          </Box>
        </Stack>
        <Divider sx={{ borderColor: "#fff", margin: "12px 0" }} />
        <Stack
          direction="row"
          alignItems="start"
        //   justifyContent="space-between"
          gap={5}
        >
          <Box flexBasis={"20%"}>
            <Typography as="p" variant="subtitle1" fontWeight={600}>
            Bank and savings balances
            </Typography>
          </Box>
          <Box flexBasis={"10%"}>
            <label className="f15w400 label_block">Value</label>
            <Box position="relative">
              <input
                type="number"
                className="w_100 c_input border_0"
                name="value"
                value={formik.values.value}
                onChange={formik.handleChange}
              />
              <span className="input-props">€</span>
            </Box>
          </Box>
          <Box flexBasis={"30%"}>
            <label className="f15w400 label_block">
              How should the assets be used?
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
                  value="dissolve"
                  name="howAssetsUsed"
                  onChange={formik.handleChange}
                  style={{ margiRight: "5px" }}
                />
                <span> Dissolve</span>
              </label>
             
            </Stack>
          </Box>
          <Box  flexBasis={"15%"}>
            <label className="f15w400 label_block">
              Maximum amount to be used
            </label>
            <Box position="relative">
              <input
                type="number"
                className="w_100 c_input border_0"
                name="maxAmount"
                value={formik.values.maxAmount}
                onChange={formik.handleChange}
              />
              <span className="input-props">€</span>
            </Box>
          </Box>
          <Box marginLeft="auto">
            <IconButton>
              <Icon icon="carbon:trash-can" width={15} height={15} />
            </IconButton>
          </Box>
        </Stack>
      </Box>


    </>
  );
}

export default AssetsUsedHousehold;
