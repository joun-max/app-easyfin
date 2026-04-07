import * as React from 'react';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import FinanceDetailsTab from './FinanceDetailsTab';
import CalculationTab from './CalculationTab';
import DocumentsTab from './DocumentsTab';
import RepaymentPlanTab from './RepaymentPlanTab';
import { calculationOfferApi, repaymentOfferApi } from '@/services/api/private';
import { toast } from 'react-toastify';
import EasyCreditOfferMessages from './EasyCreditOfferMessages';
import EasyCreditCalculation from './EasyCreditCalculation';
import { Grid, Stack, Tooltip, Typography } from '@mui/material';
import Image from 'next/image';
import { FormatNumber } from '@/utils/Formator';
import configs from '@/configs/config';
import Translations from '@/layouts/components/Translations';

function EasyCreditOfferDetails({ activeRow, applicationId, savedOffers }) {
  const [value, setValue] = React.useState(0);
  const [calcuationResults, setCalculationResults] = React.useState(null);
  const [repaymentPlan, setRepaymentPlan] = React.useState(null);

  const [loading, setLoading] = React.useState(false);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={value}
          onChange={handleChange}
          aria-label="basic tabs example"
          variant="scrollable"
          scrollButtons="auto">
          <Tab label="Meldungen" {...a11yProps(0)} sx={{ textTransform: 'initial' }} />
          <Tab label="Berechnungen" {...a11yProps(1)} sx={{ textTransform: 'initial' }} />
          <Tab label="Unterlagen" {...a11yProps(2)} sx={{ textTransform: 'initial' }} />
          <Tab label="Tilgungsplan" {...a11yProps(3)} sx={{ textTransform: 'initial' }} />
        </Tabs>
      </Box>

      <CustomTabPanel value={value} index={0}>
        <RowDeatils activeRow={activeRow} />
        <EasyCreditOfferMessages offer={activeRow} />
      </CustomTabPanel>
      <CustomTabPanel value={value} index={1}>
        <RowDeatils activeRow={activeRow} />
        <EasyCreditCalculation offer={activeRow} />
      </CustomTabPanel>
      <CustomTabPanel value={value} index={2}>
        <RowDeatils activeRow={activeRow} />
        <Typography variant="h6" sx={{ mb: 2 }}>
          <Translations text="COMMON.COMING_SOON" />
        </Typography>
        {/* <DocumentsTab
          activeOffer={activeRow}
          applicationId={applicationId}
          savedOffers={savedOffers}
        /> */}
      </CustomTabPanel>
      <CustomTabPanel value={value} index={3}>
        <RowDeatils activeRow={activeRow} />
      </CustomTabPanel>
    </Box>
  );
}

export default EasyCreditOfferDetails;

function CustomTabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}>
      {value === index && <Box sx={{ p: 3, overflowY: 'auto', height: '45vh' }}>{children}</Box>}
    </div>
  );
}

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`
  };
}

const RowDeatils = ({ activeRow }) => {
  return (
    <Box sx={{ backgroundColor: '#f3f3f3' }}>
      <Grid
        container
        sx={{
          padding: '10px 20px',
          borderBottom: '1px solid #ccc'
        }}>
        <Grid item xs={3}>
          <Stack
            direction={'row'}
            alignItems={'center'}
            gap={2}
            data-productProviderId={activeRow?.ratenkredit?.produktanbieter?.logo?.svg}>
            <Box flexShrink={0}>
              <Box sx={{ borderRadius: '8px', boxShadow: 4 }}>
                <Image
                  src={activeRow?.ratenkredit?.produktanbieter?.logo?.svg}
                  width={20}
                  height={20}
                  //   sx={{ width: '100%', height: 'auto' }}
                  alt={`${activeRow?.ratenkredit?.produktanbieter?.name}`}
                />
              </Box>
            </Box>
            <Box>
              <Tooltip placement="top" title={activeRow?.ratenkredit?.produktanbieter?.name}>
                <Typography
                  as="p"
                  variant="label1"
                  sx={{
                    width: 250,
                    overflow: 'hidden',
                    whiteSpace: 'nowrap',
                    textOverflow: 'ellipsis'
                  }}>
                  {activeRow?.ratenkredit?.produktanbieter?.name}
                </Typography>
                <Typography as="p" variant="label4">
                  {activeRow?.ratenkredit?.produktbezeichnung}
                </Typography>
              </Tooltip>
            </Box>
          </Stack>
        </Grid>
        <Grid item xs={9}>
          <Stack direction="row" alignItems="center" flexWrap={'wrap'} gap={8}>
            <Box>
              <Stack direction={'column'} gap={1}>
                <Typography as="p" variant="label4">
                  Soll / Effektiv
                </Typography>
                <Typography as="p" variant="label3">
                  {activeRow?.gesamtkonditionen?.sollzins}% /{' '}
                  {activeRow?.gesamtkonditionen?.effektivzins}%
                </Typography>
              </Stack>
            </Box>
            <Box>
              <Stack direction={'column'} gap={1}>
                <Typography as="p" variant="label4">
                  Monatliche Rate
                </Typography>
                <Typography as="p" variant="label3">
                  {FormatNumber(activeRow?.gesamtkonditionen?.rateMonatlich)} {configs.currency}
                </Typography>
              </Stack>
            </Box>
            <Box>
              <Stack direction={'column'} gap={1}>
                <Typography as="p" variant="label4">
                  Provision
                </Typography>
                <Typography as="p" variant="label3">
                  {activeRow?.provisionKundenbetreuerRelativ} %
                </Typography>
              </Stack>
            </Box>
            <Box>
              <Stack direction={'column'} gap={1}>
                <Typography as="p" variant="label4">
                  Schlussrate
                </Typography>
                <Typography as="p" variant="label3">
                  {FormatNumber(activeRow?.ratenkredit?.schlussrate)} {configs.currency}
                </Typography>
              </Stack>
            </Box>
            <Box>
              <Stack direction={'column'} gap={1}>
                <Typography as="p" variant="label4">
                  Auszahlungsbetrag
                </Typography>
                <Typography as="p" variant="label3">
                  {FormatNumber(activeRow?.gesamtkonditionen?.auszahlungsbetrag)}
                  {configs.currency}
                </Typography>
              </Stack>
            </Box>
            <Box>
              <Stack direction={'column'} gap={1}>
                <Typography as="p" variant="label4">
                  Nettokreditbetrag
                </Typography>
                <Typography as="p" variant="label3">
                  {FormatNumber(activeRow?.gesamtkonditionen?.nettokreditbetrag)} {configs.currency}
                </Typography>
              </Stack>
            </Box>
            <Box>
              <Stack direction={'column'} gap={1}>
                <Typography as="p" variant="label4">
                  Gesamtlaufzeit
                </Typography>
                <Typography as="p" variant="label3">
                  {activeRow?.gesamtkonditionen?.laufzeitInMonaten}
                </Typography>
              </Stack>
            </Box>
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
};
