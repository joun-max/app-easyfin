import React, { useState } from "react";
import {
  Grid,
  Stack,
  Typography,
  Box,
  Divider,
  IconButton,
  Button,
} from "@mui/material";
import { Icon } from "@iconify/react";

function LandRegistration({ formik }) {
  const [rightCapture, setRightCapture] = useState(false);
  const captureParcel = () => {
    let index = formik.values.landRegistration.parcel.length;
    let obj = {
      hallway: "",
      parcel: "",
      porportion: "",
      totally: "",
      sizeOfParcel: "",
    };
    formik.setFieldValue(`landRegistration.parcel[${index}]`, obj);
  };

  const removeParcel = (i) => {
    let rmv = formik.values.landRegistration.parcel.filter(
      (item, index) => index !== i
    );
    formik.setFieldValue("landRegistration.parcel", rmv);
  };

  return (
    <>
      <Box mt={2}>
        <Typography as="h4" variant="body2" fontSize={"15px"}>
          <span style={{ fontWeight: 600 }}>Land register details:</span>
        </Typography>
      </Box>
      <Box className="bg_main applicant_form" mt={2} p={3}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={4}>
            <label className="f15w400 label_block">
              Land register of (place)
            </label>
            <input
              name={`landRegistration.landRegister`}
              value={formik.values.landRegistration.landRegister}
              className="w_100 c_input border_0"
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <label className="f15w400 label_block">
              Sheet (Band: optional)
            </label>
            <input
              name={`landRegistration.sheet`}
              value={formik.values.landRegistration.sheet}
              className="w_100 c_input border_0"
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <label className="f15w400 label_block">District Court</label>
            <input
              name={`landRegistration.districtCourt`}
              value={formik.values.landRegistration.districtCourt}
              className="w_100 c_input border_0"
            />
          </Grid>
        </Grid>
        <Box mt={5}>
          <Typography as="h4" variant="body1">
            <span style={{ fontWeight: 600 }}>Parcels: </span>Which parcels are
            available?
          </Typography>

          <Stack
            direction="row"
            alignItems="center"
            gap={2}
            mt={2}
            sx={{ cursor: "pointer" }}
            onClick={() => captureParcel()}
          >
            <Box>
              <Icon
                icon="typcn:plus"
                className="plus_icon"
                width={15}
                height={15}
              />
            </Box>
            <Box>
              <Typography as="p" color="primary.main" variant="body1">
                Capture another parcel
              </Typography>
            </Box>
          </Stack>
          <Box mt={2}>
            {formik.values.landRegistration.parcel.map((l, i) => {
              return (
                <Stack
                  direction="row"
                  gap={2}
                  alignItems="center"
                  key={i}
                  mt={2}
                >
                  <Box flexBasis={"10%"}>
                    <label className="f15w400 label_block">Hallway</label>
                    <input
                      type="text"
                      className="w_100 c_input border_0"
                      name={`landRegistration.parcel[${i}].hallway`}
                    />
                  </Box>
                  <Box flexBasis={"10%"}>
                    <label className="f15w400 label_block">Parcel</label>
                    <input
                      type="text"
                      className="w_100 c_input border_0"
                      name={`landRegistration.parcel[${i}].parcel`}
                    />
                  </Box>
                  <Box flexBasis={"10%"}>
                    <label className="f15w400 label_block">
                      Share of parcel
                    </label>
                    <input
                      type="text"
                      className="w_100 c_input border_0"
                      name={`landRegistration.parcel[${i}].porportion`}
                    />
                  </Box>
                  <Box>
                    <label className="f15w400 label_block">&nbsp;</label>
                    <label
                      className="f15w400 label_block"
                      style={{ fontSize: "14px", marginTop: "6px" }}
                    >
                      /
                    </label>
                  </Box>
                  <Box flexBasis={"10%"}>
                    <label className="f15w400 label_block">total</label>
                    <input
                      type="text"
                      className="w_100 c_input border_0"
                      name={`landRegistration.parcel[${i}].totally`}
                    />
                  </Box>
                  <Box flexBasis={"10%"}>
                    <label className="f15w400 label_block">
                      Size of parcel
                    </label>
                    <Box position="relative">
                      <input
                        type="text"
                        className="w_100 c_input border_0"
                        name={`landRegistration.parcel[${i}].sizeOfParcel`}
                      />
                      <span className="input-props">
                        m<sup>2</sup>
                      </span>
                    </Box>
                  </Box>
                  <Box marginLeft="auto">
                    <IconButton
                      sx={{ padding: 0 }}
                      onClick={() => removeParcel(i)}
                    >
                      <Icon icon="carbon:trash-can" width={15} height={15} />
                    </IconButton>
                  </Box>
                </Stack>
              );
            })}
          </Box>
        </Box>

        <Box mt={5}>
          <Typography as="h4" variant="body1">
            <span style={{ fontWeight: 600 }}>
              Rights available in Department II?:{" "}
            </span>
          </Typography>
          <Stack direction="row" alignItems="center" mt={1} gap={3}>
            <Box>
              {!rightCapture && (
                <Typography as="p" variant="subtitl1">
                  No rights available{" "}
                </Typography>
              )}
            </Box>
            <Box>
              {!rightCapture && (
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => setRightCapture(true)}
                >
                  Capture
                </Button>
              )}
            </Box>
            <Box marginLeft="auto">
              {rightCapture && (
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => setRightCapture(false)}
                >
                  No rights available
                </Button>
              )}
            </Box>
          </Stack>
          {rightCapture && (
            <Grid container columnSpacing={2}>
              <Grid item xs={12} sm={3}>
                <label className="f15w400 label_block">Amount</label>
                <Box position="relative">
                  <input
                    type="text"
                    className="w_100 c_input border_0"
                    name={`landRegistration.rightsDepartment2Entry.amount`}
                    value={
                      formik.values.landRegistration.rightsDepartment2Entry
                        .amount
                    }
                    onChange={formik.handleChange}
                  />
                  <span className="input-props">€</span>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6}>
                <label className="f15w400 label_block">Description</label>

                <input
                  type="text"
                  className="w_100 c_input border_0"
                  value={
                    formik.values.landRegistration.rightsDepartment2Entry
                      .description
                  }
                  name={`landRegistration.rightsDepartment2Entry.description`}
                />
              </Grid>
            </Grid>
          )}
          <Grid container columnSpacing={2}>
            <Grid item xs={12} sm={6}>
            <label className="f15w400 label_block">
              Further comments on land register
            </label>

            <textarea
              type="text"
              className="w_100 c_input border_0"
              value={
                formik.values.landRegistration.rightsDepartment2Entry.comment
              }
              name={`landRegistration.rightsDepartment2Entry.comment`}
            ></textarea>
            </Grid>
          </Grid>
        </Box>
      </Box>
    </>
  );
}

export default LandRegistration;
