import React, { useState } from 'react';
import EuropaceLogo from '@/images/europace_logo.svg';
import Prohyp from '@/images/prohyp.svg';
import { Stack, Box, IconButton, Typography, Button } from '@mui/material';
import Image from 'next/image';
import styles from '@/styles/components/Import.module.css';
import EuropaseImport from './europace/import';
import ProhypImport from './prohyp/import';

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

          <Box className={styles.container}>
            <Box className={styles.card} onClick={() => handleSelection('EP2')}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="1em"
                height="1em"
                viewBox="0 0 24 24"
                className={styles.icon}>
                <path d="M0 0h24v24H0z" fill="none" />
                <path
                  fill="none"
                  stroke="currentColor"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="m7 12l5 5l-1.5 1.5a3.536 3.536 0 1 1-5-5zm10 0l-5-5l1.5-1.5a3.536 3.536 0 1 1 5 5zM3 21l2.5-2.5m13-13L21 3m-11 8l-2 2m5 1l-2 2"
                />
              </svg>

              <Box className={styles.selection}>
                <Image src={EuropaceLogo} fill={1} alt="Europace" className={styles.intImage} />
              </Box>

              <Button fullWidth variant="contained" onClick={() => handleSelection('EP2')}>
                Proceed
              </Button>
            </Box>

            <Box className={styles.card} onClick={() => handleSelection('prohyp')}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="1em"
                height="1em"
                viewBox="0 0 24 24"
                className={styles.icon}>
                <path d="M0 0h24v24H0z" fill="none" />
                <path
                  fill="none"
                  stroke="currentColor"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="m7 12l5 5l-1.5 1.5a3.536 3.536 0 1 1-5-5zm10 0l-5-5l1.5-1.5a3.536 3.536 0 1 1 5 5zM3 21l2.5-2.5m13-13L21 3m-11 8l-2 2m5 1l-2 2"
                />
              </svg>

              <Box className={styles.selection}>
                <Image src={Prohyp} fill={1} alt="Prohyp" className={styles.intImage} />
              </Box>

              <Button fullWidth variant="contained" onClick={() => handleSelection('prohyp')}>
                Proceed
              </Button>
            </Box>
          </Box>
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
      {selectedIntegration === 'prohyp' && (
        <ProhypImport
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
