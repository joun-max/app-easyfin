import { Box, IconButton, Typography } from '@mui/material';

import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import CloseIcon from '@mui/icons-material/Close';

import styles from '@/styles/components/CustomerPortalPreviewHeader.module.css';

export default function CustomerPortalPreviewHeader({ onClose }) {
  return (
    <Box className={styles.header}>
      <Box className={styles.iconWrapper}>
        <VisibilityOutlinedIcon className={styles.icon} />
      </Box>

      <Box className={styles.content}>
        <Typography className={styles.title}>Kundenportal-Vorschau</Typography>

        <Typography className={styles.subtitle}>
          So sieht der Empfänger seine Dokumentenakte
        </Typography>
      </Box>

      <IconButton onClick={onClose} className={styles.closeButton}>
        <CloseIcon fontSize="small" />
      </IconButton>
    </Box>
  );
}
