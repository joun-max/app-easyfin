import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';
import { euroDe } from '@/utils/zahlFormat';
import ZahlFeldSM from '../../molecules/ZahlFeldSM';
import { externalLoansMerge, mergeArraysWithDiffrences, newMerge } from '@/utils/hepler';
import { ExisitingLoanEnum } from '@/utils/LoanAppEnums';
import {
  Stack,
  Typography,
  Box,
  RadioGroup,
  FormControlLabel,
  Radio,
  Divider,
  Grid
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import FieldWithTooltip from '../../FieldWithTooltip';
import configs from '@/configs/config';

function LiabilitiesBlock() {
  const {
    applicantData,
    setApplicantData,
    setFormDirty,
    liabilityCostCalculation,
    calculationResults,
    importData
  } = useAuth();
  const [detach, setDetach] = useState({
    installmentLoans: {
      0: false,
      1: false,
      2: false
    },
    personalLoan: {
      0: false,
      1: false,
      2: false
    },
    otherLiabilities: {
      0: false
    }
  });

  useEffect(() => {
    applicantData.households?.['0']?.financialSituation?.liabilities?.installmentLoans?.map(
      (item, i) => {
        setDetach((prev) => ({
          ...prev,
          installmentLoans: {
            ...prev.installmentLoans,
            [i]: item.isRemoved ? item.isRemoved : item?.thirdPartyData?.isRemoved
          }
        }));
      }
    );

    applicantData.households?.['0']?.financialSituation?.liabilities?.personalLoan?.map(
      (item, i) => {
        setDetach((prev) => ({
          ...prev,
          personalLoan: { ...prev.personalLoan, [i]: item.isRemoved }
        }));
      }
    );
    if (applicantData.households?.['0']?.financialSituation?.liabilities?.otherLiabilities) {
      setDetach((prev) => ({
        ...prev,
        personalLoan: {
          ...prev.otherLiabilities,
          [0]: applicantData.households?.['0']?.financialSituation?.liabilities?.otherLiabilities
            .isRemoved
        }
      }));
    }
  }, []);

  useEffect(() => {
    liabilityCostCalculation(applicantData);
  }, [applicantData]);

  const detachHandler = (e, name, i) => {
    setDetach((prev) => ({ ...prev, [name]: { ...prev[name], [i]: e } }));
    if (name === 'installmentLoans') {
      let asset =
        applicantData.households?.['0']?.financialSituation?.liabilities?.installmentLoans;
      asset[i]['isRemoved'] = e;

      setApplicantData((prevState) => ({
        ...prevState,
        households: prevState.households.map((household) => ({
          ...household,
          financpersonalLoanialSituation: {
            ...household?.financialSituation,
            liabilities: {
              ...household?.financialSituation?.liabilities,
              installmentLoans: asset
            }
          }
        }))
      }));
      // liabilityCostCalculation('installmentLoans', applicantData);
    }
    if (name === 'personalLoan') {
      let asset = applicantData.households?.['0']?.financialSituation?.liabilities?.personalLoan;
      asset[i]['isRemoved'] = e;
      setApplicantData((prevState) => ({
        ...prevState,
        households: prevState.households.map((household) => ({
          ...household,
          financialSituation: {
            ...household?.financialSituation,
            liabilities: {
              ...household?.financialSituation?.liabilities,
              personalLoan: asset
            }
          }
        }))
      }));
      // liabilityCostCalculation('personalLoan', applicantData);
    }
    if (name === 'otherLiabilities') {
      let asset =
        applicantData.households?.['0']?.financialSituation?.liabilities?.otherLiabilities;
      asset['isRemoved'] = e;
      setApplicantData((prevState) => ({
        ...prevState,
        households: prevState.households.map((household) => ({
          ...household,
          financialSituation: {
            ...household?.financialSituation,
            liabilities: {
              ...household?.financialSituation?.liabilities,
              otherLiabilities: asset
            }
          }
        }))
      }));
      // liabilityCostCalculation('otherLiabilities', applicantData);
    }
  };

  const handlechange = (e, i, name) => {
    if (name === 'installmentLoans') {
      let asset =
        applicantData.households?.['0']?.financialSituation?.liabilities?.installmentLoans;
      asset[i]['residualDebt'] = e;
      // liabilityCostCalculation(e.target.value);
      setApplicantData((prevState) => ({
        ...prevState,
        households: prevState.households.map((household) => ({
          ...household,
          financialSituation: {
            ...household?.financialSituation,
            liabilities: {
              ...household?.financialSituation?.liabilities,
              installmentLoans: asset
            }
          }
        }))
      }));
      // liabilityCostCalculation('installmentLoans', applicantData);
    }
    if (name === 'personalLoan') {
      let asset = applicantData.households?.['0']?.financialSituation?.liabilities?.personalLoan;
      asset[i]['residualDebt'] = e;
      setApplicantData((prevState) => ({
        ...prevState,
        households: prevState.households.map((household) => ({
          ...household,
          financialSituation: {
            ...household?.financialSituation,
            liabilities: {
              ...household?.financialSituation?.liabilities,
              personalLoan: asset
            }
          }
        }))
      }));
      // liabilityCostCalculation('personalLoan', applicantData);
    }
    if (name === 'otherLiabilities') {
      let asset =
        applicantData.households?.['0']?.financialSituation?.liabilities?.otherLiabilities;
      asset['residualDebt'] = e;
      // liabilityCostCalculation(e.target.value);

      setApplicantData((prevState) => ({
        ...prevState,
        households: prevState.households.map((household) => ({
          ...household,
          financialSituation: {
            ...household?.financialSituation,
            liabilities: {
              ...household?.financialSituation?.liabilities,
              otherLiabilities: asset
            }
          }
        }))
      }));
      // liabilityCostCalculation('otherLiabilities', applicantData);
    }
  };

  return (
    <>
      {(applicantData.households?.['0']?.financialSituation?.liabilities?.installmentLoans ||
        applicantData.households?.['0']?.financialSituation?.liabilities?.installmentLoans ||
        applicantData.households?.['0']?.financialSituation?.liabilities?.otherLiabilities) && (
        <Box sx={{ background: 'var(--ef-karte)' }} p={3} mt={1} mb={3}>
          {(applicantData.households?.['0']?.financialSituation?.liabilities?.installmentLoans ||
            applicantData.households?.['0']?.financialSituation?.liabilities?.personalLoan ||
            applicantData.households?.['0']?.financialSituation?.liabilities?.otherLiabilities) && (
            <>
              <Stack direction="row" justifyContent="space-between">
                <Typography as="p">
                  <Translations text="HOUSEHOLD.LIABILITIES.LIABILITIES_HOUSEHOLD" />:{' '}
                </Typography>
                <Typography as="p">
                  <Translations text="HOUSEHOLD.LIABILITIES.RESIDUAL_DEBT_TO_REDEEM" />:{' '}
                  {euroDe(calculationResults.liabilityCost)}
                </Typography>
              </Stack>
            </>
          )}
          <div className="bg_main">
            {applicantData.households?.['0']?.financialSituation?.liabilities?.installmentLoans && (
              <>
                {applicantData.households?.[
                  '0'
                ]?.financialSituation?.liabilities?.installmentLoans?.map((item, index) => {
                  return (
                    <Grid
                      container
                      key={`${index}_installment`}
                      sx={
                        applicantData.households?.['0']?.financialSituation?.liabilities
                          ?.installmentLoans.length -
                          1 >
                        index
                          ? {
                              borderBottom: '1px solid #000',
                              margin: '10px 0',
                              paddingBottom: '10px'
                            }
                          : {}
                      }>
                      <Grid item xs={4} sm={4} md={2}>
                        <Typography as="label" variant="label4" mb={1}>
                          <Translations text="HOUSEHOLD.LIABILITIES.INSTALLMENT_LOAN_LEASING" />
                        </Typography>
                      </Grid>
                      <Grid item xs={4} sm={4} md={2}>
                        <Typography as="label" variant="label4" mb={1}>
                          <Translations text="HOUSEHOLD.FORM_FIELDS.RATE" />
                        </Typography>
                        <Typography as="p" variant="label2" mb={1}>
                          {euroDe(item.rateMonthly)}
                        </Typography>
                      </Grid>
                      <Grid item xs={4} sm={4} md={2}>
                        <Typography as="label" variant="label4" mb={1}>
                          <Translations text="HOUSEHOLD.FORM_FIELDS.CREDITOR" />
                        </Typography>
                        <Typography as="p" variant="label2" mb={1}>
                          {item.creditor}
                        </Typography>
                      </Grid>
                      <Grid item xs={4} sm={4} md={3}>
                        <FieldWithTooltip
                          isDifference={item.isNew || item.isDifferent ? true : false}
                          label={<Translations text="HOUSEHOLD.LIABILITIES.REDEEM_QUESTION" />}
                          maction={() =>
                            detachHandler(
                              item?.thirdPartyData?.isRemoved,
                              'installmentLoans',
                              index
                            )
                          }
                          serverData={detach['installmentLoans']?.[index]}
                          thirdPartyData={item?.thirdPartyData?.isRemoved}>
                          <RadioGroup
                            size="small"
                            row
                            name="detach"
                            value={
                              detach['installmentLoans']?.[index] ?? item?.isRemoved ?? false // Ensure default is false
                            }
                            onChange={(e) =>
                              detachHandler(e.target.value === 'true', 'installmentLoans', index)
                            }>
                            <FormControlLabel
                              sx={{ fontSize: '14px' }}
                              checked={
                                detach['installmentLoans']?.[index] === true ||
                                item?.isRemoved === true
                              }
                              value={true}
                              control={<Radio size="small" />}
                              label={<Translations text="COMMON.YES" />}
                            />
                            <FormControlLabel
                              sx={{ fontSize: '14px' }}
                              checked={
                                detach['installmentLoans']?.[index] === false ||
                                item?.isRemoved === false
                              }
                              value={false}
                              control={<Radio size="small" />}
                              label={<Translations text="COMMON.NO" />}
                            />
                          </RadioGroup>
                        </FieldWithTooltip>
                      </Grid>
                      <Grid
                        item
                        xs={4}
                        sm={4}
                        md={3}
                        sx={
                          detach['installmentLoans']?.[index] === true ||
                          item?.isRemoved === true ||
                          Boolean(item?.residualDebt)
                            ? { opacity: '1' }
                            : { opacity: '0' }
                        }>
                        <FieldWithTooltip
                          isDifference={item.isDifferent ? true : false}
                          label={
                            <Translations text="HOUSEHOLD.FORM_FIELDS.CURRENT_REMAINING_DEBT" />
                          }
                          maction={() =>
                            handlechange(
                              item?.thirdPartyData?.residualDebt,
                              index,
                              'installmentLoans'
                            )
                          }
                          serverData={item.residualDebt}
                          thirdPartyData={item?.thirdPartyData?.residualDebt}>
                          <ZahlFeldSM
                            value={item.residualDebt}
                            onValueChange={(zahl) => handlechange(zahl, index, 'installmentLoans')}
                          />
                        </FieldWithTooltip>
                      </Grid>
                    </Grid>
                  );
                })}
              </>
            )}

            {applicantData.households?.['0']?.financialSituation?.liabilities?.installmentLoans &&
              applicantData.households?.['0']?.financialSituation?.liabilities?.personalLoan && (
                <Divider sx={{ margin: '12px 0', borderColor: '#000' }} />
              )}

            {applicantData.households?.['0']?.financialSituation?.liabilities?.personalLoan &&
              applicantData.households?.['0']?.financialSituation?.liabilities?.personalLoan
                .length > 0 && (
                <>
                  {applicantData.households?.[
                    '0'
                  ]?.financialSituation?.liabilities?.personalLoan.map((item, index) => {
                    return (
                      <Grid
                        container
                        key={`${index}_installment`}
                        sx={
                          applicantData.households?.['0']?.financialSituation?.liabilities
                            ?.installmentLoans.length -
                            1 >
                          index
                            ? { borderBottom: '1px solid #000' }
                            : {}
                        }>
                        <Grid item xs={4} sm={4} md={2}>
                          <Typography as="label" variant="label4" mb={1}>
                            <Translations text="HOUSEHOLD.LIABILITIES.PRIVATE_LOAN" />
                          </Typography>
                        </Grid>
                        <Grid item xs={4} sm={4} md={2}>
                          <Typography as="label" variant="label4" mb={1}>
                            <Translations text="HOUSEHOLD.FORM_FIELDS.RATE" />
                          </Typography>
                          <Typography as="p" variant="label2" mb={1}>
                            {euroDe(item.rateMonthly)}
                          </Typography>
                        </Grid>
                        <Grid item xs={4} sm={4} md={2}>
                          <Typography as="label" variant="label4" mb={1}>
                            <Translations text="HOUSEHOLD.FORM_FIELDS.CREDITOR" />
                          </Typography>
                          <Typography as="p" variant="label2" mb={1}>
                            {item.creditor}
                          </Typography>
                        </Grid>
                        <Grid item xs={4} sm={4} md={3}>
                          <Typography as="label" variant="label4" mb={1}>
                            <Translations text="HOUSEHOLD.LIABILITIES.REDEEM_QUESTION" />
                          </Typography>

                          <RadioGroup
                            size="small"
                            row
                            name="detach"
                            value={detach['personalLoan']?.[index]}
                            onChange={(e) =>
                              detachHandler(e.target.value === 'true', 'personalLoan', index)
                            }>
                            <FormControlLabel
                              sx={{ fontSize: '14px' }}
                              checked={detach['personalLoan']?.[index] === true}
                              value={true}
                              control={<Radio size="small" />}
                              label={<Translations text="COMMON.YES" />}
                            />
                            <FormControlLabel
                              sx={{ fontSize: '14px' }}
                              checked={detach['personalLoan']?.[index] === false}
                              value={false}
                              control={<Radio size="small" />}
                              label={<Translations text="COMMON.NO" />}
                            />
                          </RadioGroup>
                        </Grid>
                        <Grid
                          item
                          xs={4}
                          sm={4}
                          md={3}
                          sx={
                            detach['personalLoan']?.[index] === true
                              ? { opacity: '1' }
                              : { opacity: '0' }
                          }>
                          <Typography as="label" variant="label4" mb={1}>
                            <Translations text="HOUSEHOLD.FORM_FIELDS.CURRENT_REMAINING_DEBT" />
                          </Typography>
                          <ZahlFeldSM
                            value={item.residualDebt}
                            onValueChange={(zahl) => handlechange(zahl, index, 'personalLoan')}
                          />
                        </Grid>
                      </Grid>
                    );
                  })}
                </>
              )}

            {(applicantData.households?.['0']?.financialSituation?.liabilities?.installmentLoans ||
              applicantData.households?.['0']?.financialSituation?.liabilities?.personalLoan) && (
              <Divider sx={{ margin: '12px 0', borderColor: '#000' }} />
            )}

            {applicantData.households?.['0']?.financialSituation?.liabilities?.otherLiabilities && (
              <>
                <Grid container key={`other_installment`}>
                  <Grid item xs={4} sm={4} md={2}>
                    <Typography as="label" variant="label4" mb={1}>
                      <Translations text="HOUSEHOLD.LIABILITIES.OTHER_LIABILITIES" />
                    </Typography>
                  </Grid>
                  <Grid item xs={4} sm={4} md={2}>
                    <Typography as="label" variant="label4" mb={1}>
                      <Translations text="HOUSEHOLD.FORM_FIELDS.RATE" />
                    </Typography>
                    <Typography as="p" variant="label2" mb={1}>
                      {euroDe(
                        applicantData.households?.['0']?.financialSituation?.liabilities
                          ?.otherLiabilities.rateMonthly
                      )}
                    </Typography>
                  </Grid>
                  <Grid item xs={4} sm={4} md={2}>
                    <Typography as="label" variant="label4" mb={1}>
                      <Translations text="HOUSEHOLD.FORM_FIELDS.CREDITOR" />
                    </Typography>
                    <Typography as="p" variant="label2" mb={1}>
                      {
                        applicantData.households?.['0']?.financialSituation?.liabilities
                          ?.otherLiabilities.creditor
                      }
                    </Typography>
                  </Grid>
                  <Grid item xs={4} sm={4} md={3}>
                    <Typography as="label" variant="label4" mb={1}>
                      <Translations text="HOUSEHOLD.LIABILITIES.REDEEM_QUESTION" />
                    </Typography>
                    <RadioGroup
                      size="small"
                      row
                      name="detach"
                      value={detach['otherLiabilities']?.[0]}
                      onChange={(e) =>
                        detachHandler(e.target.value === 'true', 'otherLiabilities', 0)
                      }>
                      <FormControlLabel
                        sx={{ fontSize: '14px' }}
                        checked={detach['otherLiabilities']?.[0] === true}
                        value={true}
                        control={<Radio size="small" />}
                        label={<Translations text="COMMON.YES" />}
                      />
                      <FormControlLabel
                        sx={{ fontSize: '14px' }}
                        checked={detach['otherLiabilities']?.[0] === false}
                        value={false}
                        control={<Radio size="small" />}
                        label={<Translations text="COMMON.NO" />}
                      />
                    </RadioGroup>
                  </Grid>
                  <Grid
                    item
                    xs={4}
                    sm={4}
                    md={3}
                    sx={
                      detach['otherLiabilities']?.[0] === true ? { opacity: '1' } : { opacity: '0' }
                    }>
                    <Typography as="label" variant="label4" mb={1}>
                      <Translations text="HOUSEHOLD.FORM_FIELDS.CURRENT_REMAINING_DEBT" />
                    </Typography>
                    <ZahlFeldSM
                      value={
                        applicantData.households?.['0']?.financialSituation?.liabilities
                          ?.otherLiabilities.residualDebt
                      }
                      onValueChange={(zahl) => handlechange(zahl, 0, 'otherLiabilities')}
                    />
                  </Grid>
                </Grid>
              </>
            )}
          </div>
        </Box>
      )}
    </>
  );
}

export default LiabilitiesBlock;
