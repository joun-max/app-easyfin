import { Card, Stack, Typography, Box, Button } from '@mui/material';
import React from 'react';
import { Icon } from '@iconify/react';
import DocumentShow from '@/views/components/Cards/DocumentShow';
import Translations from '@/layouts/components/Translations';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import ModalHeader from '@/views/components/molecules/ModalHeader';
import DocumentForm from './DocumentForm';

function Documnet({ onSubmit, customerDocuments, loading, deleteDocument, removeLoading }) {
  const [open, setOpen] = React.useState(false);

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  return (
    <>
      <Card sx={{ marginTop: '2.5rem' }}>
        <Box sx={{ backgroundColor: '#eee', padding: '10px' }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography as="h5" variant="h5">
              <Translations text="DOCUMENTS" />
            </Typography>
            <Button variant="contained" onClick={handleOpen}>
              <Icon icon="ic:round-plus" width={25} />
              <Translations text="CUSTOMERS.OVERVIEW.ADD_NEW_DOCUMENT" />
            </Button>
          </Stack>
        </Box>
        {customerDocuments ? (
          <Box mt={6}>
            <Box p={4}>
              {customerDocuments &&
                Array.isArray(customerDocuments) &&
                customerDocuments.length > 0 &&
                customerDocuments.map((doc, index) => (
                  <DocumentShow
                    key={index}
                    type={doc?.['@type']}
                    title={doc?.documentName}
                    subTitile={`${doc?.mediaId?.name} - ${doc?.documentCategory}`}
                    date={new Date(doc.createdAt).toLocaleString()}
                    fileType={doc.mediaId?.fileType}
                    url={doc.mediaId?.url}
                    deleteDocument={() => deleteDocument(doc._id)}
                    removeLoading={removeLoading[doc._id]}
                  />
                ))}
            </Box>
          </Box>
        ) : (
          <Typography variant="body1" sx={{ padding: '20px', textAlign: 'center' }}>
            <Translations text="CUSTOMERS.OVERVIEW.NO_TAG" />
          </Typography>
        )}
      </Card>
      <MuiDrawer open={open} onClose={handleClose}>
        <ModalHeader
          title={<Translations text="CUSTOMERS.OVERVIEW.ADD_NEW_DOCUMENT" />}
          close={handleClose}
        />
        <Box>
          <DocumentForm close={handleClose} onSubmit={onSubmit} loading={loading} />
        </Box>
      </MuiDrawer>
    </>
  );
}

export default Documnet;
