import React, { useState } from 'react';
import EuropaceLogo from '@/images/europace_logo.svg';
import Prohyp from '@/images/prohyp.svg';
import { Stack, Box, IconButton, Typography } from '@mui/material';
import Image from 'next/image';
import styles from '@/styles/components/Import.module.css';
import EuropaseImport from './europace/import';

function ImportSelection({
  close,
  integrations,
  reload = false,
  setReload = undefined,
  service = 'BAUFI_SMART'
}) {
  const [selectedIntegration, setSelectedIntegration] = useState(null);

  const handleSelection = (i) => {
    setSelectedIntegration(i);
  };

  return (
    <>
      {!selectedIntegration && (
        <>
          <Stack direction={'row'} justifyContent="space-between" mb={8}>
            <Box>
              <Typography as="h4" variant="h6">
                Select Integration to import
              </Typography>
            </Box>
            <Box>
              <IconButton onClick={close} size="small">
                <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M20.48 3.512a11.97 11.97 0 0 0-8.486-3.514C5.366-.002-.007 5.371-.007 11.999c0 3.314 1.344 6.315 3.516 8.487A11.97 11.97 0 0 0 11.995 24c6.628 0 12.001-5.373 12.001-12.001c0-3.314-1.344-6.315-3.516-8.487m-1.542 15.427a9.8 9.8 0 0 1-6.943 2.876c-5.423 0-9.819-4.396-9.819-9.819a9.8 9.8 0 0 1 2.876-6.943a9.8 9.8 0 0 1 6.942-2.876c5.422 0 9.818 4.396 9.818 9.818a9.8 9.8 0 0 1-2.876 6.942z"></path>
                  <path
                    fill="currentColor"
                    d="m13.537 12l3.855-3.855a1.091 1.091 0 0 0-1.542-1.541l.001-.001l-3.855 3.855l-3.855-3.855A1.091 1.091 0 0 0 6.6 8.145l-.001-.001l3.855 3.855l-3.855 3.855a1.091 1.091 0 1 0 1.541 1.542l.001-.001l3.855-3.855l3.855 3.855a1.091 1.091 0 1 0 1.542-1.541l-.001-.001z"></path>
                </svg>
              </IconButton>
            </Box>
          </Stack>
          <Stack direction={'row'} alignItems={'center'} justifyContent={'start'} gap={4}>
            <Box>
              <Box className={styles.selection} onClick={() => handleSelection('EP2')}>
                <Image src={EuropaceLogo} fill={1} alt="Europace" className={styles.intImage} />
              </Box>
            </Box>
            <Box>
              <Box className={styles.selection} onClick={() => handleSelection('prohyp')}>
                <Image src={Prohyp} fill={1} alt="Prohyp" className={styles.intImage} />
              </Box>
            </Box>
          </Stack>
        </>
      )}

      {selectedIntegration === 'EP2' && (
        <EuropaseImport
          close={close}
          integrations={integrations}
          reload={reload}
          setReload={setReload}
          backToSelection={() => setSelectedIntegration(null)}
        />
      )}
    </>
  );
}

export default ImportSelection;
