import {
  Button,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  Chip,
  Stack,
  Typography,
  Modal,
  Box,
  TextField,
  Backdrop,
  CircularProgress
} from '@mui/material';
import Image from 'next/image';
import React, { useEffect, useState } from 'react';
import Procheck from '@/images/PROCHECK24.png';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { Icon } from '@iconify/react';
import {
  EurospaceAccountAdd,
  EurospaceAccountDelete,
  EurospaceIntigrationLists
} from '@/services/api/private/Intigrations';
import { ToastContainer, toast } from 'react-toastify';
import { useRouter } from 'next/router';
import IntigrationBox from '../IntigrationBox';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  bgcolor: 'background.paper',
  boxShadow: 24,
  borderRadius: 1,
  p: 4
};

function ProcheckIntigrations({ loading, integrations }) {
  return (
    <>
      <IntigrationBox
        loading={loading}
        intigrationImage={Procheck}
        active={integrations?.pc24 > 0}
        intigrationTitle="PROCHECK24"
        intigrationContent="PROCHECK24 bietet als eigenständiges Unternehmen die Vergleichsrechner von CHECK24 im
            B2B-Umfeld an."
        link="/settings/integrations/procheck24"
      />
    </>
  );
}

export default ProcheckIntigrations;
