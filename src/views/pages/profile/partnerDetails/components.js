import { Box, Button, Grid, Stack, Tooltip, Typography, useTheme, Skeleton } from '@mui/material';
import { Icon } from '@iconify/react';
import Link from 'next/link';
import Translations from '@/layouts/components/Translations';
export const InfoCard = ({ title, value, description = undefined, link = false, loading }) => {
  return (
    <div className={`PP-card-container ${value !== 'N/A' ? '' : ''}`}>
      {value !== 'N/A' ? (
        <div className="PP-icon-wrapper">
          <Icon
            icon="emojione-monotone:smiling-face"
            width="40"
            height="40"
            style={{ color: '#65d054' }}
          />
        </div>
      ) : (
        <div className="PP-icon-wrapper">
          <Icon
            icon="emojione-monotone:frowning-face"
            width="40"
            height="40"
            style={{ color: '#d06f54' }}
          />
        </div>
      )}

      <div className="PP-content">
        <div className="PP-title">
          <Typography as="p" variant="body2">
            {title}
          </Typography>
        </div>
        {link && value !== 'N/A' ? (
          <Link href={value}>
            <Typography as="p" className="PP-description">
              {loading ? (
                <>
                  <Skeleton variant="text" animation="wave" width="150px" />
                </>
              ) : (
                <>
                  {value}{' '}
                  {link && value !== 'N/A' && (
                    <Icon icon="humbleicons:external-link" width="18" height="18" />
                  )}
                </>
              )}
            </Typography>
          </Link>
        ) : (
          <Typography as="p" className="PP-description">
            {loading ? (
              <>
                <Skeleton variant="text" animation="wave" width="150px" />
              </>
            ) : (
              <>{value}</>
            )}
          </Typography>
        )}
      </div>
      <div className="PP-help-icon">
        {description && (
          <Tooltip placement="top" title={description}>
            <Icon icon="material-symbols:info-outline-rounded" width="20" height="20" />
          </Tooltip>
        )}
      </div>
    </div>
  );
};

export const CardTitle = ({ title, description }) => {
  return (
    <Stack direction="row" alignItems={'center'} gap={4} mb={2}>
      <Typography as="p" variant="body1" fontWeight={600}>
        {title}
      </Typography>
      <Box>
        {description && (
          <Tooltip
            placement="top"
            title={
              <Translations text="ACTIVELIST.OVERVIEW.QUALIFICATION.SECTION_34D_DESCRIPTION" />
            }>
            <Icon icon="material-symbols:info-outline-rounded" width={20} height={20} />
          </Tooltip>
        )}
      </Box>
    </Stack>
  );
};

export const DocumentCard = ({ name, fileName, fileType, fileSize, link, loading }) => {
  const theme = useTheme();
  const showIcom = () => {
    switch (fileType) {
      case 'image/jpeg':
      case 'image/jpg':
      case 'image/png':
      case 'image/webp':
        return <Icon icon="mdi-light:image" width="30" height="30" color="#1A83CB" />;

      case 'application/pdf':
        return <Icon icon="qlementine-icons:pdf-16" width="30" height="30" color="#1A83CB" />;

      default:
        return <Skeleton variant="rectangle" animation="wave" width={'55px'} height={'30px'} />;
    }
  };

  return (
    <Box className="PP-document-container">
      <Stack direction="row" alignItems="center" gap={4} flexWrap={'wrap'}>
        <Box>
          {loading ? (
            <Skeleton variant="rectangle" animation="wave" width={'55px'} height={'30px'} />
          ) : (
            <Box className="PP-image-container">{showIcom()}</Box>
          )}
        </Box>
        <Box>
          <Typography as="p" variant="h6" mb={1}>
            {name}
          </Typography>
          <Stack direction="row" alignItems="center" gap={3}>
            <Box>
              <Typography as="p" variant="label4">
                {loading ? (
                  <Skeleton variant="text" animation="wave" width={'150px'} />
                ) : (
                  <>{fileName}</>
                )}
              </Typography>
            </Box>
            <Box>
              <Icon icon="fluent:line-horizontal-1-dashes-16-regular" width="18" height="18" />
            </Box>
            <Box>
              <Typography as="p" variant="label4">
                {loading ? (
                  <Skeleton variant="text" animation="wave" width={'150px'} />
                ) : (
                  <>{fileSize ? (fileSize / 1024).toFixed(2) + ' KB' : 'N/A'}</>
                )}
              </Typography>
            </Box>
          </Stack>
        </Box>
        <Box sx={{ marginLeft: { xs: 'unset', sm: 'auto' } }}>
          {link && (
            <Link href={link} target="_blank" rel="noopener noreferrer">
              <Button variant="outlined">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="1.5em"
                  height="1.5em"
                  style={{ marginRight: '5px' }}
                  viewBox="0 0 24 24">
                  <path
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.1}
                    d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M7 11l5 5l5-5m-5-7v12"></path>
                </svg>
                <Translations text="ACTIVELIST.OVERVIEW.DOCUMENTS.VIEW_FILE" />
              </Button>
            </Link>
          )}
        </Box>
      </Stack>
    </Box>
  );
};
