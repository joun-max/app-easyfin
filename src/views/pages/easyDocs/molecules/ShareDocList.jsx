import React, { useState } from 'react';

import { Box, Button, Chip, Dialog, IconButton, Stack, Typography } from '@mui/material';

import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import CloseIcon from '@mui/icons-material/Close';
import ShareOutlinedIcon from '@mui/icons-material/ShareOutlined';

import './CustomerPortalPreview.scss';

const recipients = [
  {
    name: 'Omid',
    role: 'Antragsteller',
    active: true
  },
  {
    name: 'Fereshteh',
    role: 'Antragsteller'
  },
  {
    name: 'Immobilienmakler',
    role: 'Makler'
  },
  {
    name: 'Notar',
    role: 'Notar'
  },
  {
    name: 'Architekt',
    role: 'Architekt'
  },
  {
    name: 'Steuerberater',
    role: 'Steuerberater'
  },
  {
    name: 'Rechtsanwalt',
    role: 'Anwalt'
  }
];

export default function CustomerPortalPreview({ open, onClose }) {
  const [selectedRecipient, setSelectedRecipient] = useState('Omid');

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={false}
      PaperProps={{
        className: 'customer-portal-preview'
      }}>
      {/* Header */}
      <Box className="customer-portal-preview__header">
        <Box className="customer-portal-preview__header-left">
          <Box className="customer-portal-preview__icon">
            <VisibilityOutlinedIcon
              sx={{
                color: '#fff',
                fontSize: 18
              }}
            />
          </Box>

          <Box>
            <Typography className="customer-portal-preview__title">
              Kundenportal-Vorschau
            </Typography>

            <Typography className="customer-portal-preview__subtitle">
              So sieht der Empfänger seine Dokumentenakte
            </Typography>
          </Box>
        </Box>

        <IconButton onClick={onClose} className="customer-portal-preview__close-btn">
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* Body */}
      <Box className="customer-portal-preview__body">
        <Typography className="customer-portal-preview__label">Vorschau für Empfänger</Typography>

        {/* Recipients */}
        <Stack direction="row" flexWrap="wrap" gap={1} mb={2}>
          {recipients.map((item) => (
            <Chip
              key={item.name}
              label={
                <span>
                  {item.name}
                  <span className="customer-portal-preview__chip-role">{item.role}</span>
                </span>
              }
              clickable
              onClick={() => setSelectedRecipient(item.name)}
              className={`customer-portal-preview__chip ${
                selectedRecipient === item.name ? 'active' : ''
              }`}
            />
          ))}
        </Stack>

        {/* Link Box */}
        <Box className="customer-portal-preview__link-box">
          <ShareOutlinedIcon
            sx={{
              fontSize: 14,
              color: '#006B6E'
            }}
          />

          <Typography className="customer-portal-preview__link">
            https://easyfin24.de/portal/6dd414-d45636-3484
          </Typography>

          <Button className="customer-portal-preview__copy-btn">Link kopieren</Button>
        </Box>
      </Box>

      {/* Footer */}
      <Box className="customer-portal-preview__footer">
        <Typography className="customer-portal-preview__token">
          Vorschau-Modus · Token:
          <code>6dd414-d45636-3484</code>
        </Typography>

        <Button
          variant="outlined"
          onClick={onClose}
          className="customer-portal-preview__footer-btn">
          Schließen
        </Button>
      </Box>
    </Dialog>
  );
}
