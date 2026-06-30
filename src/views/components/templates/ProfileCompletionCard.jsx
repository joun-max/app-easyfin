import { Box, Button, Chip, CircularProgress, Typography } from '@mui/material';

import styles from '@/styles/components/ProfileCompletionCard.module.css';

export default function ProfileCompletionCard({
  progress = 38,
  completed = 3,
  total = 8,
  businessType = 'Einzelunternehmer',
  missingFields = [],
  onCompleteProfile
}) {
  return (
    <Box className={styles.container}>
      <Box className={styles.progressWrapper}>
        <Box className={styles.progressCircle}>
          <CircularProgress
            variant="determinate"
            value={100}
            size={64}
            thickness={5}
            className={styles.progressBackground}
          />

          <CircularProgress
            variant="determinate"
            value={progress}
            size={64}
            thickness={5}
            className={styles.progressValue}
          />

          <Typography className={styles.progressText}>
            {progress ? Math.round(progress) : 0}%
          </Typography>
        </Box>
      </Box>

      <Box className={styles.content}>
        <Typography className={styles.title}>Ihr Profil ist noch nicht vervollständigt</Typography>

        <Typography className={styles.subtitle}>
          Onboarding zu {progress ? Math.round(progress) : 0}% abgeschlossen ({completed}/{total})
          · {businessType}
        </Typography>

        <Box className={styles.tags}>
          {missingFields.map((item) => (
            <Chip key={item} label={`○ ${item}`} className={styles.tag} />
          ))}
        </Box>
      </Box>

      <Button
        variant="contained"
        disableElevation
        className={styles.button}
        onClick={onCompleteProfile}>
        Profil vervollständigen →
      </Button>
    </Box>
  );
}
