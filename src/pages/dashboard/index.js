import CardStatsHorizontal from '@/views/components/Cards/CardStatsHorizontal';
import AnalyticCard from '@/views/components/AnalyticCard';
import KanbanBoard from '@/views/pages/kanban/KanbanBoard';
import { Grid, Button, FormControl, Drawer, Stack, Box, Typography, IconButton } from "@mui/material"
import { CsTextField } from '@/@core/components/styledComponents';
import LeadForm from '@/views/components/forms/LeadForm';
import { useState } from 'react';
import Translations from '@/layouts/components/Translations';
import { Icon } from '@iconify/react';


const Dashboard = () => {
  const newApplicantForm = () => {
    setSideDrawer((prevState) => !prevState);
  };
  const [reload, setReload] = useState(false);
  const [sideDrawer, setSideDrawer] = useState(false);

  const statsHorizontal = [
    {
      stats: '86',
      icon: 'tabler:cpu',
      title: 'Customers'
    },
    {
      stats: '12',
      icon: 'tabler:server',
      title: 'Partners',
      avatarColor: 'success'
    },
    {
      stats: '200',
      avatarColor: 'error',
      title: 'Applicants',
      icon: 'tabler:chart-pie-2'
    },
    {
      stats: '128',
      title: 'Intigrations',
      avatarColor: 'warning',
      icon: 'tabler:alert-octagon'
    }
  ]

  return <>

    <Grid container spacing={8} mb={12}>
      <Grid item xs={12} sm={4}>
        <AnalyticCard title="Anträge" subtitle="" percentage="6" />
      </Grid>
      <Grid item xs={12} sm={4}>
        <AnalyticCard title="Bestandsübertragungen" percentage="85" />
      </Grid>
      <Grid item xs={12} sm={4}>
        <AnalyticCard title="Ranking" percentage="90" />
      </Grid>
    </Grid>

    <Grid container spacing={8} mb={12}>
      {statsHorizontal.map(item => {
        return (
          <Grid item xs={12} sm={3}>
            <CardStatsHorizontal data={item} />
          </Grid>
        )
      })}
    </Grid>
    <KanbanBoard />;


  </>
};

export default Dashboard;
