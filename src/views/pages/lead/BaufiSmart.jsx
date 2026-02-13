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

const BaufiSmart = ({ details, convertCustomer, addLoanapp }) => {
  const { user } = useAuth();
  let rawData = details?.rawLead;
  const [loading, setLoading] = useState(false);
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
          street:'',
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
              Baufismart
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
        {!details?.customerId && (
          <Button variant="contained" size="small" onClick={createCustomer} disabled={loading}>
            <Icon icon="tdesign:plus" width={25} style={{ marginRight: '8px' }} /> Kunden{' '}
            {loading && <CircularProgress size={20} sx={{ marginLeft: '8px' }} />}
          </Button>
        )}

        <Button variant="contained" size="small" onClick={createApplication}>
          <Icon icon="tdesign:plus" width={25} style={{ marginRight: '8px' }} /> Kreditantrag
        </Button>
      </Stack>

      <Grid container spacing={4} component={Paper}>
        <Grid item xs={12} sm={6}>
          <Card sx={{ background: 'transaparent', boxShadow: 'unset' }}>
            <CardHeader title="Personen- und Kontaktdaten" />
            <CardContent>
              <TableContainer
                component={Paper}
                sx={{
                  boxShadow:
                    '0px 0px 5px 2px rgba(51, 48, 60, 0.03),0px 3px 4px 0px rgba(51, 48, 60, 0.02),0px 1px 3px 2px rgba(51, 48, 60, 0.01) !important'
                }}>
                <Table size="small">
                  <RowData
                    label="Name"
                    value={`${salutation(rawData?.personData?.salutation)} ${rawData?.personData?.firstName} ${rawData?.personData?.lastName}`}
                  />
                  <RowData label="E-mail" value={`${rawData?.personData?.email}`} />
                  <RowData
                    label="Telefonnummer"
                    value={formatPhoneNumber(rawData?.personData?.phone)}
                  />
                  {/* <RowData
                    label="Geburtsdatum"
                    value={`${moment(rawData?.personData?.dob).format('L')}`}
                  /> */}

                  {/* <RowData label="Address" value={``} /> */}
                  {/* <RowData label="Hausnummer" value={rawData?.personData?.address?.houseNo} /> */}
                  <RowData label="Ort" value={rawData?.city} />
                  <RowData label="Staat" value={rawData?.state} />
                  <RowData label="Postleitzahl" value={rawData?.plz} />
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Card sx={{ background: 'transaparent', boxShadow: 'unset' }}>
            <CardHeader title="Objekt" />
            <CardContent>
              <TableContainer
                component={Paper}
                sx={{
                  boxShadow:
                    '0px 0px 5px 2px rgba(51, 48, 60, 0.03),0px 3px 4px 0px rgba(51, 48, 60, 0.02),0px 1px 3px 2px rgba(51, 48, 60, 0.01) !important'
                }}>
                <Table size="small">
                  <RowData
                    label={'Verwendungszweck'}
                    value={rawData?.finPurpose ? finPurposeTypeMap(rawData?.finPurpose) : ''}
                  />
                  <RowData
                    label={'Art der Immobilie'}
                    value={rawData?.objectType ? propertyTypeMap(rawData?.objectType) : ''}
                  />
                  {/* <RowData label={'Art der Nutzung'} value={rawData?.typeOfUse} /> */}
                  <RowData
                    label={'Kaufpreis des Objekts'}
                    value={
                      rawData?.purchasePrice ? `${FormatNumber(rawData?.purchasePrice)} €` : ''
                    }
                  />
                  <RowData
                    label={'Eigenkapital'}
                    value={
                      rawData?.equityCapital ? `${FormatNumber(rawData?.equityCapital)} €` : ''
                    }
                  />
                  <RowData
                    label={'Mit Modernisierungskosten'}
                    value={
                      rawData?.equityCapital ? `${FormatNumber(rawData?.modernizationCost)} €` : ''
                    }
                  />
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6}>
          <Card sx={{ background: 'transaparent', boxShadow: 'unset' }}>
            <CardHeader title="Einkommen" />
            <CardContent>
              <TableContainer
                component={Paper}
                sx={{
                  boxShadow:
                    '0px 0px 5px 2px rgba(51, 48, 60, 0.03),0px 3px 4px 0px rgba(51, 48, 60, 0.02),0px 1px 3px 2px rgba(51, 48, 60, 0.01) !important'
                }}>
                <Table size="small">
                  <RowData label="Berufsgruppe" value={rawData?.employment} />
                  <RowData
                    label="Netto-Einkommen"
                    value={rawData?.netIncome ? `${FormatNumber(rawData?.netIncome)} €` : ''}
                  />

                  {rawData?.numberOfhousehold > 1 && (
                    <>
                      <RowData label="Berufsgruppe Partner" value={rawData?.partnerProfessiom} />
                      <RowData
                        label="Netto-Einkommen Partner"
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
    </>
  );
};

export default BaufiSmart;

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
