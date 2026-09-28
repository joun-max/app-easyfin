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
import Applicant from './ProjectComponents/Applicant';
import Kinder from './ProjectComponents/Kinder';
import Object from './ProjectComponents/Object';
import Translations from '@/layouts/components/Translations';
import MuiToggleButton from '@/views/components/atom/MuiToggleButton';
import JsonView from 'react18-json-view';
import 'react18-json-view/src/style.css';

const Project = ({ details, convertCustomer, addLoanapp }) => {
  const { user } = useAuth();
  let [rawData, setRawData] = useState(details?.rawLead);
  const [loading, setLoading] = useState(false);
  const [loading1, setLoading1] = useState(false);
  const [loading2, setLoading2] = useState(false);
  const [customerId, setCustomerId] = useState(null);
  const [secondCustomerId, setSecondCustomerId] = useState(null);
  const [editField, setEditField] = useState(null);
  let [switchUI, setSwitchUI] = useState('UI');

  const handleEditField = (fieldName) => {
    setEditField(fieldName);
  };

  const createCustomer = async (data, key) => {
    try {
      if (key === 1) {
        setLoading1(true);
      } else {
        setLoading2(true);
      }
      let sentData = {
        email: data?.contactInfo?.email,
        data: {
          '@type': 'GENERAL',
          salutation: data?.personData?.person?.gender ?? '',
          dob: data?.personData?.dob ?? '',
          nationality: data?.personData?.nationality ?? '',
          profession: data?.financialData?.occupation?.profession ?? '',
          mediator: user?.roleId || '',
          firstName: data?.personData?.person?.firstName ?? '',
          lastName: data?.personData?.person?.lastName ?? '',
          contacts: [],
          addresses: []
        }
      };

      if (data?.contactInfo?.email) {
        sentData?.data?.contacts.push({
          '@type': 'EMAIL',
          value: data?.contactInfo?.email,
          type: 'PRIVATE',
          stared: true
        });
      }
      if (data?.contactInfo?.telephone?.phoneNumber) {
        sentData?.data?.contacts.push({
          '@type': 'TELEPHONE',
          value: data?.contactInfo?.telephone?.phoneNumber,
          type: 'PRIVATE',
          stared: true
        });
      }
      if (data?.livingSituation?.address?.ort && data?.livingSituation?.address?.plz) {
        sentData?.data?.addresses.push({
          type: 'SONSTIGES',
          street: data?.livingSituation?.address?.street ?? '',
          city: data?.livingSituation?.address?.ort ?? '',
          zipCode: data?.livingSituation?.address?.plz ?? '',
          country: data?.personData?.nationality ?? '',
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
        address: {
          street:
            rawData?.households?.[0]?.applicants?.firstApplicant?.livingSituation?.address
              ?.street ?? '',
          plz:
            rawData?.households?.[0]?.applicants?.firstApplicant?.livingSituation?.address?.plz ??
            '',
          ort:
            rawData?.households?.[0]?.applicants?.firstApplicant?.livingSituation?.address?.ort ??
            ''
        },
        netIncome:
          rawData?.households?.[0]?.applicants?.firstApplicant?.financialData?.monthlyIncome,
        propertyType: rawData?.financeObject?.immobilie?.typ?.['@type'] ?? undefined,
        finPurpose: {
          '@type': rawData?.financeRequirement?.finPurpose?.['@type']
        }
      };
      let cid = customerId || null;
      let sid = secondCustomerId || null;
      if (!details?.customerId) {
        let res = await createCustomer(rawData?.households?.[0]?.applicants?.firstApplicant, 1);

        cid = res;
      }
      if (
        !secondCustomerId &&
        rawData?.households?.[0]?.applicants?.secondApplicant?.contactInfo?.email
      ) {
        let res = await createCustomer(rawData?.households?.[0]?.applicants?.secondApplicant, 2);

        sid = res;
      }
      if (cid || details?.customerId)
        rawData.households[0].applicants.firstApplicant.externalId = cid || details?.customerId;
      rawData.households[0].applicants.firstApplicant.refrenceId = '#Ref1';
      if ((sid || details?.secondCustomerId) && rawData.households[0].applicants.secondApplicant) {
        rawData.households[0].applicants.secondApplicant.externalId =
          sid || details?.secondCustomerId;
        rawData.households[0].applicants.secondApplicant.refrenceId = '#Ref2';
      }
      await addLoanapp(sentData, details?.customerId || cid, rawData);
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
              <Translations text="ACTIVELIST.OVERVIEW.WIDGETS.SELF_DISCLOSURE" />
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
            {loading && <CircularProgress size={20} sx={{ marginLeft: '8px' }} />}
          </Button>
        </Box>
      </Stack>

      {switchUI === 'UI' ? (
        <UIComponent
          rawData={rawData}
          setRawData={setRawData}
          loading1={loading1}
          loading2={loading2}
          createCustomer={createCustomer}
          details={details}
          editField={editField}
          setEditField={setEditField}
        />
      ) : (
        <RAWComponent rawData={rawData} />
      )}
    </>
  );
};

function salutation(item) {
  console.log(item);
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

export default Project;

const UIComponent = ({
  rawData,
  createCustomer,
  loading1,
  loading2,
  details,
  editField,
  setEditField,
  setRawData
}) => {
  return (
    <Card>
      <CardContent>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Stack direction={'row'} gap={5}>
              <Typography as="p" variant="h6">
                Antragsteller 1
              </Typography>
              {rawData?.households?.[0]?.applicants?.firstApplicant?.contactInfo?.email &&
                !details?.customerId && (
                  <Button
                    variant="contained"
                    size="small"
                    onClick={() =>
                      createCustomer(rawData?.households?.[0]?.applicants?.firstApplicant, 1)
                    }
                    disabled={loading1}>
                    <Icon icon="tdesign:plus" width={25} style={{ marginRight: '8px' }} /> Kunden{' '}
                    {loading1 && <CircularProgress size={20} sx={{ marginLeft: '8px' }} />}
                  </Button>
                )}
            </Stack>
            <Applicant
              data={rawData?.households?.[0]?.applicants?.firstApplicant}
              editField={editField}
              setEditField={setEditField}
              isSecondApplicant={false}
              setRawData={setRawData}
              firstAppEmail={
                rawData?.households?.[0]?.applicants?.firstApplicant?.contactInfo?.email
              }
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Stack direction={'row'} gap={5}>
              <Typography as="p" variant="h6">
                Antragsteller 2
              </Typography>
              {rawData?.households?.[0]?.applicants?.secondApplicant?.contactInfo?.email &&
                !details?.secondCustomerId && (
                  <Button
                    variant="contained"
                    size="small"
                    onClick={() =>
                      createCustomer(rawData?.households?.[0]?.applicants?.secondApplicant, 2)
                    }
                    disabled={loading2}>
                    <Icon icon="tdesign:plus" width={25} style={{ marginRight: '8px' }} /> Kunden{' '}
                    {loading2 && <CircularProgress size={20} sx={{ marginLeft: '8px' }} />}
                  </Button>
                )}
            </Stack>

            {rawData?.households?.[0]?.applicants?.secondApplicant && (
              <Applicant
                data={rawData?.households?.[0]?.applicants?.secondApplicant}
                setData={setRawData}
                isEditable={
                  rawData?.households?.[0]?.applicants?.secondApplicant?.contactInfo?.email &&
                  !details?.secondCustomerId
                }
                isSecondApplicant={true}
                editField={editField}
                setEditField={setEditField}
                setRawData={setRawData}
                firstAppEmail={
                  rawData?.households?.[0]?.applicants?.firstApplicant?.contactInfo?.email
                }
              />
            )}
          </Grid>
          {rawData?.households?.[0]?.childCapture?.children &&
            Array.isArray(rawData?.households?.[0]?.childCapture?.children) &&
            rawData?.households?.[0]?.childCapture?.children.length > 0 && (
              <Grid item xs={12}>
                <Kinder data={rawData?.households?.[0]?.childCapture?.children} />
              </Grid>
            )}
          <Grid item xs={12}>
            <Object data={rawData?.financeObject?.immobilie} />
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
