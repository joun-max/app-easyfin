import { Fragment, useEffect, useState } from "react";

import {
  CsTextField,
  CsSelect,
  CsFormLabel,
} from "@/@core/components/styledComponents";
import {
  Grid,
  FormGroup,
  Typography,
  Button,
  FormControlLabel,
  Checkbox,
  Box,
  Stack,
  Select,
  MenuItem,
  FormControl,
  Backdrop,
  CircularProgress,
  IconButton,
} from "@mui/material";
import { useAuth } from "@/hooks/useAuth";
import Icon from "src/@core/components/icon";
import * as yup from "yup";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { errorTransaltion } from "@/helper";
import FormError from "@/views/components/FormError";
import { ApiOnboarding } from "@/services/api/ApiOnboarding";
// import { setLocale } from 'yup';

const LicanceForm = ({ partnerOnboarding, toggleSideBar }) => {
  const [loading, setLoading] = useState(false);
  const {setPartnerOnboarding,user} = useAuth()
  const [licenceType, setLicenceType] = useState({
    "34c": partnerOnboarding.licenceNo34c ? true : false,
    "34i": partnerOnboarding.licenceNo34i ? true : false,
    "34d": partnerOnboarding.licenceNo34d ? true : false,
    "34f": partnerOnboarding.licenceNo34f ? true : false,
  });

  let schema = yup.object().shape({
    "34c": yup.boolean(),
    "34i": yup.boolean(),
    "34d": yup.boolean(),
    "34f": yup.boolean(),
    licenceNo34c: yup.string().when("34c", {
      is: true,
      then: yup.string().required(errorTransaltion.required),
    }),
    licenceNo34i: yup.string().when("34i", {
      is: true,
      then: yup.string().required(errorTransaltion.required),
    }),
    licenceNo34d: yup.string().when("34d", {
      is: true,
      then: yup.string().required(errorTransaltion.required),
    }),
    licenceNo34f: yup.string().when("34f", {
      is: true,
      then: yup.string().required(errorTransaltion.required),
    }),
    taxId34c: yup.string().when("34c", {
      is: true,
      then: yup.string().required(errorTransaltion.required),
    }),
    vatId: yup.string().when("34c", {
      is: true,
      then: yup.string().required(errorTransaltion.required),
    }),
  });

  schema = schema.test("customTest", null, (obj) => {
    if (obj["34c"] || obj["34i"] || obj["34d"] || obj["34f"]) {
      return true;
    }

    return new yup.ValidationError(errorTransaltion.licence, null, "licence");
  });

  useEffect(() => {
    setValue("34c", partnerOnboarding.licenceNo34c ? true : false);
  }, []);

  const {
    control,
    setError,
    setValue,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm({
    defaultValues: partnerOnboarding,
    mode: "onBlur",
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    setValue("34c", partnerOnboarding.licenceNo34c ? true : false);
    setValue("34i", partnerOnboarding.licenceNo34i ? true : false);
    setValue("34d", partnerOnboarding.licenceNo34d ? true : false);
    setValue("34f", partnerOnboarding.licenceNo34f ? true : false);
  }, []);

  const submit = (data) => {
    setLoading(true);
    if (isDirty) {
      setPartnerOnboarding({ ...partnerOnboarding, ...data });
      ApiOnboarding.saveAgentInfo(user.id, data)
        .then((res) => {
          if (res && res.code === 200) {
            setLoading(false);
            toggleSideBar();
          } else {
            setLoading(false);

            toast.error("Failed to save data", {
              position: toast.POSITION.BOTTOM_LEFT,
            });
          }
        })
        .catch((err) => {
          toast.error("Failed to save data", {
            position: toast.POSITION.BOTTOM_LEFT,
          });
        });
    } else {
      setLoading(false);
      toggleSideBar();
    }
  };

  const handleLicenceChange = (e) => {
    let val = e.target.value;
    let checked = e.target.checked;
    setLicenceType({
      ...licenceType,
      [e.target.value]: !licenceType[e.target.value],
    });
    if (licenceType.hasOwnProperty(e.target.value)) {
      if (!checked && val === "34i") {
        setValue("licenceNo34i", "");
        setPartnerOnboarding({ ...partnerOnboarding, licenceNo34i: "" });
      }
      if (!checked && val === "34c") {
        setValue("licenceNo34c", "");
        setValue("taxId34c", "");
        setValue("vatId", "");
        setPartnerOnboarding({
          ...partnerOnboarding,
          licenceNo34c: "",
          taxId34c: "",
          vatId: "",
        });
      }
      if (!checked && val === "34d") {
        setValue("licenceNo34d", "");
        setValue("ihk34d", "");
        setPartnerOnboarding({
          ...partnerOnboarding,
          licenceNo34d: "",
          ihk34d: "",
        });
      }
      if (!checked && val === "34f") {
        setValue("licenceNo34f", "");
        setPartnerOnboarding({ ...partnerOnboarding, licenceNo34f: "" });
      }
    }
  };

  return (
    <Fragment>
      <form onSubmit={handleSubmit(submit)}>
        <Grid container spacing={3}>
          <Grid item xs={11}>
            <Typography as="p" variant="h5">
              Makler Information
            </Typography>
          </Grid>
          <Grid item xs={1} textAlign={"right"}>
            <IconButton onClick={toggleSideBar}>
              <Icon icon="ion:close-outline" />
            </IconButton>
          </Grid>
          <Grid item xs={12}>
            <CsFormLabel className="required">Select licence</CsFormLabel>
            <br />
            <Controller
              name="34c"
              control={control}
              render={({ field: { value, onChange, onBlur } }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      value="34c"
                      onChange={(value) => {
                        onChange(value);
                        handleLicenceChange(value);
                      }}
                      checked={
                        partnerOnboarding.licence.hasOwnProperty("34c")
                          ? partnerOnboarding.licence["34c"]
                          : licenceType["34c"]
                      }
                    />
                  }
                  label="34c"
                />
              )}
            />
            <Controller
              name="34i"
              control={control}
              render={({ field: { value, onChange, onBlur } }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      value="34i"
                      onChange={(value) => {
                        onChange(value);
                        handleLicenceChange(value);
                      }}
                      checked={
                        partnerOnboarding.licence.hasOwnProperty("34i")
                          ? partnerOnboarding.licence["34i"]
                          : licenceType["34i"]
                      }
                    />
                  }
                  label="34i"
                />
              )}
            />
            <Controller
              name="34d"
              control={control}
              render={({ field: { value, onChange, onBlur } }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      value="34d"
                      onChange={(value) => {
                        onChange(value);
                        handleLicenceChange(value);
                      }}
                      checked={
                        partnerOnboarding.licence.hasOwnProperty("34d")
                          ? partnerOnboarding.licence["34d"]
                          : licenceType["34d"]
                      }
                    />
                  }
                  label="34d"
                />
              )}
            />
            <Controller
              name="34f"
              control={control}
              render={({ field: { value, onChange, onBlur } }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      value="34f"
                      onChange={(value) => {
                        onChange(value);
                        handleLicenceChange(value);
                      }}
                      checked={
                        partnerOnboarding.licence.hasOwnProperty("34f")
                          ? partnerOnboarding.licence["34f"]
                          : licenceType["34f"]
                      }
                    />
                  }
                  label="34f"
                />
              )}
            />
            <br />
            {errors.licence && (
              <Typography as="small" color="error.main">
                {errors.licence.message}
              </Typography>
            )}
          </Grid>

          {licenceType["34c"] && (
            <>
              <Grid item xs={12} sm={6}>
                <FormGroup>
                  <CsFormLabel className="required">
                    Lizenznummer 34c
                  </CsFormLabel>
                  <Controller
                    name="licenceNo34c"
                    control={control}
                    render={({ field: { value, onChange, onBlur } }) => (
                      <CsTextField
                        type="text"
                        value={value}
                        onChange={onChange}
                        onBlur={onBlur}
                      />
                    )}
                  />
                </FormGroup>
                <FormError errors={errors} name="licenceNo34c" />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <CsFormLabel>zuständiges Gewerbeamt 34c</CsFormLabel>
                  <Controller
                    name="ihk34c"
                    control={control}
                    render={({ field: { value, onChange, onBlur } }) => (
                      <CsSelect onChange={onChange} value={value}>
                        <MenuItem value="Welche Tätigkeiten fallen unter die Erlaubnispflicht nach § 34c GewO?">
                          Welche Tätigkeiten fallen unter die Erlaubnispflicht
                          nach § 34c GewO?
                        </MenuItem>
                        <MenuItem value="Immobilienmakler nach § 34c Absatz 1 Satz 1 Nr. 1 GewO">
                          Immobilienmakler nach § 34c Absatz 1 Satz 1 Nr. 1 GewO
                        </MenuItem>
                        <MenuItem value="Darlehensvermittler nach § 34c Absatz 1 Satz 1 Nr. 2 GewO">
                          Darlehensvermittler nach § 34c Absatz 1 Satz 1 Nr. 2
                          GewO
                        </MenuItem>
                        <MenuItem value="Bauträger nach § 34c Absatz 1 Satz 1 Nr. 3a GewO">
                          Bauträger nach § 34c Absatz 1 Satz 1 Nr. 3a GewO
                        </MenuItem>
                        <MenuItem value="Baubetreuer nach § 34c Absatz 1 Satz 1 Nr. 3b GewO">
                          Baubetreuer nach § 34c Absatz 1 Satz 1 Nr. 3b GewO
                        </MenuItem>
                        <MenuItem value="Wohnimmobilienverwalter nach § 34c Absatz 1 Satz 1 Nr. 4 GewO">
                          Wohnimmobilienverwalter nach § 34c Absatz 1 Satz 1 Nr.
                          4 GewO
                        </MenuItem>
                        <MenuItem value="Was gilt für Angestellte von Gewerbetreibenden mit Erlaubnis nach § 34c GewO?">
                          Was gilt für Angestellte von Gewerbetreibenden mit
                          Erlaubnis nach § 34c GewO?
                        </MenuItem>
                      </CsSelect>
                    )}
                  />
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormGroup>
                  <CsFormLabel className="required">Steuernummer</CsFormLabel>
                  <Controller
                    name="taxId34c"
                    control={control}
                    render={({ field: { value, onChange, onBlur } }) => (
                      <CsTextField
                        type="text"
                        value={value}
                        onChange={onChange}
                        onBlur={onBlur}
                      />
                    )}
                  />
                </FormGroup>
                <FormError errors={errors} name="taxId34c" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormGroup>
                  <CsFormLabel className="required">
                    Umsatzsteuer-lD
                  </CsFormLabel>
                  <Controller
                    name="vatId"
                    control={control}
                    render={({ field: { value, onChange, onBlur } }) => (
                      <CsTextField
                        type="text"
                        value={value}
                        onChange={onChange}
                        onBlur={onBlur}
                      />
                    )}
                  />
                </FormGroup>
                <FormError errors={errors} name="vatId" />
              </Grid>
            </>
          )}
          {licenceType["34d"] && (
            <Grid item xs={12} sm={6}>
              <FormGroup>
                <CsFormLabel className="required">Lizenznummer 34d</CsFormLabel>
                <Controller
                  name="licenceNo34d"
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <CsTextField
                      type="text"
                      value={value}
                      onChange={onChange}
                      onBlur={onBlur}
                    />
                  )}
                />
              </FormGroup>
              <FormError errors={errors} name="licenceNo34d" />
            </Grid>
          )}
          {licenceType["34d"] && (
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <CsFormLabel>IHK 34d</CsFormLabel>
                <Controller
                  name="ihk34d"
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <CsSelect onChange={onChange} value={value}>
                      <MenuItem value="Welche Tätigkeiten fallen unter die Erlaubnispflicht nach § 34d GewO?">
                        Welche Tätigkeiten fallen unter die Erlaubnispflicht
                        nach § 34d GewO?
                      </MenuItem>
                      <MenuItem value="Versicherungsvermittler mit Erlaubnis nach § 34d Absatz 1 GewO">
                        Versicherungsvermittler mit Erlaubnis nach § 34d Absatz
                        1 GewO
                      </MenuItem>
                      <MenuItem value="Versicherungsberater nach § 34d Absatz 2 GewO">
                        Versicherungsberater nach § 34d Absatz 2 GewO
                      </MenuItem>
                      <MenuItem value="Versicherungsvermittler mit Ausnahme von de">
                        Versicherungsvermittler mit Ausnahme von de
                      </MenuItem>
                      <MenuItem value="Erlaubnispflicht nach § 34d Absatz 6 GewO ">
                        Erlaubnispflicht nach § 34d Absatz 6 GewO{" "}
                      </MenuItem>
                      <MenuItem value="Gebundene Versicherungsvertreter nach § 34d Absatz 7 Nummer 1 GewO">
                        Gebundene Versicherungsvertreter nach § 34d Absatz 7
                        Nummer 1 GewO
                      </MenuItem>
                      <MenuItem value="Annexvermittler nach § 34d Absatz 8 GewO">
                        Annexvermittler nach § 34d Absatz 8 GewO
                      </MenuItem>
                    </CsSelect>
                  )}
                />
              </FormControl>
            </Grid>
          )}
          {licenceType["34f"] && (
            <Grid item xs={12}>
              <FormGroup>
                <CsFormLabel className="required">Lizenznummer 34f</CsFormLabel>
                <Controller
                  name="licenceNo34f"
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <CsTextField
                      type="text"
                      value={value}
                      onChange={onChange}
                      onBlur={onBlur}
                    />
                  )}
                />
              </FormGroup>
              <FormError errors={errors} name="licenceNo34f" />
            </Grid>
          )}
          {licenceType["34i"] && (
            <Grid item xs={12}>
              <FormGroup>
                <CsFormLabel className="required">Lizenznummer 34i</CsFormLabel>
                <Controller
                  name="licenceNo34i"
                  control={control}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <CsTextField
                      type="text"
                      value={value}
                      onChange={onChange}
                      onBlur={onBlur}
                    />
                  )}
                />
              </FormGroup>
              <FormError errors={errors} name="licenceNo34i" />
            </Grid>
          )}

          <Grid
            item
            xs={12}
            sx={{ display: "flex", justifyContent: "space-between" }}
          >
            <Button  variant="contained" type="submit">
              Submit
            </Button>
          </Grid>
        </Grid>
      </form>
      <Backdrop open={loading}>
        <CircularProgress />
      </Backdrop>
      <ToastContainer />
    </Fragment>
  );
};

export default LicanceForm;
