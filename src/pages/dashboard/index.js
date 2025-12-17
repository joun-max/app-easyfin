import CardStatsHorizontal from '@/views/components/Cards/CardStatsHorizontal';
import AnalyticCard from '@/views/components/AnalyticCard';
import KanbanBoard from '@/views/pages/kanban/KanbanBoard';
import Europace from '@/images/europace.png';
import {
  Grid,
  Button,
  FormControl,
  Drawer,
  Stack,
  Box,
  Typography,
  IconButton,
  Card,
  CardHeader,
  CardContent,
  Backdrop,
  CircularProgress,
  Tooltip
} from '@mui/material';
import { CsTextField } from '@/@core/components/styledComponents';
import LeadForm from '@/views/components/forms/LeadForm';
import { useEffect, useState } from 'react';
import Translations from '@/layouts/components/Translations';
import { Icon } from '@iconify/react';
import ErrorBoundary from '@/services/ErrorBoundary';
import Image from 'next/image';
import { EuropaceLogin, EurospaceIntigrationLists } from '@/services/api/private/Intigrations';
import Link from 'next/link';
import { toast } from 'react-toastify';
import { UserRoleEnum } from '@/utils/LoanAppEnums';
import ManagementDashboard from './ManagementDashboard';
import MaklerDashboard from './MaklerDashboard';
import CompanyDashboard from '@/views/pages/dashboard/company/CompanyDashboard';
import { AclSubjectEnum } from '@/configs/acl';

const Dashboard = ({ role }) => {
  if (!role) {
    return (
      <ErrorBoundary>
        <Error statusCode={403} title="Forbidden" />
      </ErrorBoundary>
    );
  }

  if (role === UserRoleEnum.OWNER) {
    return (
      <ErrorBoundary>
        <MaklerDashboard role={role} />
        
      </ErrorBoundary>
    );
  }
  if (role === UserRoleEnum.MANAGEMENT) {
    return (
      <ErrorBoundary>
        <ManagementDashboard />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <MaklerDashboard />
    </ErrorBoundary>
  );
};

export default Dashboard;

Dashboard.acl = { action: 'manage', subject: AclSubjectEnum.DASHBOARD };
