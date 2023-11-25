import React from 'react'
import { Grid, Stack, Typography, Box, Divider, IconButton } from "@mui/material";
import { Icon } from "@iconify/react";


function ParkingSpace({formik}) {

  const removeSpace = (key,index) => {
    let rwv = formik.values[key].filter((item,i)=> i !==index)
    formik.setFieldValue(`${key}`,rwv)
  }  

  return (
    <>

<>
              {formik.values.parkingSpace.length > 0 && (
                <Divider
                  sx={{
                    borderColor: "#000",
                    borderWidth: "1px",
                    marginTop: "8px",
                  }}
                />
              )}
              {formik.values.parkingSpace.map((p, i) => {
                return (
                  <>
                    <Stack direction="row" gap={"3rem"} key={i} m={3}>
                      <Box flexBasis={"20%"}>
                        <Typography as="p" variant="body1">
                          Parking space
                        </Typography>
                      </Box>
                      <Box>
                        <label className="f15w400 label_block">Rented?</label>
                        <Stack
                          direction="row"
                          gap={3}
                          alignItems="center"
                          mt={1}
                        >
                          <label className="f15w400">
                            <input
                              type="radio"
                              name={`parkingSpace[${i}].rented`}
                              value="yes"
                              onChange={formik.handleChange}
                            />{" "}
                            <span style={{ marginLeft: "6px" }}>Yes</span>
                          </label>

                          <label className="f15w400">
                            <input
                              type="radio"
                              name={`parkingSpace[${i}].rented`}
                              value="no"
                              onChange={formik.handleChange}
                            />{" "}
                            <span style={{ marginLeft: "6px" }}>No</span>
                          </label>
                        </Stack>
                      </Box>
                      <Box>
                        {p.rented === "yes" && (
                          <>
                            <label className="f15w400 label_block">
                              Amount
                            </label>
                            <input
                              name={`parkingSpace[${i}].amount`}
                              value={p.amount}
                              className="w_100 c_input border_0"
                            />
                          </>
                        )}
                      </Box>
                      <Box marginLeft="auto">
                        <IconButton onClick={()=>removeSpace('parkingSpace',i)}>
                        <Icon icon="carbon:trash-can" width={15} height={15} />
                        </IconButton>
                      </Box>
                    </Stack>
                  </>
                );
              })}
            </>

            <>
              {formik.values.carport.length > 0 && (
                <Divider
                  sx={{
                    borderColor: "#000",
                    borderWidth: "1px",
                    marginTop: "8px",
                  }}
                />
              )}
              {formik.values.carport.map((p, i) => {
                return (
                  <>
                    <Stack direction="row" gap={"3rem"} key={i} m={3}>
                      <Box flexBasis={"20%"}>
                        <Typography as="p" variant="body1">
                          Carport
                        </Typography>
                      </Box>
                      <Box>
                        <label className="f15w400 label_block">Rented?</label>
                        <Stack
                          direction="row"
                          gap={3}
                          alignItems="center"
                          mt={1}
                        >
                          <label className="f15w400">
                            <input
                              type="radio"
                              name={`carport[${i}].rented`}
                              value="yes"
                              onChange={formik.handleChange}
                            />{" "}
                            <span style={{ marginLeft: "6px" }}>Yes</span>
                          </label>

                          <label className="f15w400">
                            <input
                              type="radio"
                              name={`carport[${i}].rented`}
                              value="no"
                              onChange={formik.handleChange}
                            />{" "}
                            <span style={{ marginLeft: "6px" }}>No</span>
                          </label>
                        </Stack>
                      </Box>
                      <Box>
                        {p.rented === "yes" && (
                          <>
                            <label className="f15w400 label_block">
                              Amount
                            </label>
                            <input
                              name={`carport[${i}].amount`}
                              value={p.amount}
                              className="w_100 c_input border_0"
                            />
                          </>
                        )}
                      </Box>
                      <Box marginLeft="auto">
                        <IconButton onClick={()=>removeSpace('carport',i)}>
                        <Icon icon="carbon:trash-can" width={15} height={15} />
                        </IconButton>
                      </Box>
                    </Stack>
                  </>
                );
              })}
            </>

            <>
              {formik.values.garage.length > 0 && (
                <Divider
                  sx={{
                    borderColor: "#000",
                    borderWidth: "1px",
                    marginTop: "8px",
                  }}
                />
              )}
              {formik.values.garage.map((p, i) => {
                return (
                  <>
                    <Stack direction="row" gap={"3rem"} key={i} m={3}>
                      <Box flexBasis={"20%"}>
                        <Typography as="p" variant="body1">
                          Garage
                        </Typography>
                      </Box>
                      <Box>
                        <label className="f15w400 label_block">Rented?</label>
                        <Stack
                          direction="row"
                          gap={3}
                          alignItems="center"
                          mt={1}
                        >
                          <label className="f15w400">
                            <input
                              type="radio"
                              name={`garage[${i}].rented`}
                              value="yes"
                              onChange={formik.handleChange}
                            />{" "}
                            <span style={{ marginLeft: "6px" }}>Yes</span>
                          </label>

                          <label className="f15w400">
                            <input
                              type="radio"
                              name={`garage[${i}].rented`}
                              value="no"
                              onChange={formik.handleChange}
                            />{" "}
                            <span style={{ marginLeft: "6px" }}>No</span>
                          </label>
                        </Stack>
                      </Box>
                      <Box>
                        {p.rented === "yes" && (
                          <>
                            <label className="f15w400 label_block">
                              Amount
                            </label>
                            <input
                              name={`garage[${i}].amount`}
                              value={p.amount}
                              className="w_100 c_input border_0"
                            />
                          </>
                        )}
                      </Box>
                      <Box marginLeft="auto">
                        <IconButton onClick={()=>removeSpace('garage',i)}>
                        <Icon icon="carbon:trash-can" width={15} height={15} />
                        </IconButton>
                      </Box>
                    </Stack>
                  </>
                );
              })}
            </>

            <>
              {formik.values.doubleGarage.length > 0 && (
                <Divider
                  sx={{
                    borderColor: "#000",
                    borderWidth: "1px",
                    marginTop: "8px",
                  }}
                />
              )}
              {formik.values.doubleGarage.map((p, i) => {
                return (
                  <>
                    <Stack direction="row" gap={"3rem"} key={i} m={3}>
                      <Box flexBasis={"20%"}>
                        <Typography as="p" variant="body1">
                          Double garage
                        </Typography>
                      </Box>
                      <Box>
                        <label className="f15w400 label_block">Rented?</label>
                        <Stack
                          direction="row"
                          gap={3}
                          alignItems="center"
                          mt={1}
                        >
                          <label className="f15w400">
                            <input
                              type="radio"
                              name={`doubleGarage[${i}].rented`}
                              value="yes"
                              onChange={formik.handleChange}
                            />{" "}
                            <span style={{ marginLeft: "6px" }}>Yes</span>
                          </label>

                          <label className="f15w400">
                            <input
                              type="radio"
                              name={`doubleGarage[${i}].rented`}
                              value="no"
                              onChange={formik.handleChange}
                            />{" "}
                            <span style={{ marginLeft: "6px" }}>No</span>
                          </label>
                        </Stack>
                      </Box>
                      <Box>
                        {p.rented === "yes" && (
                          <>
                            <label className="f15w400 label_block">
                              Amount
                            </label>
                            <input
                              name={`doubleGarage[${i}].amount`}
                              value={p.amount}
                              className="w_100 c_input border_0"
                            />
                          </>
                        )}
                      </Box>
                      <Box marginLeft="auto">
                        <IconButton onClick={()=>removeSpace('doubleGarage',i)}>
                        <Icon icon="carbon:trash-can" width={15} height={15} />
                        </IconButton>
                      </Box>
                    </Stack>
                  </>
                );
              })}
            </>

            <>
              {formik.values.basementGarage.length > 0 && (
                <Divider
                  sx={{
                    borderColor: "#000",
                    borderWidth: "1px",
                    marginTop: "8px",
                  }}
                />
              )}
              {formik.values.basementGarage.map((p, i) => {
                return (
                  <>
                    <Stack direction="row" gap={"3rem"} key={i} m={3}>
                      <Box flexBasis={"20%"}>
                        <Typography as="p" variant="body1">
                          Basement garage
                        </Typography>
                      </Box>
                      <Box>
                        <label className="f15w400 label_block">Rented?</label>
                        <Stack
                          direction="row"
                          gap={3}
                          alignItems="center"
                          mt={1}
                        >
                          <label className="f15w400">
                            <input
                              type="radio"
                              name={`basementGarage[${i}].rented`}
                              value="yes"
                              onChange={formik.handleChange}
                            />{" "}
                            <span style={{ marginLeft: "6px" }}>Yes</span>
                          </label>

                          <label className="f15w400">
                            <input
                              type="radio"
                              name={`basementGarage[${i}].rented`}
                              value="no"
                              onChange={formik.handleChange}
                            />{" "}
                            <span style={{ marginLeft: "6px" }}>No</span>
                          </label>
                        </Stack>
                      </Box>
                      <Box>
                        {p.rented === "yes" && (
                          <>
                            <label className="f15w400 label_block">
                              Amount
                            </label>
                            <input
                              name={`basementGarage[${i}].amount`}
                              value={p.amount}
                              className="w_100 c_input border_0"
                            />
                          </>
                        )}
                      </Box>
                      <Box marginLeft="auto">
                        <IconButton onClick={()=>removeSpace('basementGarage',i)}>
                        <Icon icon="carbon:trash-can" width={15} height={15} />
                        </IconButton>
                      </Box>
                    </Stack>
                  </>
                );
              })}
            </>

            <>
              {formik.values.undergroundParkingSpace.length > 0 && (
                <Divider
                  sx={{
                    borderColor: "#000",
                    borderWidth: "1px",
                    marginTop: "8px",
                  }}
                />
              )}
              {formik.values.undergroundParkingSpace.map((p, i) => {
                return (
                  <>
                    <Stack direction="row" gap={"3rem"} key={i} m={3}>
                      <Box flexBasis={"20%"}>
                        <Typography as="p" variant="body1">
                          Underground Parking Space
                        </Typography>
                      </Box>
                      <Box>
                        <label className="f15w400 label_block">Rented?</label>
                        <Stack
                          direction="row"
                          gap={3}
                          alignItems="center"
                          mt={1}
                        >
                          <label className="f15w400">
                            <input
                              type="radio"
                              name={`undergroundParkingSpace[${i}].rented`}
                              value="yes"
                              onChange={formik.handleChange}
                            />{" "}
                            <span style={{ marginLeft: "6px" }}>Yes</span>
                          </label>

                          <label className="f15w400">
                            <input
                              type="radio"
                              name={`undergroundParkingSpace[${i}].rented`}
                              value="no"
                              onChange={formik.handleChange}
                            />{" "}
                            <span style={{ marginLeft: "6px" }}>No</span>
                          </label>
                        </Stack>
                      </Box>
                      <Box>
                        {p.rented === "yes" && (
                          <>
                            <label className="f15w400 label_block">
                              Amount
                            </label>
                            <input
                              name={`undergroundParkingSpace[${i}].amount`}
                              value={p.amount}
                              className="w_100 c_input border_0"
                            />
                          </>
                        )}
                      </Box>
                      <Box marginLeft="auto">
                        <IconButton onClick={()=>removeSpace('undergroundParkingSpace',i)}>
                        <Icon icon="carbon:trash-can" width={15} height={15} />
                        </IconButton>
                      </Box>
                    </Stack>
                  </>
                );
              })}
            </>
    </>
  )
}

export default ParkingSpace