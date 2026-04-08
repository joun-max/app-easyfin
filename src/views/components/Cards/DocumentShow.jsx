import { Icon } from '@iconify/react';
import { Stack, Box, Typography, IconButton, CircularProgress } from '@mui/material';
import React from 'react';
import Dcard from './Dcard';
import Link from 'next/link';
import MuiModal from '../molecules/MuiModal';
import Translations from '@/layouts/components/Translations';

function DocumentShow({
  type,
  title,
  subTitile,
  date,
  fileType,
  url,
  deleteDocument,
  removeLoading
}) {
  const [modalOpen, setModalOpen] = React.useState(false);

  const handleOpenModal = () => setModalOpen(true);
  const handleCloseModal = () => setModalOpen(false);
  const iconMap = {
    'application/pdf': 'fa:file-pdf-o',
    'image/png': 'fa:file-image-o',
    'image/jpeg': 'fa:file-image-o'
    // Add more mappings as needed
  };

  return (
    <Box sx={{ border: '1px solid #ccc', borderRadius: '4px' }} p={4} mt={6}>
      <Stack direction="row" gap={8} alignSelf="start">
        <Box>
          <Icon icon={iconMap[fileType]} width={65} />
        </Box>
        <Box>
          <Box sx={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <Icon icon="material-symbols-light:circle" style={{ color: '#28b625' }} width={25} />
            <Typography variant="h5">
              {title} ({type})
            </Typography>
          </Box>
          <Typography
            sx={(theme) => ({
              background: theme.palette.primary.main,
              color: '#fff',
              borderRadius: '4px',
              padding: '2px 8px'
            })}
            mt={2}
            p={'2px'}>
            {' '}
            {subTitile}
          </Typography>

          <Box mt={4} sx={{ display: 'flex', justifyContent: 'start' }}>
            <Box onClick={handleOpenModal} sx={{ cursor: 'pointer' }}>
              <Dcard text={<Translations text="CUSTOMERS.OVERVIEW.DOCUMENT_OPEN" />}></Dcard>
            </Box>
          </Box>
        </Box>
        <Box marginLeft="auto">
          <Stack direction="row" gap={2} alignItems="center">
            <Typography as="p">{date}</Typography>
            <IconButton onClick={deleteDocument} disabled={removeLoading}>
              {removeLoading ? (
                <CircularProgress size={18} />
              ) : (
                <Icon icon="tabler:trash" style={{ color: '#f00' }} />
              )}
            </IconButton>
          </Stack>
        </Box>
      </Stack>
      <MuiModal
        open={modalOpen}
        close={handleCloseModal}
        title={title}
        styleProps={{ width: '98%', height: '95vh' }}>
        <Box>
          <iframe src={url} title={title} width="100%" height="600px" style={{ height: '82vh' }} />
        </Box>
      </MuiModal>
    </Box>
  );
}

export default DocumentShow;
