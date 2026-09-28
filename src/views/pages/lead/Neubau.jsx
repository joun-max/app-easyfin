import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Grid,
  Paper,
  Stack,
  Table,
  TableCell,
  TableContainer,
  TableRow,
  Typography,
  Button,
  CircularProgress
} from '@mui/material';
import moment from '@/utils/momentWithLocale';
import { FinancePurposeEnum, LoanAppStagesEnum, MarriageStatusName } from '@/utils/LoanAppEnums';
import { FormatNumber } from '@/utils/Formator';
import { formatPhoneNumber } from '@/utils/hepler';
import { Icon } from '@iconify/react';
import { it } from 'date-fns/locale';
import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';
import MuiToggleButton from '@/views/components/atom/MuiToggleButton';
import JsonView from 'react18-json-view';
import 'react18-json-view/src/style.css';

const Neubau = ({ details, convertCustomer, addLoanapp }) => {
  let rawData = details?.rawLead;
  const { user } = useAuth();
  let [switchUI, setSwitchUI] = useState('UI');
  const [loading, setLoading] = useState(false);
  const [createAppLoading, setCreateAppLoading] = useState(false);
  const [customerId, setCustomerId] = useState(null);

  const createCustomer = async (res) => {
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
      alert(error);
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
              <Translations text="ACTIVELIST.OVERVIEW.WIDGETS.NEW_CONSTRUCTION" />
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
          <Button
            variant="contained"
            size="small"
            onClick={createApplication}
            disabled={loading || createAppLoading}>
            <Icon icon="tdesign:plus" width={25} style={{ marginRight: '8px' }} /> Kreditantrag
            {createAppLoading && <CircularProgress size={16} sx={{ marginLeft: '8px' }} />}
          </Button>
        </Box>
      </Stack>
      {switchUI === 'UI' ? <UIComponent rawData={rawData} /> : <RAWComponent rawData={rawData} />}
    </>
  );
};

export default Neubau;

const UIComponent = ({ rawData }) => {
  return (
    <Card>
      <CardContent>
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
                      value={`${salutation(rawData?.personData?.gender)} ${rawData?.personData?.firstName} ${rawData?.personData?.lastName}`}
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
                      // value={`${MarriageStatusName[rawData?.personData?.marriageStatus]}`}
                      value={`${rawData?.personData?.maritalStatus}`}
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
                      label={'Kaufpreis Grundstück'}
                      value={rawData?.kaufpreis ? `${FormatNumber(rawData?.kaufpreis)} €` : ''}
                    />
                    <RowData
                      label={'Baukosten'}
                      value={rawData?.baukosten ? `${FormatNumber(rawData?.baukosten)} €` : ''}
                    />
                    <RowData
                      label={'Eigenkapital'}
                      value={
                        rawData?.eigenkapital ? `${FormatNumber(rawData?.eigenkapital)} €` : ''
                      }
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
                      label="Hausanschlüsse"
                      value={
                        rawData?.kosten_hausanschluesse
                          ? `${FormatNumber(rawData?.kosten_hausanschluesse)} €`
                          : ''
                      }
                    />
                    <RowData
                      label="Maler, Teppich"
                      value={
                        rawData?.kosten_maler_teppich
                          ? `${FormatNumber(rawData?.kosten_maler_teppich)} €`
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
                      label="Außenanlage"
                      value={
                        rawData?.kosten_aussenanlage
                          ? `${FormatNumber(rawData?.kosten_aussenanlage)} €`
                          : ''
                      }
                    />
                    <RowData
                      label="Vermessung, Versicherung, Baustrom"
                      value={
                        rawData?.kosten_vermessung_versicherung_baustrom
                          ? `${FormatNumber(rawData?.kosten_vermessung_versicherung_baustrom)} €`
                          : ''
                      }
                    />

                    <RowData
                      label="Sonstige"
                      value={
                        rawData?.sonstige_kosten
                          ? `${FormatNumber(rawData?.sonstige_kosten)} €`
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
                        rawData?.ausgabe1_umfang
                          ? `${FormatNumber(rawData?.ausgabe1_umfang)} €`
                          : ''
                      }
                    />
                    <RowData
                      label="Unterhalt"
                      value={
                        rawData?.ausgabe2_umfang
                          ? `${FormatNumber(rawData?.ausgabe2_umfang)} €`
                          : ''
                      }
                    />
                    <RowData
                      label="Private KV"
                      value={
                        rawData?.ausgabe3_umfang
                          ? `${FormatNumber(rawData?.ausgabe3_umfang)} €`
                          : ''
                      }
                    />
                    <RowData
                      label="Bürgschaften"
                      value={
                        rawData?.ausgabe4_umfang
                          ? `${FormatNumber(rawData?.ausgabe4_umfang)} €`
                          : ''
                      }
                    />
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
  if (!item) return '';
  switch (item) {
    case 'FRAU':
    case 'Frau':
      return 'Frau';
      break;
    case 'HERR':
    case 'Herr':
      return 'Herr';
      break;
    case 'DIVERS':
    case 'Divers':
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
      <TableCell>
        <Typography as="p" variant="body1" sx={{ padding: '10px', minWidth: '60%' }}>
          {label}
        </Typography>
      </TableCell>
      <TableCell>
        <Typography as="p" variant="body2" sx={{ padding: '10px' }}>
          {value && (value !== 'undefined' || value !== undefined) ? value : ''}
        </Typography>
      </TableCell>
    </TableRow>
  );
};
