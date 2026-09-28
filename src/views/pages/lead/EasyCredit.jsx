import React, { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  Grid,
  Paper,
  Stack,
  Table,
  TableCell,
  TableContainer,
  TableRow,
  Typography
} from '@mui/material';
import moment from '@/utils/momentWithLocale';
import { FinancePurposeEnum, MarriageStatusName } from '@/utils/LoanAppEnums';
import { FormatNumber } from '@/utils/Formator';
import { finPurposeTypeMap, formatPhoneNumber, propertyTypeMap } from '@/utils/hepler';
import { Icon } from '@iconify/react';
import { useAuth } from '@/hooks/useAuth';
import Applicant from './EasyCreditComponent/Applicant';
import Translations from '@/layouts/components/Translations';
import MuiToggleButton from '@/views/components/atom/MuiToggleButton';
import JsonView from 'react18-json-view';
import 'react18-json-view/src/style.css';

const EasyCredit = ({ details, convertCustomer, addLoanapp }) => {
  const { user } = useAuth();
  let rawData = details?.rawLead;
  const [loading, setLoading] = useState(false);
  const [loading1, setLoading1] = useState(false);
  const [loading2, setLoading2] = useState(false);
  const [customerId, setCustomerId] = useState(null);
  const [secondCustomerId, setSecondCustomerId] = useState(null);
  let [switchUI, setSwitchUI] = useState('UI');

  const createCustomer = async (data, key) => {
    try {
      if (key === 1) {
        setLoading1(true);
      } else {
        setLoading2(true);
      }
      let sentData = {
        email: data?.personalData?.email,
        data: {
          '@type': 'GENERAL',
          salutation: data?.personalData?.salutation ?? '',
          dob: data?.personalData?.birthDate ?? '',
          nationality: data?.origin?.citizenship ?? '',
          mediator: user?.roleId || '',
          firstName: data?.personalData?.firstName ?? '',
          lastName: data?.personalData?.lastName ?? '',
          contacts: [],
          addresses: []
        }
      };

      if (data?.personalData?.email) {
        sentData?.data?.contacts.push({
          '@type': 'EMAIL',
          value: data?.personalData?.email,
          type: 'PRIVATE',
          stared: true
        });
      }
      if (data?.personalData?.phonePrivate) {
        sentData?.data?.contacts.push({
          '@type': 'TELEPHONE',
          value: data?.personalData?.phonePrivate,
          type: 'PRIVATE',
          stared: true
        });
      }
      if (
        data?.livingSituation?.currentAddress?.city &&
        data?.livingSituation?.currentAddress?.plz
      ) {
        sentData?.data?.addresses.push({
          type: 'SONSTIGES',
          street: data?.livingSituation?.currentAddress?.street ?? '',
          city: data?.livingSituation?.currentAddress?.city ?? '',
          zipCode: data?.livingSituation?.currentAddress?.plz ?? '',
          country: data?.origin?.citizenship ?? '',
          address1: data?.livingSituation?.currentAddress?.houseNumber ?? '',
          isMain: true
        });
      }

      let res = await convertCustomer(sentData, key);
      if (res && res.success) {
        let id = res.data?.customer?._id;
        if (key === 1) {
          if (id) setCustomerId(id);
        } else {
          if (id) setSecondCustomerId(id);
        }
        if (res) return id;
      }
    } catch (error) {
      console.log(error);
    } finally {
      if (key === 1) {
        setLoading1(false);
      } else {
        setLoading2(false);
      }
    }
  };

  const createApplication = async () => {
    setLoading(true);
    try {
      let sentData = {
        advisorId: user.roleId,
        financePurpose: rawData?.financingRequirement?.financingPurpose,
        loanAmount: rawData?.financingRequirement?.financingRequest?.loanAmount
      };
      let cid = customerId || null;
      let sid = secondCustomerId || null;
      if (!details?.customerId && rawData?.firstApplicant) {
        let res = await createCustomer(rawData?.firstApplicant, 1);

        cid = res;
      }
      if (!details?.secondCustomerId && rawData?.secondApplicant) {
        let res = await createCustomer(rawData?.secondApplicant, 2);

        sid = res;
      }
      if (cid || details?.customerId)
        await addLoanapp(sentData, details?.customerId || cid, { data: rawData });
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Stack direction="row">
        <Box>
          <Typography as="span">
            {/* <Typography as="span" variant="body1">
              Lead type :
            </Typography> */}
            <Typography as="span" variant="h6">
              <Translations text="ACTIVELIST.OVERVIEW.WIDGETS.EASYCREDIT" />
            </Typography>
          </Typography>
          <Typography as="p" variant="label4">
            {moment(details?.createdAt).format('LLLL')}
          </Typography>
        </Box>
        <Box ml="auto">
          <Typography as="p">Source</Typography>
          <Typography as="p" variant="label1">
            {details?.source}
          </Typography>
        </Box>
      </Stack>

      <Stack direction="row" alignItems={'center'} gap={4} mt={6} mb={8} justifyContent={'end'}>
        <Box>
          <MuiToggleButton
            value={switchUI}
            onChange={(e) => setSwitchUI(e)}
            options={[
              { value: 'UI', label: 'UI' },
              { value: 'RAW', label: 'RAW' }
            ]}
          />
        </Box>
        <Box ml={'auto'} display={'flex'} gap={2} flexDirection={'row'}>
          <Button variant="contained" size="small" onClick={createApplication} disabled={loading}>
            <Icon icon="tdesign:plus" width={25} style={{ marginRight: '8px' }} /> Kreditantrag
            {loading && <CircularProgress size={16} />}
          </Button>
        </Box>
      </Stack>

      {switchUI === 'UI' ? (
        <UIComponent
          rawData={rawData}
          loading1={loading1}
          loading2={loading2}
          createCustomer={createCustomer}
          details={details}
        />
      ) : (
        <RAWComponent rawData={rawData} />
      )}
    </>
  );
};

function salutation(item) {
  switch (item) {
    case 'FRAU':
      return 'Frau';
      break;
    case 'HERR':
      return 'Herr';
      break;
    case 'DIVERS':
      return 'Divers';
      break;

    default:
      return '';
      break;
  }
}

export default EasyCredit;

const UIComponent = ({ rawData, createCustomer, loading1, loading2, details }) => {
  return (
    <Card>
      <CardContent>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Stack direction={'row'} gap={5}>
              <Typography as="p" variant="h6">
                Antragsteller 1
              </Typography>
              {rawData?.firstApplicant?.personalData?.email && !details?.customerId && (
                <Button
                  variant="contained"
                  size="small"
                  onClick={() => createCustomer(rawData?.firstApplicant, 1)}
                  disabled={loading1}>
                  <Icon icon="tdesign:plus" width={25} style={{ marginRight: '8px' }} /> Kunden{' '}
                  {loading1 && <CircularProgress size={20} sx={{ marginLeft: '8px' }} />}
                </Button>
              )}
            </Stack>
            <Applicant data={rawData?.firstApplicant} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Stack direction={'row'} gap={5}>
              <Typography as="p" variant="h6">
                Antragsteller 2
              </Typography>
              {rawData?.secondApplicant?.personalData?.email && !details?.secondCustomerId && (
                <Button
                  variant="contained"
                  size="small"
                  onClick={() => createCustomer(rawData?.secondApplicant, 2)}
                  disabled={loading2}>
                  <Icon icon="tdesign:plus" width={25} style={{ marginRight: '8px' }} /> Kunden{' '}
                  {loading2 && <CircularProgress size={20} sx={{ marginLeft: '8px' }} />}
                </Button>
              )}
            </Stack>

            {rawData?.secondApplicant && <Applicant data={rawData?.secondApplicant} />}
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

const RAWComponent = ({ rawData }) => {
  return (
    <Card>
      <CardContent sx={{ height: '60vh', overflow: 'auto' }}>
        <JsonView src={rawData} />
        {/* <pre
          style={{
            margin: 0
          }}>
          <Box
            component="span"
            sx={{
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word'
            }}>
            {JSON.stringify(rawData, null, 2)}
          </Box>
        </pre> */}
      </CardContent>
    </Card>
  );
};
