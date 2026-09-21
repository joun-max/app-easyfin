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
import Translations from '@/layouts/components/Translations';
import MuiToggleButton from '@/views/components/atom/MuiToggleButton';
import JsonView from 'react18-json-view';
import 'react18-json-view/src/style.css';


const BaufiSmart = ({ details, convertCustomer, addLoanapp }) => {
  const { user } = useAuth();
  let rawData = details?.rawLead;
  let [switchUI, setSwitchUI] = useState('UI');
  const [loading, setLoading] = useState(false);
  const [createApploading, setCreateAppLoading] = useState(false);
  const [customerId, setCustomerId] = useState(null);

  const createCustomer = async (ress) => {
    try {
      setLoading(true);
      let sentData = {
        email: rawData?.personData?.email,
        data: {
          '@type': 'GENERAL',
          salutation: rawData?.personData?.salutation,

          firstName: rawData?.personData?.firstName,
          lastName: rawData?.personData?.lastName,
          contacts: [],
          addresses: []
        }
      };

      if (rawData?.personData?.email) {
        sentData?.data?.contacts.push({
          '@type': 'EMAIL',
          value: rawData?.personData?.email,
          type: 'PRIVATE',
          stared: true
        });
      }
      if (rawData?.personData?.phoneNumber) {
        sentData?.data?.contacts.push({
          '@type': 'TELEPHONE',
          value: rawData?.personData?.phone,
          type: 'PRIVATE',
          stared: true
        });
      }
      if (rawData?.personData?.address?.ort && rawData?.personData?.address?.plz) {
        sentData?.data?.addresses.push({
          type: 'SONSTIGES',
          street: '',
          city: rawData?.city,
          zipCode: rawData?.plz,
          country: 'DE',
          isMain: true
        });
      }

      let res = await convertCustomer(sentData);
      if (res && res.success) {
        let id = res.data?.customer?._id;
        if (id) setCustomerId(id);
        if (res) return id;
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const createApplication = async () => {
    try {
      setCreateAppLoading(true);
      let sentData = {
        advisorId: user.roleId,
        address: {
          street: rawData?.personData?.address?.street ?? '',
          plz: rawData?.personData?.address?.plz ?? '',
          ort: rawData?.personData?.address?.ort ?? ''
        },
        employmentStatus: rawData?.employment,
        netIncome: rawData?.netIncome,
        propertyType: rawData?.typeOfProperty ?? undefined,
        finPurpose: {
          '@type': FinancePurposeEnum.KAUF,
          purchasePrice: rawData?.purchasePrice,
          otherCosts: rawData?.additionalCost?.otherCosts
            ? {
                otherCosts: {
                  amount: rawData?.additionalCost?.otherCosts
                }
              }
            : undefined
        }
      };
      let cid = null;

      if (!details?.customerId) {
        cid = await createCustomer(true);
      }

      if (cid || details?.customerId) await addLoanapp(sentData, details?.customerId || cid);
    } catch (error) {
      console.log(error);
    } finally {
      setCreateAppLoading(false);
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
              <Translations text="ACTIVELIST.OVERVIEW.WIDGETS.BAUFISMART" />
            </Typography>
          </Typography>
          <Typography as="p" variant="label4">
            {moment(details?.createdAt).format('LLLL')}
          </Typography>
        </Box>
        <Box ml="auto">
          <Typography as="p">
            {' '}
            <Translations text="LEADS.HAUSKAUF_DETAILS.SOURCE" />
          </Typography>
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
          {!details?.customerId && (
            <Button variant="contained" size="small" onClick={createCustomer} disabled={loading}>
              <Icon icon="tdesign:plus" width={25} style={{ marginRight: '8px' }} />{' '}
              <Translations text="LEADS.HAUSKAUF_DETAILS.CREATE_CUSTOMER" />{' '}
              {loading && <CircularProgress size={20} sx={{ marginLeft: '8px' }} />}
            </Button>
          )}

          <Button
            variant="contained"
            size="small"
            onClick={createApplication}
            disabled={loading || createApploading}>
            <Icon icon="tdesign:plus" width={25} style={{ marginRight: '8px' }} />{' '}
            <Translations text="LEADS.HAUSKAUF_DETAILS.CREATE_APPLICATION" />
            {createApplication && <CircularProgress size={20} sx={{ marginLeft: '8px' }} />}
          </Button>
        </Box>
      </Stack>
      {switchUI === 'UI' ? <UIComponent rawData={rawData} /> : <RAWComponent rawData={rawData} />}
    </>
  );
};

export default BaufiSmart;

const UIComponent = ({ rawData }) => {
  return (
    <Card>
      <CardContent>
        <Grid container spacing={4} component={Paper}>
          <Grid item xs={12} sm={6}>
            <Card sx={{ background: 'transaparent', boxShadow: 'unset' }}>
              <CardHeader
                title={<Translations text="LEADS.HAUSKAUF_DETAILS.PERSON_CONTACT_DATA" />}
              />
              <CardContent>
                <TableContainer
                  component={Paper}
                  sx={{
                    boxShadow:
                      '0px 0px 5px 2px rgba(51, 48, 60, 0.03),0px 3px 4px 0px rgba(51, 48, 60, 0.02),0px 1px 3px 2px rgba(51, 48, 60, 0.01) !important'
                  }}>
                  <Table size="small">
                    <RowData
                      label={<Translations text="LEADS.HAUSKAUF_DETAILS.NAME" />}
                      value={`${salutation(rawData?.personData?.salutation)} ${rawData?.personData?.firstName} ${rawData?.personData?.lastName}`}
                    />
                    <RowData
                      label={<Translations text="LEADS.HAUSKAUF_DETAILS.EMAIL" />}
                      value={`${rawData?.personData?.email}`}
                    />
                    <RowData
                      label={<Translations text="LEADS.HAUSKAUF_DETAILS.PHONE" />}
                      value={formatPhoneNumber(rawData?.personData?.phone)}
                    />
                    {/* <RowData
                    label="Geburtsdatum"
                    value={`${moment(rawData?.personData?.dob).format('L')}`}
                  /> */}

                    {/* <RowData label="Address" value={``} /> */}
                    {/* <RowData label="Hausnummer" value={rawData?.personData?.address?.houseNo} /> */}
                    <RowData
                      label={<Translations text="LEADS.HAUSKAUF_DETAILS.CITY" />}
                      value={rawData?.city}
                    />
                    <RowData
                      label={<Translations text="LEADS.HAUSKAUF_DETAILS.STATE" />}
                      value={rawData?.state}
                    />
                    <RowData
                      label={<Translations text="LEADS.HAUSKAUF_DETAILS.POSTAL_CODE" />}
                      value={rawData?.plz}
                    />
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Card sx={{ background: 'transaparent', boxShadow: 'unset' }}>
              <CardHeader title={<Translations text="LEADS.HAUSKAUF_DETAILS.OBJECT" />} />
              <CardContent>
                <TableContainer
                  component={Paper}
                  sx={{
                    boxShadow:
                      '0px 0px 5px 2px rgba(51, 48, 60, 0.03),0px 3px 4px 0px rgba(51, 48, 60, 0.02),0px 1px 3px 2px rgba(51, 48, 60, 0.01) !important'
                  }}>
                  <Table size="small">
                    <RowData
                      label={<Translations text="LEADS.HAUSKAUF_DETAILS.PURPOSE" />}
                      value={rawData?.finPurpose ? finPurposeTypeMap(rawData?.finPurpose) : ''}
                    />
                    <RowData
                      label={<Translations text="LEADS.HAUSKAUF_DETAILS.PROPERTY_TYPE" />}
                      value={rawData?.objectType ? propertyTypeMap(rawData?.objectType) : ''}
                    />
                    {/* <RowData label={'Art der Nutzung'} value={rawData?.typeOfUse} /> */}
                    <RowData
                      label={<Translations text="LEADS.HAUSKAUF_DETAILS.PURCHASE_PRICE" />}
                      value={
                        rawData?.purchasePrice ? `${FormatNumber(rawData?.purchasePrice)} €` : ''
                      }
                    />
                    <RowData
                      label={<Translations text="LEADS.HAUSKAUF_DETAILS.EQUITY" />}
                      value={
                        rawData?.equityCapital ? `${FormatNumber(rawData?.equityCapital)} €` : ''
                      }
                    />
                    <RowData
                      label={<Translations text="LEADS.HAUSKAUF_DETAILS.MODERNIZATION_COST" />}
                      value={
                        rawData?.equityCapital
                          ? `${FormatNumber(rawData?.modernizationCost)} €`
                          : ''
                      }
                    />
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Card sx={{ background: 'transaparent', boxShadow: 'unset' }}>
              <CardHeader title={<Translations text="LEADS.HAUSKAUF_DETAILS.INCOME" />} />
              <CardContent>
                <TableContainer
                  component={Paper}
                  sx={{
                    boxShadow:
                      '0px 0px 5px 2px rgba(51, 48, 60, 0.03),0px 3px 4px 0px rgba(51, 48, 60, 0.02),0px 1px 3px 2px rgba(51, 48, 60, 0.01) !important'
                  }}>
                  <Table size="small">
                    <RowData
                      label={<Translations text="LEADS.HAUSKAUF_DETAILS.EMPLOYMENT_GROUP" />}
                      value={rawData?.employment}
                    />
                    <RowData
                      label={<Translations text="LEADS.HAUSKAUF_DETAILS.NET_INCOME" />}
                      value={rawData?.netIncome ? `${FormatNumber(rawData?.netIncome)} €` : ''}
                    />

                    {rawData?.numberOfhousehold > 1 && (
                      <>
                        <RowData
                          label={<Translations text="LEADS.HAUSKAUF_DETAILS.PARTNER_EMPLOYMENT" />}
                          value={rawData?.partnerProfessiom}
                        />
                        <RowData
                          label={<Translations text="LEADS.HAUSKAUF_DETAILS.PARTNER_NET_INCOME" />}
                          value={
                            rawData?.partnerNetIncome
                              ? `${FormatNumber(rawData?.partnerNetIncome)} €`
                              : ''
                          }
                        />
                      </>
                    )}
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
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

const RowData = ({ label, value }) => {
  return (
    <TableRow>
      <TableCell sx={{ padding: '10px', minWidth: '60%' }}>
        <Typography as="p" variant="body1">
          {label}
        </Typography>
      </TableCell>
      <TableCell sx={{ padding: '10px' }}>
        <Typography as="p" variant="body2">
          {value && (value !== 'undefined' || value !== undefined) ? value : ''}
        </Typography>
      </TableCell>
    </TableRow>
  );
};
