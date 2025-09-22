'use client';
import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  IconButton,
  Typography,
  Button,
  Box,
  Grid,
  Divider,
  Chip
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import Image from 'next/image';
import Planco from '@/images/planco.svg';
import Feedback from '@/images/feedback.svg';
import Arrow from '@/images/arrow.svg';
import DocumentOrderModal from './DocumentOrderModal';

export default function CustomModal({ open, onClose }) {
  const [openDocumentModal, setOpenDocumentModal] = useState(false);
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      PaperProps={{
        sx: { borderRadius: 1.5, overflow: 'hidden', position: 'relative' }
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
          bgcolor: '#0079C2',
          color: 'white',
          px: { xs: 2, sm: 10, md: 14 },
          py: { xs: 3, sm: 12 },
          textAlign: { xs: 'center', md: 'left' }
        }}>
        <Typography
          color={'inherit'}
          variant="h3"
          fontWeight="bold"
          pt={{ xs: 2, md: 10 }}
          pb={{ xs: 1, md: 3 }}>
          Wer soll die Unterlagen zahlen?
        </Typography>
      </Box>

      <DialogContent
        sx={{
          bgcolor: 'transparent',
          mt: { xs: -6, sm: -10 },
          mb: '4rem',
          px: { xs: 6, sm: '2rem !important', md: '4rem !important' }
        }}>
        <Grid container spacing={8} mb={5}>
          <Grid item xs={12} md={6}>
            <Box
              sx={{
                bgcolor: 'white',
                borderRadius: 2,
                boxShadow: '0 3px 5px 0px #bbb',
                p: { xs: 4, sm: 5 },
                display: 'flex',
                flexDirection: 'column',
                height: '100%'
              }}>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Dein Kunde bezahlt{' '}
                <Chip
                  label="NEU"
                  size="small"
                  sx={{
                    bgcolor: '#FFD600',
                    color: '#000',
                    fontWeight: 'bold',
                    fontSize: '0.75rem',
                    height: '20px',
                    ml: 1,
                    borderRadius: '12px',
                    '& .MuiChip-label': { px: 1 }
                  }}
                />
              </Typography>

              <Box
                component="ul"
                sx={{
                  minHeight: '100px',
                  pl: 6,
                  mb: 5,
                  fontSize: '14px',
                  lineHeight: 1.6
                }}>
                <li>
                  Du bist nur für die Bestellvorbereitung zuständig, dein Kunde bestätigt und
                  bezahlt.
                </li>
                <li>Wir übernehmen das Rechnungswesen.</li>
              </Box>

              <Button
                variant="contained"
                fullWidth
                size="large"
                onClick={() => setOpenDocumentModal(true)}
                sx={{
                  fontWeight: 'bold',

                  fontSize: '0.95rem'
                }}>
                Weiter mit Kundenzahlung
                <Image alt="arrow" src={Arrow} />
              </Button>
              <DocumentOrderModal
                open={openDocumentModal}
                onClose={() => setOpenDocumentModal(false)}
              />

              <Divider sx={{ mt: 6, mb: 4, mx: { xs: -2, sm: -3 }, borderColor: '#222' }} />
              <Typography
                variant="body2"
                color="primary"
                sx={{
                  textAlign: 'center',
                  cursor: 'pointer',
                  fontWeight: 500
                }}>
                So funktioniert es
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={12} md={6}>
            <Box
              sx={{
                bgcolor: 'white',
                borderRadius: 2,
                boxShadow: '0 3px 5px 0px #bbb',
                p: { xs: 4, sm: 5 },
                display: 'flex',
                flexDirection: 'column',
                height: '100%'
              }}>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Du bezahlst
              </Typography>

              <Box
                component="ul"
                sx={{
                  minHeight: '100px',
                  pl: 6,
                  mb: 5,
                  fontSize: '14px',
                  lineHeight: 1.6
                }}>
                <li>Du bestellst selber mit speziellen Vertriebskonditionen.</li>
                <li>
                  Eine Sammelrechnung wird einmal im Monat an die eingestellte Rechnungsadresse
                  verschickt.
                </li>
              </Box>

              <Button
                variant="contained"
                fullWidth
                size="large"
                onClick={() => setOpenDocumentModal(true)}
                sx={{
                  fontWeight: 'bold',

                  fontSize: '0.95rem'
                }}>
                Weiter mit Sammelrechnung
                <Image alt="arrow" src={Arrow} />
              </Button>
              <Divider sx={{ mt: 6, mb: 4, mx: { xs: -2, sm: -3 }, borderColor: '#222' }} />
              <Typography
                variant="body2"
                color="primary"
                sx={{
                  textAlign: 'center',
                  cursor: 'pointer',
                  fontWeight: 500
                }}>
                So funktioniert es
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </DialogContent>
    </Dialog>
  );
}
