'use client';

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  IconButton,
  Typography,
  Box,
  Select,
  MenuItem,
  Checkbox,
  Divider,
  Button
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import Image from 'next/image';
import Planco from '@/images/planco.svg';

export default function ObjektunterlagenModal({ open, onClose }) {
  const [selectedAddress, setSelectedAddress] = useState(
    'Finanzierungsobjekt: Siebenmorgenweg 22, 55246 Mainz-Kostheim'
  );

  const documents = [
    { label: 'Grundbuchauszug', price: '32,95 €' },
    { label: 'Nichtamtliche Flurkarte', price: '29,95 €' },
    { label: 'Teilungserklärung', price: '59,95 €' },
    { label: 'Aufteilungsplan', price: '59,95 €' },
    { label: 'Eintragungsbewilligung', price: '59,95 €' },
    { label: 'Baulastenverzeichnis', price: '49,95 €' },
    { label: 'Altlastenverzeichnis', price: '49,95 €' }
  ];

  const [checked, setChecked] = useState({});

  const toggleCheck = (label) => {
    setChecked((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      PaperProps={{
        sx: {
          borderRadius: '8px',
          overflow: 'hidden'
        }
      }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: { xs: 'center', sm: 'space-between' },
          px: 4,
          py: 2,
          borderBottom: '1px solid #ddd',
          position: 'relative'
        }}>
        <Typography
          variant="h6"
          fontWeight="700"
          fontSize="14px"
          sx={{ textAlign: { xs: 'center', sm: 'left' }, lineHeight: 1.2 }}>
          Objektunterlagen bestellen{' '}
          <Box component="span" sx={{ fontWeight: 400, color: '#666' }}>
            — powered by{' '}
            <Box component="span" sx={{ display: 'inline-block', verticalAlign: 'middle' }}>
              <Image src={Planco} alt="VALUE" width={100} style={{ marginLeft: '1rem' }} />
            </Box>
          </Box>
        </Typography>

        <IconButton
          onClick={onClose}
          size="small"
          sx={{
            position: { xs: 'absolute', sm: 'static' },
            right: { xs: 8, sm: 'auto' },
            top: { xs: 8, sm: 'auto' }
          }}>
          <CloseIcon sx={{ width: '1rem', height: '1rem' }} />
        </IconButton>
      </Box>

      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          bgcolor: '#c7d8e6',
          textAlign: 'center',
          px: 4,
          py: 3
        }}>
        <Typography variant="body2" sx={{ fontSize: '14px' }}>
          <strong>Bestandsobjekt:</strong> Rampenstraße 20-24, 55252 Mainz-Kastel |{' '}
          <strong>Unterlagen:</strong> –
        </Typography>
        <Typography sx={{ fontSize: '14px' }} variant="body2" fontWeight="medium">
          Kundenbestellung
        </Typography>
      </Box>

      <DialogContent
        dividers
        sx={{
          maxHeight: '70vh',
          bgcolor: '#ededed',
          px: { xs: 6, sm: '4rem !important' },
          py: '3rem !important'
        }}>
        <Typography variant="h6" fontWeight="bold" fontSize="1rem" gutterBottom>
          1 - Objektangaben
        </Typography>
        <Box
          sx={{
            border: '1px solid #ddd',
            borderRadius: '4px',
            p: 2,
            mb: 3,
            bgcolor: '#fff'
          }}>
          <Typography
            variant="body2"
            color="text.secondary"
            gutterBottom
            sx={{ fontSize: '0.85rem' }}>
            Adresse (Aus BaufiSmart oder andere) *
          </Typography>
          <Select
            fullWidth
            value={selectedAddress}
            onChange={(e) => setSelectedAddress(e.target.value)}
            size="small"
            sx={{ fontSize: '12px' }}>
            <MenuItem
              sx={{ fontSize: '12px' }}
              value="Finanzierungsobjekt: Siebenmorgenweg 22, 55246 Mainz-Kostheim">
              Finanzierungsobjekt: Siebenmorgenweg 22, 55246 Mainz-Kostheim
            </MenuItem>
            <MenuItem
              sx={{ fontSize: '12px' }}
              value="Bestandsobjekt: Rampenstraße 20-24, 55252 Mainz-Kastel">
              Bestandsobjekt: Rampenstraße 20-24, 55252 Mainz-Kastel
            </MenuItem>
            <MenuItem sx={{ fontSize: '12px' }} value="Neues Objekt">
              Neues Objekt
            </MenuItem>
          </Select>
        </Box>

        <Typography variant="h6" fontWeight="bold" fontSize="1rem" gutterBottom>
          2 - Unterlagen auswählen
        </Typography>
        <Box
          sx={{
            border: '1px solid #ddd',
            borderRadius: '4px',
            bgcolor: '#fff'
          }}>
          {documents.map((doc, idx) => (
            <React.Fragment key={doc.label}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  px: 2,
                  py: 1,
                  '&:hover': { bgcolor: '#f9f9f9' }
                }}>
                <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
                  <Checkbox
                    checked={checked[doc.label] || false}
                    onChange={() => toggleCheck(doc.label)}
                    size="small"
                  />
                  <Typography sx={{ fontSize: '12px' }}>{doc.label}</Typography>
                </Box>
                <Typography sx={{ fontSize: '12px' }}>{doc.price}</Typography>
              </Box>
              {idx < documents.length - 1 && <Divider />}
            </React.Fragment>
          ))}
        </Box>

        <Typography variant="body2" sx={{ fontSize: '12px', textAlign: 'right', mt: 1 }}>
          alle Preise inkl. Mehrwertsteuer
        </Typography>

        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 2,
            mt: 5
          }}>
          <Button
            variant="outlined"
            sx={{
              borderColor: '#0077b6',
              color: '#0077b6',
              fontSize: '14px',
              fontWeight: 600,
              textTransform: 'none',
              width: { xs: '100%', sm: 'auto' }
            }}
            startIcon={<ArrowBackIcon />}
            onClick={onClose}>
            Zurück zur Auswahl
          </Button>

          <Button
            variant="contained"
            sx={{
              width: { xs: '100%', sm: 'auto' },
              color: '#fff',
              fontSize: '14px',
              fontWeight: 600,
              textTransform: 'none'
            }}
            endIcon={<ArrowForwardIcon />}
            onClick={() => console.log('Zur Bestellübersicht clicked')}>
            Zur Bestellübersicht
          </Button>
        </Box>
      </DialogContent>


    </Dialog>
  );
}
