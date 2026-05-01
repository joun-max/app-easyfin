import React, { useState } from 'react';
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
  CircularProgress,
  Grid,
  Tooltip,
  IconButton
} from '@mui/material';
import BlauDirect from '@/images/BD.png';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/router';
import Image from 'next/image';

function Index() {
  const [intigrationAccounts, setIntigrationAccounts] = useState([]);
  const [accountModal, setAccountModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [bloading, setBLoading] = useState(false);
  const [reload, setReload] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [activeIntegration, setActiveIntegration] = useState(null);
  const { user } = useAuth();
  const router = useRouter();

  return (
    <Box>
      <Stack direction={'row'} alignItems={'center'}>
        <Stack direction={'row'} alignItems={'center'} gap={3}>
          <Image
            src={BlauDirect}
            width={50}
            height={50}
            alt="icon"
            style={{
              border: '1px solid #ccc',
              borderRadius: '4px',
              padding: '3px'
            }}
          />
          <Typography as="h5" variant="h5">
            Blau Direkt integration accounts
          </Typography>
        </Stack>

        <Box ml="auto">
          <Button variant="outlined" size="small" onClick={() => setAccountModal(true)}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width={15}
              height={15}
              viewBox="0 0 16 16"
              style={{ marginRight: '8px' }}>
              <path
                fill="currentColor"
                fillRule="evenodd"
                d="M8 1.75a.75.75 0 0 1 .75.75v4.75h4.75a.75.75 0 0 1 0 1.5H8.75v4.75a.75.75 0 0 1-1.5 0V8.75H2.5a.75.75 0 0 1 0-1.5h4.75V2.5A.75.75 0 0 1 8 1.75"
                clipRule="evenodd"></path>
            </svg>{' '}
            Add new account
          </Button>
        </Box>
      </Stack>
    </Box>
  );
}

export default Index;
