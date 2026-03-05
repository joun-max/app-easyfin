import {
  Box,
  CircularProgress,
  FormControl,
  FormGroup,
  FormHelperText,
  Grid,
  IconButton,
  MenuItem,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import React, { useState } from "react";
import { Controller } from "react-hook-form";
import { CsFormLabel, CsSelect, CsTextField } from '@/@core/components/styledComponents';
import FileUploader from "@/views/components/FileUploader";
import { Icon } from "@iconify/react";
import FormError from "../../components/FormError";
// import { ApiOnboarding } from "@/services/api/ApiOnboarding";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import Translations from '@/layouts/components/Translations';
// import { DocumentsApi } from "@/services/api/DocumentsApi";

function Provisions({
  item,
  index,
  remove,
  control,
  errors,
  check,
  userId,
  removeProvisionImage,
}) {
  const [uploadState, setUploadState] = useState(false);
  const { partnerOnboarding, setPartnerOnboarding } = useAuth();
  const provisionImage = partnerOnboarding.provisionImage;
  const fileMaxSize = 25 * 1024 * 1024;
   const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/jpg",
    "image/webp",
    "application/pdf",
  ];
  const maxSizeInMB = 25;
  const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
  // const uploadProvisionFile = async (name, e) => {
  
  //   try {
  //     const file = e.target.files[0];

  //     if (file.size > fileMaxSize) {
  //       toast.error("File size is too large");
  //       return;
  //     }
  //     if (
  //       file.type !== "image/png" &&
  //       file.type !== "image/jpg" &&
  //       file.type !== "image/jpeg" &&
  //       file.type !== "application/pdf"
  //     ) {
  //       toast.error("File type not accepted (only png,jpg,jpeg,pdf,doc,docx)");
  //       return;
  //     }
  //     setUploadState(true);
  //     if (file.size > maxSizeInBytes) {
  //       toast.error(`Dateigröße überschreitet ${maxSizeInMB} MB.`);
  //       return;
  //     }
  //     if (!allowedTypes.includes(file.type)) {
  //       toast.error(
  //         "Ungültiger Dateityp. Nur JPEG-, PNG- und jpg-Dateien sind zulässig.",
  //       );
  //       return;
  //     }

  //     let contentType = file?.type;
  //     let type = "PROVISION_DOC";

  //     let resUrl = await DocumentsApi.generateSignedUrl({
  //       contentType,
  //       type,
  //     });

  //     if (resUrl && resUrl.success && resUrl?.data) {
  //       let upload = await DocumentsApi.uploadViaSignedUrl({
  //         file: file,
  //         contentType: contentType,
  //         url: resUrl?.data?.signedUrl,
  //       });

  //       if (upload && upload?.status === 200) {
  //         let res = await ApiOnboarding.povisionImage(userId, {
  //           name: file.name,
  //           fileSize: file.size,
  //           fileType: file?.type,
  //           path: resUrl?.data?.key,
  //         });
  //         if (res && res?.success) {
  //           setPartnerOnboarding({
  //             ...partnerOnboarding,
  //             provisionImage: {
  //               ...partnerOnboarding.provisionImage,
  //               [name]: res.data.file,
  //             },
  //           });
  //           setUploadState(false);
  //         } else {
  //           toast.error("Failed to save media");
  //         }
  //       } else {
  //         toast.error("Failed to upload document");
  //       }
  //     } else {
  //       toast.error("Failed to get aws signed URL");
  //     }
  //   } catch (error) {
  //     setUploadState(false);
  //   } finally {
  //     setUploadState(false);
  //   }
  // };

  return (
    <>
      <Grid container spacing={3}>
        <Grid item xs={12} sm={3}>
          <CsFormLabel className="required">
            <Translations text="bank" />
          </CsFormLabel>

          <FormControl
            fullWidth
            error={
              errors &&
              errors.workingFinAgent &&
              errors.workingFinAgent[index]?.providerName
            }
          >
            <Controller
              name={`workingFinAgent.${index}.providerName`}
              control={control}
              render={({ field: { value, onChange, onBlur } }) => (
                <CsSelect
                  displayEmpty
                  onChange={(e) => {
                    onChange(e.target.value);
                    // check(e, index);
                  }}
                  value={value}
                  renderValue={(selected) => {
                    if (selected === "") {
                      return (
                        <>
                          <Translations text="select_bank" />
                        </>
                      );
                    }

                    return selected;
                  }}
                >
                  <MenuItem value="DSL Bank">DSL Bank</MenuItem>
                  <MenuItem value="ING">ING</MenuItem>
                  <MenuItem value="Commerzbank">Commerzbank</MenuItem>
                  <MenuItem value="Allianz">Allianz</MenuItem>
                  <MenuItem value="DKB">DKB</MenuItem>
                  <MenuItem value="MHB">MHB</MenuItem>
                  <MenuItem value="Wustenrot">Wüstenrot</MenuItem>
                  <MenuItem value="BHW">BHW</MenuItem>
                  <MenuItem value="SignalIduna">SignalIduna</MenuItem>
                  <MenuItem value="BKM">BKM</MenuItem>
                  <MenuItem value="Alte leipziger">Alte leipziger</MenuItem>
                  <MenuItem value="BBBank">BBBank</MenuItem>
                  <MenuItem value="Deutsche Bank">Deutsche Bank</MenuItem>
                  <MenuItem value="Qlick">Qlick</MenuItem>
                  <MenuItem value="BNP Paribas">BNP Paribas</MenuItem>
                </CsSelect>
              )}
            />
            {errors &&
              errors.workingFinAgent &&
              errors.workingFinAgent[index]?.providerName && (
                <FormHelperText>
                  {errors.workingFinAgent[index]?.providerName.message}
                </FormHelperText>
              )}
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={2}>
          <FormGroup>
            <CsFormLabel className="required">
              <Translations text="Wish_in" />
            </CsFormLabel>
            <Controller
              name={`workingFinAgent.${index}.currentProvision`}
              control={control}
              render={({ field: { value, onChange, onBlur } }) => (
                <CsTextField
                  type="number"
                  value={value}
                  onChange={onChange}
                  onBlur={onBlur}
                  error={
                    errors &&
                    errors.workingFinAgent &&
                    errors.workingFinAgent[index]?.currentProvision
                  }
                  helperText={
                    errors &&
                    errors.workingFinAgent &&
                    errors.workingFinAgent[index]?.currentProvision &&
                    errors.workingFinAgent[index]?.currentProvision.message
                  }
                />
              )}
            />
          </FormGroup>
          <FormError
            errors={errors}
            name={`workingFinAgent.${index}.currentProvision`}
          />
        </Grid>
        <Grid item xs={12} sm={2}>
          <FormControl fullWidth>
            <CsFormLabel className="required">
              <Translations text="Current_situation_in" />
            </CsFormLabel>
            <Controller
              name={`workingFinAgent.${index}.expectations`}
              control={control}
              render={({ field: { value, onChange, onBlur } }) => (
                <CsTextField
                  type="number"
                  value={value}
                  onChange={onChange}
                  onBlur={onBlur}
                  error={
                    errors &&
                    errors.workingFinAgent &&
                    errors.workingFinAgent[index]?.expectations
                  }
                  helperText={
                    errors &&
                    errors.workingFinAgent &&
                    errors.workingFinAgent[index]?.expectations &&
                    errors.workingFinAgent[index]?.expectations.message
                  }
                />
              )}
            />
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={4}>
          <CsFormLabel className="required">
            Provision document
            <Tooltip
              title={<Translations text="Current_situation_in_tooltip" />}
              placement="top"
            >
              <Box as="label" ml={1} alignSelf="center">
                <Icon icon="fluent:info-16-regular" color="blue" />
              </Box>
            </Tooltip>
          </CsFormLabel>
          <FormControl
            fullWidth
            error={
              errors &&
              errors.workingFinAgent &&
              errors.workingFinAgent[index]?.currentProvisionProof
            }
          >
            <Controller
              name={`workingFinAgent.${index}.currentProvisionProof`}
              control={control}
              render={({ field: { value, onChange, onBlur } }) => (
                <>
                  {uploadState ? (
                    <Stack direction="row" gap={3} alignItems="center">
                      <CircularProgress size="1rem" />
                      <Typography as="p" fontSize="14px">
                        Uploading
                      </Typography>
                    </Stack>
                  ) : provisionImage[index]?.viewUrl ||
                    partnerOnboarding.workingFinAgent[index]
                      ?.currentProvisionProof?.viewUrl ? (
                    <Stack
                      direction="row"
                      alignItems="center"
                      sx={{
                        position: "relative",
                        border: "1px solid #222",
                        padding: "7px 14px",
                        borderRadius: "4px",
                      }}
                    >
                      <Box width={"100%"}>
                        <Link
                          href={
                            provisionImage[index]?.viewUrl ||
                            partnerOnboarding.workingFinAgent[index]
                              ?.currentProvisionProof?.viewUrl
                          }
                          target="_blank"
                          style={{
                            color: "#1C84CA",
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                            textDecoration: "none",
                            fontSize: "1.125rem",
                          }}
                        >
                          <Typography
                            as="span"
                            sx={{
                              width: "80%",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              fontSize: "15px",
                            }}
                          >
                            {provisionImage[index]?.name ||
                              partnerOnboarding.workingFinAgent[index]
                                ?.currentProvisionProof?.name}
                          </Typography>
                          <Icon icon="tabler:external-link" />
                        </Link>
                      </Box>

                      <Box
                        sx={{
                          position: "absolute",
                          right: "-17px",
                          top: "-17px",
                          zIndex: 1,
                        }}
                      >
                        <Tooltip
                          title="Remove uploaded document"
                          placement="top"
                        >
                          <IconButton
                            size="small"
                            onClick={() => removeProvisionImage(index)}
                          >
                            <Icon icon="carbon:close-filled" color="#f00" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </Stack>
                  ) : (
                    <CsFormLabel
                      htmlFor={`currentProvisionProof-${index}`}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: "2px dashed rgba(47, 43, 61, 0.16) ",
                        padding: "5px",
                        borderRadius: "5px",
                        textAlign: "center",
                      }}
                    >
                      <Icon icon="carbon:cloud-upload" width={25} />
                      <Typography as="p" ml={3}>
                        <Translations text="click to upload" />
                      </Typography>

                      <input
                        type="file"
                        accept=".png, .jpg, .jpeg, .pdf, .doc, .docx"
                        onChange={(e) => {
                          onChange(e);
                          uploadProvisionFile(index, e);
                        }}
                        style={{ display: "none" }}
                        id={`currentProvisionProof-${index}`}
                      />
                    </CsFormLabel>
                  )}
                </>
              )}
            />
            {/* <FormError errors={errors} name={`workingFinAgent.${index}.currentProvisionProof`} /> */}
            {errors &&
              errors.workingFinAgent &&
              errors.workingFinAgent[index]?.currentProvisionProof && (
                <FormHelperText>
                  {errors.workingFinAgent[index]?.currentProvisionProof.message}
                </FormHelperText>
              )}
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={1} alignSelf={"center"}>
          {index > 0 && (
            <IconButton
              onClick={() => remove(index)}
              sx={{ marginTop: "20px" }}
            >
              <Icon icon="carbon:trash-can" color="#f00" width={15} />
            </IconButton>
          )}
        </Grid>
      </Grid>
      <ToastContainer />
    </>
  );
}

export default Provisions;
