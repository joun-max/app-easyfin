import { Box, Button, Stack, Typography } from '@mui/material';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';

import styles from '@/styles/components/BankHeader.module.css';
import Image from 'next/image';

export default function BankDocHeader({
  bankName,
  bankInitial = 'S',
  onPdfClick,
  onTextClick,
  bankDocuments,
  activeOffer,
  downloadPdf,
  copyAsText
}) {
  return (
    <Box className={styles.container}>
      
      <Stack direction={'row'} alignItems={'center'} gap={1}>
        {activeOffer?.produktAnbieter?._links?.logo?.href ? (
          <Image
            src={activeOffer?.produktAnbieter?._links?.logo?.href}
            width={20}
            height={20}
            alt={activeOffer?.produktAnbieter?.name}
          />
        ) : (
          <Typography className={styles.logoText}>{bankInitial}</Typography>
        )}
        <Typography as="p" sx={{ fontSize: '11px', fontWeight: 500 }}>
          {activeOffer?.produktAnbieter?.name}
        </Typography>
      </Stack>

      <Typography className={styles.bankName}>{bankName}</Typography>

      <Button
        title="Liste als PDF mit Briefkopf drucken"
        onClick={downloadPdf}
        className={styles.pdfButton}>
        <PictureAsPdfOutlinedIcon className={styles.pdfIcon} />
        PDF
      </Button>

      <Button
        title="Liste als Text in Zwischenablage"
        onClick={copyAsText}
        className={styles.textButton}>
        Text
      </Button>
    </Box>
  );
}
