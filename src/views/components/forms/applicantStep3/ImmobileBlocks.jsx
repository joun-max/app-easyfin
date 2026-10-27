import { CsTextFieldSM } from '@/@core/components/styledComponents';
import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';
import { FormatNumber } from '@/utils/Formator';
import { getLoanTypeName } from '@/utils/hepler';
import { parsedLenders } from '@/utils/LoanAppEnums';
import { Stack, Typography, Box, RadioGroup, FormControlLabel, Radio } from '@mui/material';
import { useEffect, useState } from 'react';

function ImmobileBlocks({ formik }) {
  const [detach, setDetach] = useState({});
  const [detachTime, setDetachTime] = useState({});

  const { applicantData, setApplicantData, calculationResults, immobileCostCalculation } =
    useAuth();

  useEffect(() => {
    
    immobileCostCalculation(detach, applicantData);
  }, [detach, applicantData]);

  const handleBetrag = (e, index) => {
    const value = e.target.value;
    setApplicantData((prev) => ({
      ...prev,
      financeObject: {
        ...prev.financeObject,
        loanListCapture: {
          ...prev.financeObject?.loanListCapture,
          loanList: (prev.financeObject?.loanListCapture?.loanList ?? []).map((entry, i) =>
            i === index
              ? {
                  ...entry,
                  loan: {
                    ...entry.loan,
                    residualDebt: {
                      ...entry.loan?.residualDebt,
                      forTheReplacementDate: value
                    }
                  }
                }
              : entry
          )
        }
      }
    }));
  };
  
  const repaymentList = formik.values?.finPurpose?.repaymentofLoanforFinancingObject ?? [];

  const handleSondertilgung = (e, referenceId) => {
    const value = Number(e.target.value);

    const updatedList = repaymentList.some(
      (entry) => String(entry.referenceIdLoanToBeDeducted) === String(referenceId)
    )
      ? repaymentList.map((entry) =>
          String(entry.referenceIdLoanToBeDeducted) === String(referenceId)
            ? {
                ...entry,
                specialRepaymentAtEndofFIperiod: value
              }
            : entry
        )
      : [
          ...repaymentList,
          {
            referenceIdLoanToBeDeducted: referenceId,
            specialRepaymentAtEndofFIperiod: value
          }
        ];

    formik.setFieldValue(
      'finPurpose.repaymentofLoanforFinancingObject',
      updatedList
    );
  };

  const saveDetachTime = (e, item) => {
    const referenceId = item?.referenzId;
    if (!referenceId) return;
    const value = e.target.value;
    setApplicantData((prev) => {
      const finPurpose = prev.financeRequirement?.finPurpose ?? {};
      const existing = finPurpose.subordinatedLoanofFinancingObject ?? [];
      const found = existing.some(
        (entry) => String(entry.referenceIdExistingLoan) === String(referenceId)
      );
      const updated = found
        ? existing.map((entry) =>
            String(entry.referenceIdExistingLoan) === String(referenceId)
              ? { ...entry, stepsBackInRank: value }
              : entry
          )
        : [...existing, { referenceIdExistingLoan: referenceId, stepsBackInRank: value }];
      return {
        ...prev,
        financeRequirement: {
          ...prev.financeRequirement,
          finPurpose: { ...finPurpose, subordinatedLoanofFinancingObject: updated }
        }
      };
    });
  };

  const loanList = applicantData?.financeObject?.loanListCapture?.loanList ?? [];
  // const repaymentList =
  //   applicantData?.financeRequirement?.finPurpose?.repaymentofLoanforFinancingObject ?? [];

  if (!loanList.length) return null;

  useEffect(()=>{
    loanList.map((item,i)=>{
      if(item?.loan?.residualDebt?.forTheReplacementDate){
        setDetach(prev=>({...prev,[i]:true}))
      }else{
        setDetach((prev) => ({ ...prev, [i]: false }));

      }
    })
  },[])

  return (
    <>
    
      <Stack direction="row" justifyContent="space-between">
        <Typography component="p">Darlehen des Finanzierungsobjekts</Typography>
        <Typography component="p">
          Abzulösende Restschulden: {FormatNumber(calculationResults?.immobileCost)} €
        </Typography>
      </Stack>

      <Box bgcolor="common.white" mt={1} mb={3}>
        {loanList.map((item, index) => {
          const referenceId = item?.referenzId ?? item?.loan?.referenzId ?? item?.loan?._id;
          const repayment = repaymentList.find(
            (entry) => String(entry.referenceIdLoanToBeDeducted) === String(referenceId)
          );
          const isDetached =
            detach[index] ?? Boolean(item?.loan?.residualDebt?.forTheReplacementDate);
          const rankSelection = detachTime[index];

          return (
            <Stack
              key={referenceId ?? `loan-${index}`}
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{ background: '#fff', padding: '10px' }}>
              <Box>
                <Typography component="label" variant="label4" mb={1}>
                  Darlehensart
                </Typography>
                <Typography component="p" variant="label2" mt={2}>
                  {getLoanTypeName(item?.loan?.['@type'])}
                </Typography>
              </Box>
              <Box>
                <Typography component="label" variant="label4" mb={1}>
                  Rate (monatlich)
                </Typography>
                <Typography component="p" variant="label2">
                  {item?.loan?.monthlyRate}
                </Typography>
              </Box>
              <Box>
                <Typography component="label" variant="label4" mb={1}>
                  Darlehensgeber
                </Typography>
                <Typography component="p" variant="label2">
                  {parsedLenders[item?.loan?.lender?.productProvider] || item?.loan?.lender?.name}
                </Typography>
              </Box>
              <Box>
                <Typography component="label" variant="label4" mb={1}>
                  Zinsbindung bis
                </Typography>
                <Typography component="p" variant="label2">
                  {item?.loan?.interestRateFixedUntil}
                </Typography>
              </Box>
              <Box>
                <Typography component="label" variant="label4" mb={1}>
                  Ablösen?
                </Typography>
                <RadioGroup
                  row
                  name={`detach-${index}`}
                  value={String(isDetached)}
                  onChange={(e) =>
                    setDetach((prev) => ({ ...prev, [index]: e.target.value === 'true' }))
                  }>
                  <FormControlLabel
                    sx={{ fontSize: '14px' }}
                    value="true"
                    control={<Radio size="small" />}
                    label={<Translations text="COMMON.YES" />}
                  />
                  <FormControlLabel
                    sx={{ fontSize: '14px' }}
                    value="false"
                    control={<Radio size="small" />}
                    label={<Translations text="COMMON.NO" />}
                  />
                </RadioGroup>
              </Box>

              {isDetached ? (
                <>
                  <Box minWidth={150} width="150px">
                    <Typography component="label" variant="label4" mb={1}>
                      Abzulösender Betrag
                    </Typography>
                    <CsTextFieldSM
                      value={item?.loan?.residualDebt?.forTheReplacementDate ?? ''}
                      onChange={(e) => handleBetrag(e, index)}
                    />
                  </Box>
                  <Box minWidth={150} width="150px">
                    <Typography component="label" variant="label4" mb={1}>
                      Sondertilgung
                    </Typography>
                    <CsTextFieldSM
                      value={repayment?.specialRepaymentAtEndofFIperiod ?? ''}
                      onChange={(e) => handleSondertilgung(e, referenceId)}
                    />
                  </Box>
                </>
              ) : (
                <Box minWidth={150} width="150px">
                  <Typography component="label" variant="label4" mb={1}>
                    Tritt im Rang zurück?
                  </Typography>
                  <RadioGroup
                    row
                    name={`detachTime-${index}`}
                    value={rankSelection ?? ''}
                    onChange={(e) => {
                      setDetachTime((prev) => ({ ...prev, [index]: e.target.value }));
                      saveDetachTime(e, item);
                    }}>
                    <FormControlLabel
                      sx={{ fontSize: '14px' }}
                      value="true"
                      control={<Radio size="small" />}
                      label={<Translations text="COMMON.YES" />}
                    />
                    <FormControlLabel
                      sx={{ fontSize: '14px' }}
                      value="false"
                      control={<Radio size="small" />}
                      label={<Translations text="COMMON.NO" />}
                    />
                  </RadioGroup>
                </Box>
              )}
            </Stack>
          );
        })}
      </Box>
    </>
  );
}

export default ImmobileBlocks;
