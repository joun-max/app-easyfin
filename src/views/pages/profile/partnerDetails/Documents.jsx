import { Button, Stack, Typography, Box } from '@mui/material';
import React from 'react';
import { DocumentCard } from './components';

const Documents = ({ user, loading }) => {
  return (
    <>
      <Typography as="h4" variant="h4" mb={5}>
        Dokumente
      </Typography>

      <Box mb={8}>
        <DocumentCard
          loading={loading}
          name="Schufaauskunft"
          fileName={user?.creditScoreDoc?.name}
          fileSize={user?.creditScoreDoc?.fileSize}
          fileType={user?.creditScoreDoc?.fileType}
          link={user?.creditScoreDoc?.downloadUrl}
        />
      </Box>
      <Box mb={8}>
        <DocumentCard
          loading={loading}
          name="Polizeiliches Führungszeugnis"
          fileName={user?.criminalRecordDoc?.name}
          fileSize={user?.criminalRecordDoc?.fileSize}
          fileType={user?.criminalRecordDoc?.fileType}
          link={user?.criminalRecordDoc?.downloadUrl}
        />
      </Box>
      <Box mb={8}>
        <DocumentCard
          loading={loading}
          name="Gewerbezentralregister"
          fileName={user?.tradeRegisterDoc?.name}
          fileSize={user?.tradeRegisterDoc?.fileSize}
          fileType={user?.tradeRegisterDoc?.fileType}
          link={user?.tradeRegisterDoc?.downloadUrl}
        />
      </Box>
      <Box mb={8}>
        <DocumentCard
          loading={loading}
          name="Personalausweis"
          fileName={user?.photoIdDoc?.name}
          fileSize={user?.photoIdDoc?.fileSize}
          fileType={user?.photoIdDoc?.fileType}
          link={user?.photoIdDoc?.downloadUrl}
        />
      </Box>
      <Box mb={8}>
        <DocumentCard
          loading={loading}
          name="Vermögensschadenhaftpflichtversicherung"
          fileName={user?.insuranceDoc?.name}
          fileSize={user?.insuranceDoc?.fileSize}
          fileType={user?.insuranceDoc?.fileType}
          link={user?.insuranceDoc?.downloadUrl}
        />
      </Box>
      <Box mb={8}>
        <DocumentCard
          loading={loading}
          name="proof34iDoc"
          fileName={user?.proof34iDoc?.name}
          fileSize={user?.proof34iDoc?.fileSize}
          fileType={user?.proof34iDoc?.fileType}
          link={user?.proof34iDoc?.downloadUrl}
        />
      </Box>
      <Box mb={8}>
        <DocumentCard
          loading={loading}
          name="businessRegistrationDoc"
          fileName={user?.businessRegistrationDoc?.name}
          fileSize={user?.businessRegistrationDoc?.fileSize}
          fileType={user?.businessRegistrationDoc?.fileType}
          link={user?.businessRegistrationDoc?.downloadUrl}
        />
      </Box>
    </>
  );
};

export default Documents;
