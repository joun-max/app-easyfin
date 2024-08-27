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
import { useEffect, useState } from 'react';
import Translations from '@/layouts/components/Translations';
import { Icon } from '@iconify/react';
import { useRouter } from 'next/router';
import FallbackSpinner from '@/@core/components/spinner';

const Home = () => {
  const route = useRouter();

  useEffect(() => {
    route.push('/dashboard');
  }, []);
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
      <FallbackSpinner />
      {/* <Stack direction={"column"} height={"80vh"} justifyContent="center" alignItems="center"></Stack> */}
    </>
  );
};

export default Home;
