import { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Switch,
  IconButton,
  Chip,
  Grid,
  AppBar,
  Toolbar,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Fade,
  alpha,
  createTheme,
  ThemeProvider,
  CssBaseline
} from '@mui/material';
import {
  Visibility as VisibilityIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  OpenInNew as OpenInNewIcon,
  Add as AddIcon,
  AccountBalance as AccountBalanceIcon
} from '@mui/icons-material';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#185FA5',
      light: '#378ADD',
      dark: '#0C447C',
      contrastText: '#ffffff'
    },
    secondary: {
      main: '#0F6E56',
      light: '#1D9E75',
      dark: '#085041',
      contrastText: '#ffffff'
    },
    error: {
      main: '#A32D2D',
      light: '#E24B4A'
    },
    background: {
      default: '#F4F6F9',
      paper: '#ffffff'
    },
    text: {
      primary: '#1a2540',
      secondary: '#5F6880'
    },
    divider: 'rgba(24, 95, 165, 0.12)'
  },
  typography: {
    fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
    h5: { fontWeight: 700, letterSpacing: '-0.3px' },
    h6: { fontWeight: 700, fontSize: '1rem', letterSpacing: '-0.2px' },
    subtitle2: { fontWeight: 500, fontSize: '0.75rem', letterSpacing: '0.4px' },
    body2: { fontSize: '0.8rem' }
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          border: '1px solid rgba(24, 95, 165, 0.1)',
          boxShadow: '0 2px 8px rgba(24, 95, 165, 0.06)',
          transition: 'all 0.22s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 8px 24px rgba(24, 95, 165, 0.14)',
            borderColor: 'rgba(24, 95, 165, 0.25)'
          }
        }
      }
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          fontSize: '0.8rem',
          borderRadius: 8,
          letterSpacing: '0.1px'
        }
      }
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600, fontSize: '0.68rem' }
      }
    },
    MuiSwitch: {
      styleOverrides: {
        switchBase: {
          '&.Mui-checked': { color: '#185FA5' },
          '&.Mui-checked + .MuiSwitch-track': { backgroundColor: '#185FA5' }
        }
      }
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: 'linear-gradient(135deg, #0C447C 0%, #185FA5 100%)',
          boxShadow: '0 2px 20px rgba(12, 68, 124, 0.3)'
        }
      }
    }
  }
});

const initialAccounts = [
  { id: 1, name: 'Forumn', code: 'XZZ43', live: false },
  { id: 2, name: 'qp', code: 'OTY88', live: false },
  { id: 3, name: 'collatral', code: 'LGO77', live: false },
  { id: 4, name: 'abk', code: 'XTG38', live: false },
  { id: 5, name: 'fondfinance', code: 'ACP40', live: false },
  { id: 6, name: 'Kai Ep', code: 'USU27', live: false },
  { id: 7, name: 'JH0HNN', code: 'OIF70', live: false },
  { id: 8, name: 'Forum-2', code: 'FFD93', live: false }
];

const avatarColors = [
  '#185FA5',
  '#0F6E56',
  '#854F0B',
  '#993556',
  '#533AB7',
  '#3B6D11',
  '#993C1D',
  '#185FA5'
];

function getInitials(name) {
  return name
    .split(/[\s-]/)
    .map((w) => w[0]?.toUpperCase())
    .slice(0, 2)
    .join('');
}

function AccountCard({ account, index, onToggle, onDelete }) {
  return (
    <Fade in timeout={300 + index * 60}>
      <Card>
        <CardContent sx={{ pb: 1 }}>
          {/* Header */}
          <Box display="flex" alignItems="flex-start" justifyContent="space-between" mb={1.5}>
            <Box display="flex" alignItems="center" gap={1.2}>
              <Box
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: '10px',
                  background: alpha(avatarColors[index % avatarColors.length], 0.12),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                <Typography
                  sx={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    color: avatarColors[index % avatarColors.length],
                    letterSpacing: '0.5px'
                  }}>
                  {getInitials(account.name)}
                </Typography>
              </Box>
              <Box>
                <Typography variant="h6" color="text.primary" lineHeight={1.2}>
                  {account.name}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    fontFamily: "'DM Mono', monospace",
                    color: 'text.secondary',
                    fontSize: '0.7rem',
                    letterSpacing: '0.5px',
                    background: (t) => alpha(t.palette.primary.main, 0.07),
                    px: 0.7,
                    py: 0.2,
                    borderRadius: 1
                  }}>
                  {account.code}
                </Typography>
              </Box>
            </Box>

            <Box>
              <Tooltip title="View details">
                <IconButton
                  size="small"
                  sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main' } }}>
                  <VisibilityIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </Tooltip>
              <Tooltip title="Edit account">
                <IconButton
                  size="small"
                  sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main' } }}>
                  <EditIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>

          {/* Environment toggle */}
          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            sx={{
              background: (t) => alpha(t.palette.primary.main, 0.04),
              border: (t) => `1px solid ${alpha(t.palette.primary.main, 0.1)}`,
              borderRadius: 2,
              px: 1.5,
              py: 0.8
            }}>
            <Typography variant="body2" color="text.secondary" fontWeight={500}>
              Environment
            </Typography>
            <Box display="flex" alignItems="center" gap={0.5}>
              <Chip
                label="Test"
                size="small"
                variant={account.live ? 'outlined' : 'filled'}
                sx={{
                  height: 20,
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  ...(account.live
                    ? { borderColor: 'divider', color: 'text.secondary' }
                    : {
                        background: (t) => alpha(t.palette.primary.main, 0.12),
                        color: 'primary.dark',
                        border: 'none'
                      })
                }}
              />
              <Switch size="small" checked={account.live} onChange={() => onToggle(account.id)} />
              <Chip
                label="Live"
                size="small"
                variant={account.live ? 'filled' : 'outlined'}
                sx={{
                  height: 20,
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  ...(account.live
                    ? {
                        background: (t) => alpha(t.palette.secondary.main, 0.15),
                        color: 'secondary.dark',
                        border: 'none'
                      }
                    : { borderColor: 'divider', color: 'text.secondary' })
                }}
              />
            </Box>
          </Box>
        </CardContent>

        <CardActions sx={{ px: 2, pb: 2, pt: 0.5, gap: 1 }}>
          <Button
            size="small"
            variant="outlined"
            color="primary"
            startIcon={<OpenInNewIcon sx={{ fontSize: '14px !important' }} />}
            sx={{
              flex: 1,
              borderColor: (t) => alpha(t.palette.primary.main, 0.35),
              '&:hover': {
                borderColor: 'primary.main',
                background: (t) => alpha(t.palette.primary.main, 0.06)
              }
            }}>
            Anmeldung
          </Button>
          <Button
            size="small"
            variant="outlined"
            color="error"
            startIcon={<DeleteIcon sx={{ fontSize: '14px !important' }} />}
            onClick={() => onDelete(account)}
            sx={{
              flex: 1,
              borderColor: (t) => alpha(t.palette.error.main, 0.35),
              color: 'error.main',
              '&:hover': {
                borderColor: 'error.main',
                background: (t) => alpha(t.palette.error.main, 0.06)
              }
            }}>
            Löschen
          </Button>
        </CardActions>
      </Card>
    </Fade>
  );
}

export default function EuropaceAccounts() {
  const [accounts, setAccounts] = useState(initialAccounts);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const handleToggle = (id) => {
    setAccounts((prev) => prev.map((a) => (a.id === id ? { ...a, live: !a.live } : a)));
  };

  const handleDelete = (account) => setDeleteTarget(account);

  const confirmDelete = () => {
    setAccounts((prev) => prev.filter((a) => a.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  const liveCount = accounts.filter((a) => a.live).length;

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', background: 'background.default' }}>
        {/* Top Bar */}
        <AppBar position="static" elevation={0}>
          <Toolbar sx={{ gap: 1.5 }}>
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: '8px',
                background: 'rgba(255,255,255,0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
              <AccountBalanceIcon sx={{ fontSize: 18, color: '#fff' }} />
            </Box>
            <Typography variant="h6" sx={{ color: '#fff', fontWeight: 700, flexGrow: 1 }}>
              Europace integration accounts
            </Typography>

            {/* Stats chips */}
            <Chip
              label={`${accounts.length} accounts`}
              size="small"
              sx={{
                background: 'rgba(255,255,255,0.15)',
                color: '#fff',
                fontSize: '0.72rem',
                fontWeight: 600,
                borderRadius: '6px'
              }}
            />
            {liveCount > 0 && (
              <Chip
                label={`${liveCount} live`}
                size="small"
                sx={{
                  background: alpha('#1D9E75', 0.35),
                  color: '#A0F0D0',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  borderRadius: '6px'
                }}
              />
            )}

            <Button
              variant="contained"
              startIcon={<AddIcon />}
              size="small"
              sx={{
                background: 'rgba(255,255,255,0.18)',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.3)',
                backdropFilter: 'blur(4px)',
                ml: 1,
                '&:hover': {
                  background: 'rgba(255,255,255,0.28)'
                }
              }}>
              Add new account
            </Button>
          </Toolbar>
        </AppBar>

        {/* Content */}
        <Box sx={{ p: 3, background: 'background.default', minHeight: 'calc(100vh - 64px)' }}>
          <Grid container spacing={2.5}>
            {accounts.map((account, i) => (
              <Grid item xs={12} sm={6} md={4} key={account.id}>
                <AccountCard
                  account={account}
                  index={i}
                  onToggle={handleToggle}
                  onDelete={handleDelete}
                />
              </Grid>
            ))}
          </Grid>
        </Box>
      </Box>

      {/* Delete confirmation dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        PaperProps={{
          sx: { borderRadius: 3, minWidth: 360 }
        }}>
        <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>Delete account</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete <strong>{deleteTarget?.name}</strong> (
            {deleteTarget?.code})? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 1, gap: 1 }}>
          <Button
            onClick={() => setDeleteTarget(null)}
            variant="outlined"
            size="small"
            sx={{ borderRadius: 2 }}>
            Cancel
          </Button>
          <Button
            onClick={confirmDelete}
            variant="contained"
            color="error"
            size="small"
            sx={{ borderRadius: 2 }}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </ThemeProvider>
  );
}
