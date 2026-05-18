import '@fontsource/roboto';
import '@fontsource/roboto/300.css'; // Light
import '@fontsource/roboto/400.css'; // Regular
import '@fontsource/roboto/500.css'; // Medium (500)
import '@fontsource/roboto/700.css'; // Bold

const Typography = (theme) => {
  return {
    htmlFontSize: 16,
    pxToRem: (value) => `${parseInt(value) / 16}rem`,
    fontFamily: "'Roboto', sans-serif",
    h1: {
      fontWeight: 700,
      fontSize: '2.5rem',
      color: theme.palette.text.primary
    },
    h2: {
      fontWeight: 700,
      fontSize: '2rem',
      color: theme.palette.text.primary
    },
    h3: {
      fontWeight: 700,
      fontSize: '1.75rem',
      color: theme.palette.text.primary
    },
    h4: {
      fontWeight: 700,
      fontSize: '1.5rem',
      color: theme.palette.text.primary
    },
    h5: {
      fontWeight: 700,
      fontSize: '1.25rem',
      color: theme.palette.text.primary
    },
    h6: {
      fontWeight: 700,
      fontSize: '1.125rem',
      color: theme.palette.text.primary
    },
    subtitle1: {
      color: theme.palette.text.primary,
      fontSize: '11px',
      fontWeight: 500,
      lineHeight: '11px !important'
    },
    subtitle2: {
      color: theme.palette.text.primary,
      fontSize: '13px',
      fontWeight: '700 !important',
      lineHeight: '14px !important'
    },
    body1: {
      color: theme.palette.text.primary,
      fontFamily: "'Roboto', sans-serif",
      fontSize: '16px',
      fontWeight: 400,
      verticalAlign: 'inherit'
    },
    body2: {
      color: theme.palette.text.primary,
      fontSize: '16px',
      fontWeight: 500,
      lineHeight: '16px !important'
    },
    label1: {
      color: theme.palette.text.primary,
      fontSize: '15px',
      fontWeight: 700,
      lineHeight: '16px !important',
      display: 'block'
    },
    label2: {
      color: theme.palette.text.primary,
      fontSize: '15px',
      fontWeight: 500,
      lineHeight: '16px !important',
      display: 'block !important'
    },
    label3: {
      color: theme.palette.text.primary,
      fontSize: '14px',
      fontWeight: 700,
      lineHeight: '16px !important',
      display: 'block !important'
    },
    label4: {
      color: theme.palette.text.primary,
      fontSize: '12px',
      fontWeight: 500,
      lineHeight: '16px !important',
      display: 'block !important'
    },
    label5: {
      color: theme.palette.text.primary,
      fontSize: '14px',
      fontWeight: 400,
      lineHeight: '16px !important',
      display: 'block !important'
    },
    button: {
      color: theme.palette.text.primary
    },
    caption: {
      color: theme.palette.text.secondary
    },
    overline: {
      color: theme.palette.text.secondary
    }
  };
};

export default Typography;
