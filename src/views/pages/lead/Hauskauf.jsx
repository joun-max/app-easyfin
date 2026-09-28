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
import { formatPhoneNumber } from '@/utils/hepler';
import { Icon } from '@iconify/react';
import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';
import MuiToggleButton from '@/views/components/atom/MuiToggleButton';
import JsonView from 'react18-json-view';
import 'react18-json-view/src/style.css';

const Hauskauf = ({ details, convertCustomer, addLoanapp }) => {
  const { user } = useAuth();
  let rawData = details?.rawLead;
  let [switchUI, setSwitchUI] = useState('UI');
  const [loading, setLoading] = useState(false);
  const [customerId, setCustomerId] = useState(null);

  const createCustomer = async (ress) => {
    try {
      setLoading(true);
      let sentData = {
        email: rawData?.personData?.email,
        data: {
          '@type': 'GENERAL',
          salutation: rawData?.personData?.gender,

          firstName: rawData?.personData?.firstName,
          lastName: rawData?.personData?.lastName,
          dob: rawData?.personData?.dob,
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
      if (rawData?.personData?.wohnort && rawData?.personData?.postalCode) {
        sentData?.data?.addresses.push({
          type: 'SONSTIGES',
          street: rawData?.personData?.strabe,
          city: rawData?.personData?.wohnort,
          zipCode: rawData?.personData?.postalCode,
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
          street: rawData?.personData?.strabe ?? '',
          plz: rawData?.personData?.postalCode ?? '',
          ort: rawData?.personData?.wohnort ?? ''
        },
        employmentStatus: rawData?.Berufsgruppe_Antragsteller,
        netIncome: rawData?.einkommen_antragsteller,
        propertyType: rawData?.objekt_art ?? undefined,
        finPurpose: {
          '@type': FinancePurposeEnum.KAUF,
          purchasePrice: rawData?.kaufpreis,
          otherCosts: rawData?.kaufpreis
            ? {
                otherCosts: {
                  amount: rawData?.kaufpreis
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
              <Translations text="ACTIVELIST.OVERVIEW.WIDGETS.HOUSE_PURCHASE" />
            </Typography>
          </Typography>
          <Typography as="p" variant="label4">
            {moment(details?.createdAt).format('LLLL')}
          </Typography>
        </Box>
        <Box ml="auto">
          <Typography as="p">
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
              <Icon icon="tdesign:plus" width={25} style={{ marginRight: '8px' }} /> Kunden{' '}
              {loading && <CircularProgress size={20} sx={{ marginLeft: '8px' }} />}
            </Button>
          )}

          <Button variant="contained" size="small" onClick={createApplication}>
            <Icon icon="tdesign:plus" width={25} style={{ marginRight: '8px' }} /> Kreditantrag
          </Button>
        </Box>
      </Stack>
      {switchUI === 'UI' ? <UIComponent rawData={rawData} /> : <RAWComponent rawData={rawData} />}
    </>
  );
};

export default Hauskauf;

const UIComponent = ({ rawData }) => {
  return (
    <Card>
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
                  <RowData
                    label="Geburtsdatum"
                    value={`${moment(rawData?.personData?.dob).format('L')}`}
                  />
                  <RowData
                    label="Familienstand"
                    value={
                      rawData?.personData?.marriageStatus
                        ? `${MarriageStatusName[rawData?.personData?.marriageStatus]}`
                        : ''
                    }
                  />
                  {/* <RowData label="Address" value={``} /> */}
                  <RowData label="Hausnummer" value={rawData?.personData?.houseNo} />
                  <RowData label="Straße" value={rawData?.personData?.strabe} />
                  <RowData label="Wohnort" value={rawData?.personData?.wohnort} />
                  <RowData label="Postleitzahl" value={rawData?.personData?.postalCode} />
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
                  <RowData label={'Art der Immobilie'} value={rawData?.objekt_art} />
                  <RowData label={'Art der Nutzung'} value={rawData?.objekt_nutzung} />
                  <RowData
                    label={'Kaufpreis des Objekts'}
                    value={rawData?.kaufpreis ? `${FormatNumber(rawData?.kaufpreis)} €` : ''}
                  />
                  <RowData
                    label={'Eigenkapital'}
                    value={rawData?.eigenkapital ? `${FormatNumber(rawData?.eigenkapital)} €` : ''}
                  />
                  <RowData
                    label={'Eigenleistung'}
                    value={
                      rawData?.eigenleistung ? `${FormatNumber(rawData?.eigenleistung)} €` : ''
                    }
                  />
                </Table>
              </TableContainer>

              <Typography as="p" variant="label1" mt={4} mb={3}>
                Weitere Kosten
              </Typography>
              <TableContainer
                component={Paper}
                sx={{
                  boxShadow:
                    '0px 0px 5px 2px rgba(51, 48, 60, 0.03),0px 3px 4px 0px rgba(51, 48, 60, 0.02),0px 1px 3px 2px rgba(51, 48, 60, 0.01) !important'
                }}>
                <Table size="small">
                  <RowData
                    label="Notar, Makler, GrESt"
                    value={
                      rawData?.kosten_notar_gest_makler
                        ? `${FormatNumber(rawData?.kosten_notar_gest_makler)} €`
                        : ''
                    }
                  />
                  <RowData
                    label="Küche"
                    value={
                      rawData?.kosten_kueche ? `${FormatNumber(rawData?.kosten_kueche)} €` : ''
                    }
                  />
                  <RowData
                    label="Renovierungsarbeiten"
                    value={
                      rawData?.kosten_renovierungsarbeiten
                        ? `${FormatNumber(rawData?.kosten_renovierungsarbeiten)} €`
                        : ''
                    }
                  />
                  <RowData
                    label="Sonstige"
                    value={
                      rawData?.sonstige_kosten ? `${FormatNumber(rawData?.sonstige_kosten)} €` : ''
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
                    value={
                      rawData?.einkommen_antragsteller
                        ? `${FormatNumber(rawData?.einkommen_antragsteller)} €`
                        : ''
                    }
                  />
                  <RowData
                    label="Personen im zukünftigen Haushalt"
                    value={rawData?.personen_im_haushalt}
                  />
                  <RowData
                    label="Davon Kinder"
                    value={rawData?.kinder_anzahl ? rawData?.kinder_anzahl : 'Keine'}
                  />
                  {rawData?.numberOfhousehold > 1 && (
                    <>
                      <RowData label="Berufsgruppe Partner" value={rawData?.partnerProfessiom} />
                      <RowData
                        label="Netto-Einkommen Partner"
                        value={
                          rawData?.einkommen_mitantragsteller
                            ? `${FormatNumber(rawData?.einkommen_mitantragsteller)} €`
                            : ''
                        }
                      />
                    </>
                  )}
                </Table>
              </TableContainer>

              <Typography as="p" variant="label1" mt={4} mb={3}>
                Einnahmen
              </Typography>

              <TableContainer
                component={Paper}
                sx={{
                  boxShadow:
                    '0px 0px 5px 2px rgba(51, 48, 60, 0.03),0px 3px 4px 0px rgba(51, 48, 60, 0.02),0px 1px 3px 2px rgba(51, 48, 60, 0.01) !important'
                }}>
                <Table size="small">
                  <RowData
                    label="Mieteinnahmen (kalt)"
                    value={
                      rawData?.mieteinnahmen_kalt
                        ? `${FormatNumber(rawData?.mieteinnahmen_kalt)} €`
                        : ''
                    }
                  />
                  <RowData
                    label="Nebenjob"
                    value={
                      rawData?.einnahme1_umfang
                        ? `${FormatNumber(rawData?.einnahme1_umfang)} €`
                        : ''
                    }
                  />
                  <RowData
                    label="Rente"
                    value={
                      rawData?.einnahme2_umfang
                        ? `${FormatNumber(rawData?.einnahme2_umfang)} €`
                        : ''
                    }
                  />
                  <RowData
                    label="Unterhalt"
                    value={
                      rawData?.einnahme3_umfang
                        ? `${FormatNumber(rawData?.einnahme3_umfang)} €`
                        : ''
                    }
                  />
                  <RowData
                    label="sonst. selbständige Tätigkeit"
                    value={
                      rawData?.einnahme4_umfang
                        ? `${FormatNumber(rawData?.einnahme4_umfang)} €`
                        : ''
                    }
                  />
                </Table>
              </TableContainer>

              <Typography as="p" variant="label1" mt={4} mb={3}>
                Ausgaben
              </Typography>
              <TableContainer
                component={Paper}
                sx={{
                  boxShadow:
                    '0px 0px 5px 2px rgba(51, 48, 60, 0.03),0px 3px 4px 0px rgba(51, 48, 60, 0.02),0px 1px 3px 2px rgba(51, 48, 60, 0.01) !important'
                }}>
                <Table size="small">
                  <RowData
                    label="Kredite"
                    value={
                      rawData?.ausgabe1_umfang ? `${FormatNumber(rawData?.ausgabe1_umfang)} €` : ''
                    }
                  />
                  <RowData
                    label="Unterhalt"
                    value={
                      rawData?.ausgabe2_umfang ? `${FormatNumber(rawData?.ausgabe2_umfang)} €` : ''
                    }
                  />
                  <RowData
                    label="Private KV"
                    value={
                      rawData?.ausgabe3_umfang ? `${FormatNumber(rawData?.ausgabe3_umfang)} €` : ''
                    }
                  />
                  <RowData
                    label="Bürgschaften"
                    value={
                      rawData?.ausgabe4_umfang ? `${FormatNumber(rawData?.ausgabe4_umfang)} €` : ''
                    }
                  />
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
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
  if (!item) return '';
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
      return item;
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
