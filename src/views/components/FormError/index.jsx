import { Typography } from "@mui/material";
import React from "react";

function FormError({ errors, name }) {
  return (
    <>
      {errors[name] && (
        <Typography fontSize={"12px"} as="small" color="error.main">
          {errors[name].message}
        </Typography>
      )}
    </>
  );
}

export default FormError;
