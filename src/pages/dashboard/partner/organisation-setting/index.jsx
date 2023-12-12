import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  Container,
  Drawer,
  Grid,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import { Icon } from "@iconify/react";
import { useAuth } from "@/hooks/useAuth";
// import { ApiOnboarding } from "@/services/api/ApiOnboarding";
import { useDropzone } from "react-dropzone";
import { DropBox } from "@/@core/components/styledComponents";

import moment from "moment";
import toast from "react-hot-toast";
import BasicForm from "@/views/components/forms/profile/BasicForm";
import LicanceForm from "@/views/components/forms/profile/LicanceForm";
import TaxInfoForm from "@/views/components/forms/profile/TaxInfoForm";
import LegalForm from "@/views/components/forms/profile/LegalForm";
import Link from "next/link";
import { useRouter } from "next/router";
import Image from "next/image";

function OrganisationSetting({ partnerOnboarding = {} }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formEdit, setFormEdit] = useState(null);
  const [showSideBar, setShowSideBar] = useState(false);
  const [data, setData] = useState({});
  const [files, setFiles] = useState([]);
  

  const toggleSideBar = () => {
    setShowSideBar((prevState) => !prevState);
    if (!showSideBar) {
      setFormEdit(null);
    }
  };
  const { getRootProps, getInputProps } = useDropzone({
    multiple: false,
    accept: {
      "image/*": [".png", ".jpg", ".jpeg"],
    },
    onDrop: (acceptedFiles) => {

      setFiles(acceptedFiles.map((file) => Object.assign(file)));
    },
  });

  const getEditForm = () => {
    switch (formEdit) {
      case "basicInfo":
        return (
          <BasicForm
            partnerOnboarding={partnerOnboarding}
            toggleSideBar={toggleSideBar}
          />
        );
      case "agentInfo":
        return (
          <LicanceForm
            partnerOnboarding={partnerOnboarding}
            toggleSideBar={toggleSideBar}
          />
        );
      case "taxInfo":
        return (
          <TaxInfoForm
            partnerOnboarding={partnerOnboarding}
            toggleSideBar={toggleSideBar}
          />
        );
      case "legal":
        return (
          <LegalForm
            partnerOnboarding={partnerOnboarding}
            toggleSideBar={toggleSideBar}
          />
        );

      default:
        return "Nothing to edit";
        break;
    }
  };

  return (
    <Container>
      <Card sx={{ marginBottom: "1px" }}>
        <CardHeader title="Organisation Details" />
      </Card>
      <Card id="contactDetails" sx={{ marginBottom: "1px" }}>
        <CardHeader
          title="Contact details"
          action={
            <Button
              variant="text"
              onClick={() => {
                toggleSideBar();
                setFormEdit("contactIngo");
              }}
            >
              <Icon icon="ion:pencil" />
              <span style={{ marginLeft: "6px" }}>Edit</span>
            </Button>
          }
        ></CardHeader>
        <CardContent>
          <Grid
            container
            spacing={2}
            justifyContent="center"
            alignItems="center"
          >
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Organisation name :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.firstName}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Website URL :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.lastName}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Email :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left"></Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Phone Number :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.phoneNumber}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Address :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.address}
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card id="Legals" sx={{ marginBottom: "1px" }}>
        <CardHeader
          title="Legal details"
          action={
            <Button
              variant="text"
              onClick={() => {
                toggleSideBar();
                setFormEdit("agentInfo");
              }}
            >
              <Icon icon="ion:pencil" />
              <span style={{ marginLeft: "6px" }}>Edit</span>
            </Button>
          }
        ></CardHeader>
        <CardContent>
          <Grid
            container
            spacing={2}
            justifyContent="space-between"
            alignItems="center"
          >
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Managing director :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.licenceNo34c}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Broker registration number :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.ihk34c}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Organisation chamber of commerce :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.taxId34c}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Imprint link :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.vatId}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Privacy policy link :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.licenceNo34d}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Terms & condition link :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left">
                {partnerOnboarding.ihk34d}
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      <Card id="offer" sx={{ marginBottom: "1px" }}>
        <CardHeader
          title="Defaulr offer commissions"
          action={
            <Button
              variant="text"
              onClick={() => {
                toggleSideBar();
                setFormEdit("taxInfo");
              }}
            >
              <Icon icon="ion:pencil" />
              <span style={{ marginLeft: "6px" }}>Edit</span>
            </Button>
          }
        ></CardHeader>
        <CardContent>
          <Grid
            container
            spacing={2}
            justifyContent="space-between"
            alignItems="center"
          >
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                The year that maximum commission is reached :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left"></Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Branch provision multiplier :
              </Typography>
            </Grid>
            <Grid item xs={12} sm={8}>
              <Typography as="p" fontWeight={600} textAlign="left"></Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography as="p" fontWeight={600} textAlign="right">
                Subbroker provision multiplier :
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card id="CompanyLogo" sx={{ marginBottom: "1px" }}>
        <CardHeader title="Company logo"></CardHeader>
        <CardContent>
            <Grid container>
                <Grid item xs={4}>
                <DropBox {...getRootProps({ className: "dropzone" })} className="company_logo">
            <input {...getInputProps()} />

            <Box
              sx={{
                display: "flex",
                textAlign: "center",
                alignItems: "center",
                flexDirection: "row",
                justifyContent: "center",
              }}
            >
              {files.length === 0 ? (
                <Stack direction="column" justifyContent="center" alignItems="center">
                <Icon icon="ion:cloud-upload-outline" width={24} height={24}/>
                <Typography variant="h6" sx={{ fontSize: "15px" }}>
                  click to upload
                </Typography>
                </Stack>
              ) : (
                <CircularProgress />
              )}
            </Box>
          </DropBox>
                </Grid>
            </Grid>
        
        </CardContent>
      </Card>

    <Box mt={4}>
        <Button variant="contained" size="large" width="30%">Save</Button>
    </Box>

      <Drawer
        open={showSideBar}
        anchor="right"
        sx={{
          "& .MuiDrawer-paper": {
            width: { xs: "100%", sm: 480 },
            padding: "1rem 1rem 2rem 1rem",
          },
        }}
      >
        {getEditForm()}
      </Drawer>
    </Container>
  );
}

export default OrganisationSetting;
