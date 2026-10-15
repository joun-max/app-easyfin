import { Box, Grid, InputAdornment, Paper, TextField, Typography } from '@mui/material';

const socialPlatforms = [
  {
    name: 'linkedin',
    label: 'LinkedIn',
    placeholder: 'https://www.linkedin.com/in/...',
    icon: 'mdi/linkedin',
    color: '#0A66C2'
  },
  {
    name: 'xing',
    label: 'XING',
    placeholder: 'https://www.xing.com/profile/...',
    icon: 'simple-icons/xing',
    color: '#006567'
  },
  {
    name: 'instagram',
    label: 'Instagram',
    placeholder: 'https://www.instagram.com/...',
    icon: 'mdi/instagram',
    color: '#C13584'
  },
  {
    name: 'facebook',
    label: 'Facebook',
    placeholder: 'https://www.facebook.com/...',
    icon: 'mdi/facebook',
    color: '#1877F2'
  },
  {
    name: 'tiktok',
    label: 'TikTok',
    placeholder: 'https://www.tiktok.com/@...',
    icon: 'simple-icons/tiktok',
    color: '#111111'
  },
  {
    name: 'youtube',
    label: 'YouTube',
    placeholder: 'https://www.youtube.com/@...',
    icon: 'mdi/youtube',
    color: '#FF0000'
  },
  {
    name: 'x',
    label: 'X (Twitter)',
    placeholder: 'https://x.com/...',
    icon: 'simple-icons/x',
    color: '#000000'
  },
  {
    name: 'snapchat',
    label: 'Snapchat',
    placeholder: 'https://www.snapchat.com/add/...',
    icon: 'mdi/snapchat',
    color: '#D9E600'
  }
];

function IconifySvg({ icon, color }) {
  const iconUrl = `https://api.iconify.design/${icon}.svg` + `?color=${encodeURIComponent(color)}`;

  return (
    <Box
      component="img"
      src={iconUrl}
      alt=""
      aria-hidden="true"
      sx={{
        display: 'block',
        width: 20,
        height: 20
      }}
    />
  );
}

export default function SocialMediaSection({ formik }) {
  const socialMedia = formik.values.socialMedia ?? {};

  return (
    <Paper
      elevation={1}
      sx={{
        p: 3,
        borderRadius: 1,
        backgroundColor: '#fff'
      }}>
      <Typography fontWeight={600} fontSize={16}>
        Social Media
      </Typography>

      <Typography
        variant="body2"
        color="text.secondary"
        sx={{
          lineHeight: 1.2,
          mb: 4
        }}>
        Profil-URL oder Handle je Plattform – wird für die Kundenvernetzung genutzt. Mindestens ein
        Profil zählt zur Vollständigkeit.
      </Typography>

      <Grid container spacing={3}>
        {socialPlatforms.map((platform) => {
          const fieldName = `socialMedia.${platform.name}`;

          const touched = formik.touched.socialMedia?.[platform.name];

          const error = formik.errors.socialMedia?.[platform.name];

          return (
            <Grid item xs={12} sm={6} md={4} key={platform.name}>
              <TextField
                fullWidth
                size="small"
                name={fieldName}
                label={platform.label}
                placeholder={platform.placeholder}
                value={socialMedia[platform.name] ?? ''}
                onChange={(event) => formik.setFieldValue(fieldName, event.target.value)}
                onBlur={() => formik.setFieldTouched(fieldName, true)}
                error={Boolean(touched && error)}
                helperText={touched && error ? error : ''}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Box
                        sx={{
                          width: 20,
                          height: 20,
                          borderRadius: 0.75,
                          backgroundColor: platform.color,
                          display: 'grid',
                          placeItems: 'center',
                          flexShrink: 0
                        }}>
                        <IconifySvg icon={platform.icon} color="#FFFFFF" />
                      </Box>
                    </InputAdornment>
                  )
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '4px',
                    backgroundColor: '#fffdf5'
                  },
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#e5a900'
                  },
                  '& .MuiInputLabel-root': {
                    color: '#a56b00'
                  }
                }}
              />
            </Grid>
          );
        })}
      </Grid>
    </Paper>
  );
}
