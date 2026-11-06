import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';
import { euroDe } from '@/utils/zahlFormat';
import ZahlFeldSM from '../../molecules/ZahlFeldSM';
import { getLoanTypeName } from '@/utils/hepler';
import { ExisitingLoanEnum, parsedLenders } from '@/utils/LoanAppEnums';
import { Stack, Typography, Box, RadioGroup, FormControlLabel, Radio } from '@mui/material';
import React, { useEffect, useState } from 'react';

function ImmobileBlocks() {
  const [detach, setDetach] = useState({});
  const [detachTime, setDetachTime] = useState({});

  const {
    applicantData,
    setApplicantData,
    setFormDirty,
    financialNeedsCalculation,
    calculationResults,
    immobileCostCalculation
  } = useAuth();

  useEffect(() => {
    immobileCostCalculation(detach, applicantData);
  }, [detach, applicantData]);

  /**
   * @param {number|''} val Abzulösender Betrag als ZAHL (kommt aus ZahlFeldSM).
   *   Vorher stand hier `e.target.val` (Tippfehler, immer undefined) — der
   *   eingegebene Betrag wurde dadurch nie gespeichert.
   */
  const handleBetrag = (val, i) => {
    let arr = applicantData?.financeObject?.loanListCapture?.loanList;
    arr[i]['loan']['residualDebt']['forTheReplacementDate'] = val;
    setApplicantData((prev) => ({
      ...prev,
      financeObject: {
        ...prev.financeObject,
        loanListCapture: {
          ...prev.financeObject.loanListCapture,
          loanList: arr
        }
      }
    }));
  };

  const saveDetachTime = (e, i, item) => {
    let standout =
      applicantData?.financeRequirement?.finPurpose?.subordinatedLoanofFinancingObject.length > 0 &&
      applicantData?.financeRequirement?.finPurpose?.subordinatedLoanofFinancingObject.find(
        (sub, index) => sub.referenceIdExistingLoan === item.referenzId
      );

    if (standout) {
      let standoutInd =
        applicantData?.financeRequirement?.finPurpose?.subordinatedLoanofFinancingObject;
      standoutInd[i]['stepsBackInRank'] = e.target.value;
      setApplicantData((prev) => ({
        ...prev,
        financeRequirement: {
          ...prev?.financeRequirement,
          finPurpose: {
            ...prev?.financeRequirement?.finPurpose,
            subordinatedLoanofFinancingObject: standoutInd
          }
        }
      }));
    } else {
      let newSubordinace = {
        referenceIdExistingLoan: item?.loan?.referenzId,
        stepsBackInRank: e.target.value
      };

      setApplicantData((prev) => ({
        ...prev,
        financeRequirement: {
          ...prev?.financeRequirement,
          finPurpose: {
            ...prev?.financeRequirement?.finPurpose,
            subordinatedLoanofFinancingObject: [
              ...prev?.financeRequirement?.finPurpose?.subordinatedLoanofFinancingObject,
              newSubordinace
            ]
          }
        }
      }));
    }
  };

  return (
    <>
      {applicantData?.financeObject?.loanListCapture?.loanList &&
        applicantData?.financeObject?.loanListCapture?.loanList.length > 0 && (
          <>
            <Stack direction="row" justifyContent="space-between">
              <Typography as="p">Darlehen des Finanzierungsobjekts</Typography>
              <Typography as="p">
                Abzulösende Restschulden: {euroDe(calculationResults.immobileCost)}
              </Typography>
            </Stack>
            <Box background="common.white" mt={1} mb={3}>
              {applicantData?.financeObject?.loanListCapture?.loanList.length > 0 && (
                <Box>
                  {applicantData?.financeObject?.loanListCapture?.loanList.map((item, index) => {
                    return (
                      <Stack
                        key={`Darlehensart_${index}`}
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        sx={{ background: 'var(--ef-karte)', padding: '10px' }}>
                        <Box>
                          <Typography as="label" variant="label4" mb={1}>
                            Darlehensart
                          </Typography>
                          <Typography as="p" variant="label2" mt={2}>
                            {getLoanTypeName(item?.loan?.['@type'])}
                          </Typography>
                        </Box>
                        <Box>
                          <Typography as="label" variant="label4" mb={1}>
                            Rate (monatlich)
                          </Typography>
                          <Typography as="p" variant="label2">
                            {item?.loan?.monthlyRate}
                          </Typography>
                        </Box>
                        <Box>
                          <Typography as="label" variant="label4" mb={1}>
                            Darlehensgeber
                          </Typography>
                          <Typography as="p" variant="label2">
                            {parsedLenders[item?.loan?.lender?.productProvider]
                              ? parsedLenders[item?.loan?.lender?.productProvider]
                              : item?.loan?.lender?.name}
                          </Typography>
                        </Box>
                        <Box>
                          <Typography as="label" variant="label4" mb={1}>
                            Zinsbindung bis
                          </Typography>
                          <Typography as="p" variant="label2">
                            {item?.loan?.interestRateFixedUntil}
                          </Typography>
                        </Box>
                        <Box>
                          <Typography as="label" variant="label4" mb={1}>
                            Ablösen?
                          </Typography>
                          <RadioGroup
                            size="small"
                            row
                            name="detach"
                            value={
                              detach?.[index] ||
                              Boolean(item?.loan?.residualDebt?.forTheReplacementDate)
                            }
                            onChange={(e) =>
                              setDetach((prev) => ({ ...prev, [index]: e.target.value === 'true' }))
                            }>
                            <FormControlLabel
                              checked={detach?.[index] === true}
                              sx={{ fontSize: '14px' }}
                              value={true}
                              control={<Radio size="small" />}
                              label={<Translations text="COMMON.YES" />}
                            />
                            <FormControlLabel
                              checked={detach?.[index] === false}
                              sx={{ fontSize: '14px' }}
                              value={false}
                              control={<Radio size="small" />}
                              label={<Translations text="COMMON.NO" />}
                            />
                          </RadioGroup>
                        </Box>
                        {/* {detach == 'true' && ( */}
                        <Box
                          minWidth={150}
                          width="150px"
                          sx={
                            detach?.[index] === true ? { diaplay: 'block' } : { display: 'none' }
                          }>
                          <Typography as="label" variant="label4" mb={1}>
                            Abzulösender Betrag
                          </Typography>

                          <ZahlFeldSM
                            value={item?.loan?.residualDebt?.forTheReplacementDate}
                            onValueChange={(zahl) => handleBetrag(zahl, index)}
                          />
                        </Box>
                        {/* )} */}
                        {/* {detach == 'false' && ( */}
                        <Box
                          minWidth={150}
                          width={'150px'}
                          sx={
                            detach?.[index] === false ? { diaplay: 'block' } : { display: 'none' }
                          }>
                          <Typography as="label" variant="label4" mb={1}>
                            Tritt im Rang zurück?
                          </Typography>
                          <RadioGroup
                            row
                            name="detachTime"
                            value={detachTime?.[index]}
                            onChange={(e) => {
                              setDetachTime((prev) => ({ ...prev, [index]: e.target.value }));
                              saveDetachTime(e, index, item);
                            }}>
                            <FormControlLabel
                              sx={{ fontSize: '14px' }}
                              value={true}
                              control={<Radio size="small" />}
                              label={<Translations text="COMMON.YES" />}
                            />
                            <FormControlLabel
                              sx={{ fontSize: '14px' }}
                              value={false}
                              control={<Radio size="small" />}
                              label={<Translations text="COMMON.NO" />}
                            />
                          </RadioGroup>
                        </Box>
                        {/* )} */}
                      </Stack>
                    );
                  })}
                </Box>
              )}
            </Box>
          </>
        )}
    </>
  );
}

export default ImmobileBlocks;
