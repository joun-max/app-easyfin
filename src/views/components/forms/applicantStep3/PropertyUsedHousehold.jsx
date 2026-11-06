import {
  Stack,
  Box,
  Typography,
  FormControl,
  RadioGroup,
  Radio,
  FormControlLabel
} from '@mui/material';
import React from 'react';
import { Icon } from '@iconify/react';
import { useAuth } from '@/hooks/useAuth';
import { useFormik } from 'formik';
import { ExistingImmobilienUseEnum } from '@/utils/LoanAppEnums';
import { euroDe } from '@/utils/zahlFormat';
import { klassikGrundschuldSumme } from '../../../../pro/native/module/bilanz-vollausbau/grundschuldZuordnung';
import ZahlFeldSM from '../../molecules/ZahlFeldSM';
import WertindikationFeld from '../../../../moduleNativ/wertindikation/WertindikationFeld';

function PropertyUsedHousehold({ submitForms, setSubmitForms }) {
  const {
    applicantData,
    setApplicantData,
    setFormDirty,
    propertyUseCalculation,
    calculationResults
  } = useAuth();

  const initialState = {
    ExistingImmobilien: []
  };
  const formik = useFormik({
    initialValues: applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
      ?.existingImmobilien
      ? {
          ExistingImmobilien:
            applicantData.households?.['0']?.financialSituation?.existingImmobilienCapture
              ?.existingImmobilien
        }
      : initialState,
    onSubmit: (values) => {
      if (submitForms) {
        setApplicantData((prevData) => ({
          ...prevData,
          households: prevData.households.map((household) => ({
            ...household,
            financialSituation: {
              ...household.financialSituation,
              existingImmobilienCapture: {
                ...household.financialSituation.existingImmobilienCapture,
                existingImmobilien: values.ExistingImmobilien
              }
            }
          }))
        }));
      }
    }
  });

  React.useEffect(() => {
    propertyUseCalculation(formik);
  }, [formik.values]);

  React.useEffect(() => {
    setFormDirty(!!formik.dirty);
  }, [formik.dirty]);

  React.useEffect(() => {
    if (submitForms) {
      submit();
    }
    if (Object.keys(formik.errors).length > 0) {
      return setSubmitForms(false);
    }
  }, [submitForms]);

  const submit = () => {
    if (Object.keys(formik.errors).length === 0) {
      formik.submitForm();
    }
  };

  /**
   * Summe der Grundschulden als ZAHL.
   *
   * Vorher gab diese Funktion einen formatierten String zurück und wurde
   * gleichzeitig in einer Rechnung verwendet („marketValue - getTotalMortgae()")
   * — das ergab NaN, sobald die Summe vierstellig war („14.000,00").
   * Anzeige-Formatierung passiert jetzt erst an der Ausgabestelle via euroDe().
   *
   * Jede Grundschuld zählt EINMAL (Martin 30.09.2026): steht derselbe Betrag
   * desselben Gläubigers an mehreren Darlehen, ist das eine gemeinsame
   * Grundschuld — sonst wurde „Marktwert − Grundschuld" negativ.
   */
  const getTotalMortgae = (loans) => {
    if (!loans) return 0;

    return klassikGrundschuldSumme(loans);
  };

  return (
    <>
      {formik.values?.ExistingImmobilien?.length > 0 && (
        <>
          <Stack direction="row" alignItems="center" gap={5}>
            <Box>
              <Typography>
                Einzusetzende Immobilien Haushalt 1:
                {
                  applicantData.households?.[0]?.applicants?.firstApplicant?.personData?.person
                    ?.firstName
                }
              </Typography>
            </Box>
            <Box marginLeft="auto">
              Immobilienverkauf: {euroDe(calculationResults.propertySell)}
            </Box>
            <Box>Zusatzsicherheit: {euroDe(calculationResults.additional)}</Box>
          </Stack>
          {formik.values?.ExistingImmobilien?.map((property, indx) => (
            <>
              <Box
                className="bg_main applicant_form"
                key={indx}
                sx={{ background: 'var(--ef-karte)' }}>
                <Stack
                  direction="row"
                  alignItems="start"
                  //   justifyContent="space-between"
                  gap={5}>
                  <Box flexBasis={'20%'}>
                    <Typography as="p" mb={1}>
                      {property?.immobilie?.address?.street} {property?.immobilie?.address?.houseNo}
                      , {property?.immobilie?.address?.ort}, {property?.immobilie?.address?.plz}
                    </Typography>
                    <Typography as="p" variant="label1" fontWeight={600}>
                      Grundschuld:{' '}
                      {euroDe(
                        getTotalMortgae(
                          property?.loanListCapture?.['@type'] === 'VORHANDENE_BESTEHENDE_DARLEHEN'
                            ? property?.loanListCapture?.loanList
                            : []
                        )
                      )}
                    </Typography>
                  </Box>

                  <Box flexBasis={'10%'}>
                    <Typography as="p" variant="label1" fontWeight={600} mb={1}>
                      Marktwert
                    </Typography>
                    <Box position="relative">
                      <ZahlFeldSM
                        name={`ExistingImmobilien[${indx}].marketValue`}
                        value={property?.marketValue}
                        onValueChange={(zahl) =>
                          formik.setFieldValue(`ExistingImmobilien[${indx}].marketValue`, zahl)
                        }
                      />
                    </Box>
                  </Box>
                  <Box flexBasis={'30%'}>
                    <Typography as="p" variant="label1" fontWeight={600}>
                      Wie soll die Immobilie eingesetzt werden?
                    </Typography>
                    <FormControl>
                      <RadioGroup
                        row
                        aria-labelledby="demo-row-radio-buttons-group-label"
                        name={`ExistingImmobilien[${indx}].use`}
                        value={property?.use}
                        onChange={(e) => {
                          formik.handleChange(e);
                          propertyUseCalculation(formik);
                        }}>
                        <FormControlLabel
                          sx={{ fontSize: '14px' }}
                          value={ExistingImmobilienUseEnum.KEIN_EINSATZ}
                          control={<Radio />}
                          label={'gar nicht'}
                        />
                        <FormControlLabel
                          sx={{ fontSize: '14px' }}
                          value={ExistingImmobilienUseEnum.VERKAUFEN}
                          control={<Radio />}
                          label={'verkaufen'}
                        />
                        <FormControlLabel
                          sx={{ fontSize: '14px' }}
                          value={ExistingImmobilienUseEnum.ALS_ZUSATZSICHERHEIT}
                          control={<Radio />}
                          label={'als Zusatzsicherheit'}
                        />
                      </RadioGroup>
                    </FormControl>
                  </Box>
                  <Box flexBasis={'15%'}>
                    {property?.use === ExistingImmobilienUseEnum.VERKAUFEN && (
                      <>
                        <Typography as="label" mb={1}>
                          Maximal einzusetzender Betrag
                        </Typography>
                        <ZahlFeldSM
                          name={`ExistingImmobilien[${indx}].maxAmountToBePaidOnSale`}
                          value={
                            property?.maxAmountToBePaidOnSale
                              ? property?.maxAmountToBePaidOnSale
                              : property?.marketValue -
                                getTotalMortgae(
                                  property?.loanListCapture?.['@type'] ===
                                    'VORHANDENE_BESTEHENDE_DARLEHEN'
                                    ? property?.loanListCapture?.loanList
                                    : []
                                )
                          }
                          onValueChange={(zahl) =>
                            formik.setFieldValue(
                              `ExistingImmobilien[${indx}].maxAmountToBePaidOnSale`,
                              zahl
                            )
                          }
                          onBlur={() => propertyUseCalculation(formik)}
                        />
                      </>
                    )}
                  </Box>
                </Stack>
                {/* Wertindikation je Bestandsimmobilie (Muster „Europace
                    Objektwert"). Marktwert wird in BEIDE Pfade gespiegelt:
                    Klassik ExistingImmobilien[i].marketValue (formik) UND
                    proAnalyse.objektZusatz[i].marktwert — Pro übersteuert
                    Klassik (proAnalyseRechnen.js Z. 402), wer nur eine Seite
                    schreibt, lässt die Akten auseinanderdriften. */}
                <Box mt={3}>
                  <WertindikationFeld
                    kompakt
                    wert={{
                      marktwert: property?.marketValue,
                      spanneMin: applicantData?.proAnalyse?.objektZusatz?.[indx]?.wertSpanneMin,
                      spanneMax: applicantData?.proAnalyse?.objektZusatz?.[indx]?.wertSpanneMax,
                      beleihungswert:
                        applicantData?.proAnalyse?.objektZusatz?.[indx]?.beleihungswert,
                      quelle: applicantData?.proAnalyse?.objektZusatz?.[indx]?.marktwertQuelle,
                      stand: applicantData?.proAnalyse?.objektZusatz?.[indx]?.marktwertStand
                    }}
                    onAendern={(neu) => {
                      formik.setFieldValue(
                        `ExistingImmobilien[${indx}].marketValue`,
                        neu?.marktwert
                      );
                      setApplicantData((prev) => {
                        const zusatz = Array.isArray(prev?.proAnalyse?.objektZusatz)
                          ? [...prev.proAnalyse.objektZusatz]
                          : [];
                        while (zusatz.length <= indx) zusatz.push({});
                        zusatz[indx] = {
                          ...zusatz[indx],
                          marktwert: neu?.marktwert,
                          wertSpanneMin: neu?.spanneMin,
                          wertSpanneMax: neu?.spanneMax,
                          beleihungswert: neu?.beleihungswert,
                          marktwertQuelle: neu?.quelle,
                          marktwertStand: neu?.stand
                        };

                        return {
                          ...prev,
                          proAnalyse: { ...(prev.proAnalyse ?? {}), objektZusatz: zusatz }
                        };
                      });
                    }}
                  />
                </Box>
              </Box>
            </>
          ))}
        </>
      )}
    </>
  );
}

export default PropertyUsedHousehold;
