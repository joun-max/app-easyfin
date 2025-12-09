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

function OfferDetails({ activeRow, applicationId, savedOffers }) {
  const [value, setValue] = React.useState(0);
  const [calcuationResults, setCalculationResults] = React.useState(null);
  const [repaymentPlan, setRepaymentPlan] = React.useState(null);

  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (activeRow) {
      setLoading(true);
      fetchCalculation(activeRow);
      fetchPaymentPlan(activeRow);
    }
  }, [activeRow]);

  const fetchCalculation = async (data) => {
    if (!data) return;
    try {
      let offerData = !data?.id ? data?._links?._self?.href.split('/') : [];
      let offerN = offerData[offerData.length - 1];
      let sentData = {
        integrationId: data?.pool?.id,
        caseId: data?.pool?.caseId,
        offerListId: data?.ergebnislisteId,
        offerNumber: data?.id ? data?.offerNumber : offerN,
        offerId: data?.id
      };
      let res = await calculationOfferApi(applicationId, sentData);
      if (res && res.success) {
        setCalculationResults(res?.data?.calculations);
      } else {
        if (res && !res.success && res?.data?.error) {
          toast.error(res?.data?.error?.message);
        } else {
          toast.error('Failed to get calculations');
        }
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPaymentPlan = async (data) => {
    try {
      let offerData = !data?.id ? data?._links?._self?.href.split('/') : [];
      let offerN = offerData[offerData.length - 1];
      let sentData = {
        integrationId: data?.pool?.id,
        caseId: data?.pool?.caseId,
        offerListId: data?.ergebnislisteId,
        offerNumber: data?.id ? data?.offerNumber : offerN,
        offerId: data?.id
      };
      let res = await repaymentOfferApi(applicationId, sentData);
      if (res && res.success) {
        setRepaymentPlan(res?.data?.paymentPlan);
      } else {
        if (res && !res.success && res?.data?.error) {
          toast.error(res?.data?.error?.message);
        } else {
          toast.error('Failed to get calculations');
        }
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setLoading(false);
    }
  };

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
          <Tab label="Finanzierungsdetails" {...a11yProps(0)} sx={{ textTransform: 'initial' }} />
          <Tab label="Berechnungen" {...a11yProps(1)} sx={{ textTransform: 'initial' }} />
          <Tab label="Unterlagen" {...a11yProps(2)} sx={{ textTransform: 'initial' }} />
          <Tab label="Tilgungspläne" {...a11yProps(3)} sx={{ textTransform: 'initial' }} />
        </Tabs>
      </Box>

      <CustomTabPanel value={value} index={0}>
        <FinanceDetailsTab offer={activeRow} />
      </CustomTabPanel>
      <CustomTabPanel value={value} index={1}>
        <CalculationTab calculations={calcuationResults} loading={loading} />
      </CustomTabPanel>
      <CustomTabPanel value={value} index={2}>
        <DocumentsTab
          activeOffer={activeRow}
          applicationId={applicationId}
          savedOffers={savedOffers}
        />
      </CustomTabPanel>
      <CustomTabPanel value={value} index={3}>
        <RepaymentPlanTab repaymentPlan={repaymentPlan} loading={loading} activeOffer={activeRow} />
      </CustomTabPanel>
    </Box>
  );
}

export default OfferDetails;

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
