import { CsSelect, CsTextField } from '@/@core/components/styledComponents';
import Translations from '@/layouts/components/Translations';
import {
  Card,
  CardContent,
  CardHeader,
  FormControl,
  Grid,
  MenuItem,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  Button,
  ButtonGroup
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { buildTree, countries, euCountry, serverDateFormat } from '@/utils/hepler';
import { ToastContainer, toast } from 'react-toastify';
import GerneralCustomer from './GerneralCustomer';
import BusinesCustomer from './BusinesCustomer';
import { partnerAllActiveApi } from '@/services/api/private';

function NewCustomer() {
  const [alignment, setAlignment] = React.useState('Private');
  const [partners, setPartners] = useState([]);

  const handleChange = (event, newAlignment) => {
    setAlignment(newAlignment);
  };

  const getAllPartners = async () => {
    try {
      let res = await partnerAllActiveApi();
      if (res && res.success) {
        setPartners(res.data.partners);
      } else {
        toast.error('Es konnten nicht alle Partner abgerufen werden');
      }
    } catch (error) {
      toast.error(error);
      console.log('CATCH ERROR ALL PARTNER', error);
    }
  };

  useEffect(() => {
    getAllPartners();
  }, []);

  return (
    <Card>
      <CardHeader title="Neuer Kunde" />
      <CardContent>
        <Grid container spacing={4}>
          <Grid item xs={12}>
            <ButtonGroup variant="contained" fullWidth aria-label="Basic button group">
              <Button
                variant={alignment === 'Private' ? 'contained' : 'outlined'}
                onClick={() => setAlignment('Private')}>
                {' '}
                <Translations text="CUSTOMERS.PRIVATE_CUSTOMER" />
              </Button>
              <Button
                variant={alignment !== 'Private' ? 'contained' : 'outlined'}
                onClick={() => setAlignment('Guest')}>
                <Translations text="CUSTOMERS.BUSINSS_CUSTOMER" />
              </Button>
            </ButtonGroup>
          </Grid>

          {alignment === 'Private' ? (
            <Grid item xs={12}>
              <GerneralCustomer partners={partners} tree={buildTree(partners)} />
            </Grid>
          ) : (
            <Grid item xs={12}>
              <BusinesCustomer partners={partners} tree={buildTree(partners)} />
            </Grid>
          )}
        </Grid>
      </CardContent>
    </Card>
  );
}

export default NewCustomer;
