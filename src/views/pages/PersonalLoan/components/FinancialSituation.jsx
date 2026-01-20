import {
  Grid,
  Typography,
  Box,
  Stack,
  IconButton,
  FormLabel,
  Divider,
  Select,
  FormControl,
  MenuItem
} from '@mui/material';
import React from 'react';
import IncomeAddList from './FinancialSituation/Income';
import ExpenseAddList from './FinancialSituation/expense';
import { EuroField } from '@/views/components/atom/Fields';
import DatePickerField from '@/views/components/atom/DatePickerField';
import MuiToggleButton from '@/views/components/atom/MuiToggleButton';
import LiabilitiesAddList from './FinancialSituation/Liabilities';
import Ratenkredit from './FinancialSituation/liabilities/Ratenkredit';
import DispositionKredit from './FinancialSituation/liabilities/Dispositionskredit';
import Kreditkarte from './FinancialSituation/liabilities/Kreditkarte';
import PrivatesLeasing from './FinancialSituation/liabilities/PrivatesLeasing';
import Sonstige from './FinancialSituation/liabilities/Sonstige';
import { childrenBelongTo } from '@/utils/LoanAppEnums';

function FinancialSituation({ formik }) {
  const addItemIncome = (item) => {
    let name = item?.name;
    let initalState = item?.initalState || {};

    formik.setFieldValue(`household.income.${name}`, initalState);
  };
  const addItemExpence = () => {};
  const addItemLiabiliy = () => {};
  const addItemAssets = () => {};

  return (
    <>
      {console.log('formik?.values?.household?.income : ---->', formik?.values?.household?.income)}
      <Grid container spacing={3} mt={5}>
        <Grid item xs={12} sm={6}>
          <Box sx={{ background: '#f5f5f5', p: 3, borderRadius: 1, height: '100%' }}>
            <Typography variant="h6" mb={4}>
              Einnahmen
            </Typography>
            <IncomeAddList handleClick={addItemIncome} />
          </Box>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Box sx={{ background: '#f5f5f5', p: 3, borderRadius: 1 }}>
            <Typography variant="h6" mb={4}>
              Ausgaben
            </Typography>
            <ExpenseAddList />
          </Box>
        </Grid>
      </Grid>
      <Grid container spacing={3} mt={1}>
        <Grid item xs={12} sm={6}>
          <Box
            sx={{
              background: '#f5f5f5',
              p: 3,
              borderRadius: 1,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px'
            }}>
            <Box>
              <HeaderTitle title="Einkünfte aus Nebentätigkeit" />
              <Stack direction={'row'} gap={2}>
                <Box>
                  <FormLabel className="form-label">Betrag</FormLabel>
                  <EuroField placeholder="monatlich" />
                </Box>
                <Box>
                  <FormLabel className="form-label" as="p">
                    Beginn der Tätigkeit
                  </FormLabel>
                  <Box>
                    <DatePickerField name="date" placeholder="TT.MM.JJJJ" />
                  </Box>
                </Box>

                <Box sx={{ marginLeft: 'auto' }}>
                  <FormLabel className="form-label" as="p" sx={{ textAlign: 'left !important' }}>
                    Antragsteller
                  </FormLabel>
                  <MuiToggleButton
                    options={[
                      { value: childrenBelongTo?.FIRST_APPLICANT?.value, label: '1' },
                      { value: childrenBelongTo?.SECOND_APPLICANT?.value, label: '2' },
                      { value: childrenBelongTo?.BOTH?.value, label: 'Beide' }
                    ]}
                  />
                </Box>
              </Stack>
            </Box>

            {/* Unbefristete Zusatzrente */}
            <Box>
              <HeaderTitle title="Unbefristete Zusatzrente" />
              <Stack direction={'row'} gap={2}>
                <Box>
                  <FormLabel className="form-label">Betrag</FormLabel>
                  <EuroField placeholder="monatlich" />
                </Box>

                <Box ml="auto">
                  <FormLabel className="form-label" as="p">
                    Antragsteller
                  </FormLabel>
                  <MuiToggleButton
                    options={[
                      { value: childrenBelongTo?.FIRST_APPLICANT?.value, label: '1' },
                      { value: childrenBelongTo?.SECOND_APPLICANT?.value, label: '2' },
                      { value: childrenBelongTo?.BOTH?.value, label: 'Beide' }
                    ]}
                  />
                </Box>
              </Stack>
            </Box>
            {/* Ehegattenunterhalt */}
            <Box>
              <HeaderTitle title="Ehegattenunterhalt" />
              <Stack direction={'row'} gap={2}>
                <Box>
                  <FormLabel className="form-label">Betrag</FormLabel>
                  <EuroField placeholder="monatlich" />
                </Box>

                <Box ml="auto">
                  <FormLabel className="form-label" as="p">
                    Antragsteller
                  </FormLabel>
                  <MuiToggleButton
                    options={[
                      { value: childrenBelongTo?.FIRST_APPLICANT?.value, label: '1' },
                      { value: childrenBelongTo?.SECOND_APPLICANT?.value, label: '2' },
                      { value: childrenBelongTo?.BOTH?.value, label: 'Beide' }
                    ]}
                  />
                </Box>
              </Stack>
            </Box>

            {/* Sonstige Einnahmen */}
            <Box>
              <HeaderTitle title="Sonstige Einnahmen" />
              <Stack direction={'row'} gap={2}>
                <Box>
                  <FormLabel className="form-label">Betrag</FormLabel>
                  <EuroField placeholder="monatlich" />
                </Box>

                <Box ml="auto">
                  <FormLabel className="form-label" as="p">
                    Antragsteller
                  </FormLabel>
                  <MuiToggleButton
                    options={[
                      { value: childrenBelongTo?.FIRST_APPLICANT?.value, label: '1' },
                      { value: childrenBelongTo?.SECOND_APPLICANT?.value, label: '2' },
                      { value: childrenBelongTo?.BOTH?.value, label: 'Beide' }
                    ]}
                  />
                </Box>
              </Stack>
            </Box>
          </Box>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Box sx={{ background: '#f5f5f5', p: 3, borderRadius: 1 }}>
            <Box
              sx={{
                background: '#f5f5f5',
                p: 3,
                borderRadius: 1,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                gap: '20px'
              }}>
              <Box>
                <HeaderTitle title="Bausparvertrag" />
                <Stack direction={'row'} gap={2}>
                  <Box>
                    <FormLabel className="form-label">Sparbeitrag</FormLabel>
                    <EuroField placeholder="monatlich" />
                  </Box>

                  <Box sx={{ marginLeft: 'auto' }}>
                    <FormLabel className="form-label" as="p" sx={{ textAlign: 'left !important' }}>
                      Antragsteller
                    </FormLabel>
                    <MuiToggleButton
                      options={[
                        { value: childrenBelongTo?.FIRST_APPLICANT?.value, label: '1' },
                        { value: childrenBelongTo?.SECOND_APPLICANT?.value, label: '2' },
                        { value: childrenBelongTo?.BOTH?.value, label: 'Beide' }
                      ]}
                    />
                  </Box>
                </Stack>
              </Box>
              <Box>
                <HeaderTitle title="Lebens- oder Rentenversicherung" />
                <Stack direction={'row'} gap={2}>
                  <Box>
                    <FormLabel className="form-label">Prämie</FormLabel>
                    <EuroField placeholder="monatlich" />
                  </Box>

                  <Box sx={{ marginLeft: 'auto' }}>
                    <FormLabel className="form-label" as="p" sx={{ textAlign: 'left !important' }}>
                      Antragsteller
                    </FormLabel>
                    <MuiToggleButton
                      options={[
                        { value: childrenBelongTo?.FIRST_APPLICANT?.value, label: '1' },
                        { value: childrenBelongTo?.SECOND_APPLICANT?.value, label: '2' },
                        { value: childrenBelongTo?.BOTH?.value, label: 'Beide' }
                      ]}
                    />
                  </Box>
                </Stack>
              </Box>
              <Box>
                <HeaderTitle title="Mietausgaben (warm)" />
                <Stack direction={'row'} gap={2}>
                  <Box>
                    <FormLabel className="form-label">Betrag</FormLabel>
                    <EuroField placeholder="monatlich" />
                  </Box>

                  <Box sx={{ marginLeft: 'auto' }}>
                    <FormLabel className="form-label" as="p" sx={{ textAlign: 'left !important' }}>
                      Antragsteller
                    </FormLabel>
                    <MuiToggleButton
                      options={[
                        { value: childrenBelongTo?.FIRST_APPLICANT?.value, label: '1' },
                        { value: childrenBelongTo?.SECOND_APPLICANT?.value, label: '2' },
                        { value: childrenBelongTo?.BOTH?.value, label: 'Beide' }
                      ]}
                    />
                  </Box>
                </Stack>
              </Box>
              <Box>
                <HeaderTitle title="Unterhaltsverpflichtung" />
                <Stack direction={'row'} gap={2}>
                  <Box>
                    <FormLabel className="form-label">Betrag</FormLabel>
                    <EuroField placeholder="monatlich" />
                  </Box>

                  <Box sx={{ marginLeft: 'auto' }}>
                    <FormLabel className="form-label" as="p" sx={{ textAlign: 'left !important' }}>
                      Antragsteller
                    </FormLabel>
                    <MuiToggleButton
                      options={[
                        { value: childrenBelongTo?.FIRST_APPLICANT?.value, label: '1' },
                        { value: childrenBelongTo?.SECOND_APPLICANT?.value, label: '2' }
                      ]}
                    />
                  </Box>
                </Stack>
              </Box>
              <Box>
                <HeaderTitle title="Private Krankenversicherung" />
                <Stack direction={'row'} gap={2}>
                  <Box>
                    <FormLabel className="form-label">Betrag</FormLabel>
                    <EuroField placeholder="monatlich" />
                  </Box>

                  <Box sx={{ marginLeft: 'auto' }}>
                    <FormLabel className="form-label" as="p" sx={{ textAlign: 'left !important' }}>
                      Antragsteller
                    </FormLabel>
                    <MuiToggleButton
                      options={[
                        { value: childrenBelongTo?.FIRST_APPLICANT?.value, label: '1' },
                        { value: childrenBelongTo?.SECOND_APPLICANT?.value, label: '2' }
                      ]}
                    />
                  </Box>
                </Stack>
              </Box>

              <Box>
                <HeaderTitle title="Sonstige Ausgaben" />
                <Stack direction={'row'} gap={2}>
                  <Box>
                    <FormLabel className="form-label">Betrag</FormLabel>
                    <EuroField placeholder="monatlich" />
                  </Box>

                  <Box sx={{ marginLeft: 'auto' }}>
                    <FormLabel className="form-label" as="p" sx={{ textAlign: 'left !important' }}>
                      Antragsteller
                    </FormLabel>
                    <MuiToggleButton
                      options={[
                        { value: childrenBelongTo?.FIRST_APPLICANT?.value, label: '1' },
                        { value: childrenBelongTo?.SECOND_APPLICANT?.value, label: '2' }
                      ]}
                    />
                  </Box>
                </Stack>
              </Box>
            </Box>
          </Box>
        </Grid>
      </Grid>
      <Box mt={4} sx={{ background: '#f5f5f5', p: 3 }}>
        <Typography variant="h6">Verbindlichkeiten</Typography>
        <LiabilitiesAddList />
        <Ratenkredit />
        <Box my={1}></Box>
        <DispositionKredit />
        <Box my={1}></Box>
        <Kreditkarte />
        <Box my={1}></Box>
        <PrivatesLeasing />
        <Box my={1}></Box>
        <Sonstige />
      </Box>
    </>
  );
}

export default FinancialSituation;

const HeaderTitle = ({ title }) => {
  return (
    <Stack direction="row" justifyContent={'space-between'} alignItems={'center'}>
      <Typography variant="label2">{title}</Typography>
      <IconButton size="small">
        <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24">
          <path
            fill="none"
            stroke="#f00"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"></path>
        </svg>
      </IconButton>
    </Stack>
  );
};
