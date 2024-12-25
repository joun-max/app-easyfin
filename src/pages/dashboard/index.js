import CardStatsHorizontal from '@/views/components/Cards/CardStatsHorizontal';
import AnalyticCard from '@/views/components/AnalyticCard';
import KanbanBoard from '@/views/pages/kanban/KanbanBoard';
import {
  Grid,
  Button,
  FormControl,
  Drawer,
  Stack,
  Box,
  Typography,
  IconButton
} from '@mui/material';
import { CsTextField } from '@/@core/components/styledComponents';
import LeadForm from '@/views/components/forms/LeadForm';
import { useState } from 'react';
import Translations from '@/layouts/components/Translations';
import { Icon } from '@iconify/react';
import ErrorBoundary from '@/services/ErrorBoundary';

const Dashboard = () => {
  const newApplicantForm = () => {
    setSideDrawer((prevState) => !prevState);
  };
  const [reload, setReload] = useState(false);
  const [sideDrawer, setSideDrawer] = useState(false);

  const statsHorizontal = [
    {
      stats: '15',
      icon: 'icon-park-outline:customer',
      title: <Translations text="MENU.CUSTOMERS" />
    },
    {
      stats: '5',
      icon: 'carbon:user',
      title: <Translations text="MENU.PARTNER" />,
      avatarColor: 'success'
    },
    {
      stats: '12',
      avatarColor: 'error',
      title: <Translations text="MENU.LOAN_APPLICATION" />,
      icon: 'tabler:clipboard-list'
    },
    {
      stats: '5',
      title: <Translations text="INTEGRATIONS" />,
      avatarColor: 'warning',
      icon: 'lets-icons:setting-line-light'
    }
  ];

  return (
    <>
      <Grid container spacing={8} mb={12}>
        <Grid item xs={12} sm={4}>
          <ErrorBoundary>
            <AnalyticCard title="Anträge" subtitle="" percentage="6" />
          </ErrorBoundary>
        </Grid>
        <Grid item xs={12} sm={4}>
          <ErrorBoundary>
            <AnalyticCard title="Bestandsübertragungen" percentage="85" />
          </ErrorBoundary>
        </Grid>
        <Grid item xs={12} sm={4}>
          <ErrorBoundary>
            <AnalyticCard title="Ranking" percentage="90" />
          </ErrorBoundary>
        </Grid>
      </Grid>
      <Grid container spacing={8} mb={12}>
        {statsHorizontal.map((item) => {
          return (
            <Grid item xs={12} sm={3}>
              <ErrorBoundary>
                <CardStatsHorizontal data={item} />
              </ErrorBoundary>
            </Grid>
          );
        })}
      </Grid>
      <ErrorBoundary>
        <KanbanBoard q="" filters={[]} rowsPerPage={25} />
      </ErrorBoundary>
    </>
  );
};

export default Dashboard;
