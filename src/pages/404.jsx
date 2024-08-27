import React from 'react';
import Link from 'next/link';
import { Button, Typography } from '@mui/material';

function Index() {
  return (
    <div className="text-center d-flex flex-column" style={{ height: '70vh' }}>
      <div className="col-xxl-6 col-lg-7 m-auto">
        <Typography as="h2" variant="h2" mb={3}>
          Hoppla...Etwas geht schief.
        </Typography>
        <Typography mb={5} textTransform={'capitalize'}>
          DIE VON IHNEN GEWÜNSCHTE SEITE KONNTE NICHT GEFUNDEN WERDEN
        </Typography>
        <Link href="/dashboard" color="inherit">
          <Button variant="outlined">
            <Typography as="p">Zurück zuhause</Typography>
          </Button>
        </Link>
      </div>
    </div>
  );
}

export default Index;
