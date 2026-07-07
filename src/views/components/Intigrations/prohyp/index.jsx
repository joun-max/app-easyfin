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
import Prohyp from '@/images/prohyp.svg';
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

function ProHypIntigrations({ loading, integrations }) {
  return (
    <>
      <IntigrationBox
        loading={loading}
        intigrationImage={Prohyp}
        active={integrations?.prohyp > 0}
        intigrationTitle="Prohyp"
        intigrationContent="Mit der besten Plattform für Baufinanzierungen stehen Sie in direktem Kontakt mit Ihren Kunden."
        link="/settings/integrations/prohyp"
      />
    </>
  );
}

export default ProHypIntigrations;
