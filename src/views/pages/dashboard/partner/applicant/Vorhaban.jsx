import { Box, Grid, Stack } from '@mui/material';
import React, { useState } from 'react';
import { useFormik, FieldArray } from 'formik';
import * as yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import { Icon } from '@iconify/react';
import FixedFooter from '@/views/includes/FixedFooter';
import CostsNewBuilding from '@/views/components/forms/applicantStep3/CostsNewBuilding';
import CostsPurchase from '@/views/components/forms/applicantStep3/CostsPurchase';
import CostsPurchaseDeveloper from '@/views/components/forms/applicantStep3/CostsPurchaseDeveloper';
import CostsModernization from '@/views/components/forms/applicantStep3/CostsModernization';
import FollowUpFinance from '@/views/components/forms/applicantStep3/FollowUpFinance';
import FinancingCost from '@/views/components/forms/applicantStep3/FinancingCost';
import PersonContribution from '@/views/components/forms/applicantStep3/PersonContribution';
import Capital from '@/views/components/forms/applicantStep3/Capital';
import LoanFinanceObject from '@/views/components/forms/applicantStep3/LoanFinanceObject';
import AssetsUsedHousehold from '@/views/components/forms/applicantStep3/AssetsUsedHousehold';
import PropertyUsedHousehold from '@/views/components/forms/applicantStep3/PropertyUsedHousehold';
import ExternalLoans from '@/views/components/forms/applicantStep3/ExternalLoans';
import Preference from '@/views/components/forms/applicantStep3/Preference';
import FinanceRequest from '@/views/components/forms/applicantStep3/FinanceRequest';

function Vorhaban() {
    const { applicantData, setApplicantData } = useAuth();
    const [loanType,setLoadType] = useState('New building');
    const [accordian, setAccordian] = useState({
        financialNeed: true,
        assets: false,
        preferences: false,
        financingRequest: false,
    });
    const initialState = {
        employerLoan: [],
        publicLoan: [],
        installmentLoan: [],
        buildingSavingsLoan: [],
        preferences: {},
    };
    // const Schema = yup.object({
    //   amountSaved: yup.number().required("Field is required"),
    //   savingscontribution: yup.number().required("Field is required"),

    // })
    const formik = useFormik({
        initialValues: initialState,
        //   validationSchema: Schema,
        onSubmit: (values) => {
            setApplicantData({
                ...applicantData,
                finance: {
                    ...applicantData.finance,
                    ['buildingSavingContract']: { ...values },
                },
            });
        },
    });

    const loanTypeHandler = (e) => {
        let val= e.target.value;
        setLoadType(val)

    }

    const getLoanTypeForm = () => {
        switch (loanType) {
            case "New building":
                return  <CostsNewBuilding formik={formik} />
            case "purchase":
                return  <CostsPurchase formik={formik} />
            case "purchaseDeveloper":
                return  <CostsPurchaseDeveloper formik={formik} />
            case "Modernization":
                return  <CostsModernization formik={formik} />
            case "Follow-up financing":
                return  <></>
            case "Raising capital":
                return  <></>
                
        
            default:
                break;
        }
    }

    return (
        <>
            <Box className='bg_main'>
                <label className='f15w400 label_block'>
                    What will the loan be used for?
                </label>
                <select class='border_0' onChange={loanTypeHandler}>
                    <option value='New building'>
                        New building (own building project)
                    </option>
                    <option value='purchase'>purchase</option>
                    <option value='purchaseDeveloper'>
                        Purchase (new building from the developer)
                    </option>
                    <option value='Modernization'>
                        Modernization (conversion / extension)
                    </option>
                    <option value='Follow-up financing'>
                        Follow-up financing
                    </option>
                    <option value='Raising capital'>Raising capital</option>
                </select>
            </Box>
{/* Accrodian 1 */}
            <Box mt={4}>
                <Stack
                    direction='row'
                    gap={2}
                    mb={4}
                    alignItems='center'
                    color='#fff'
                    p={2}
                    borderRadius={0.5}
                    sx={{ backgroundColor: 'primary.main',cursor:"pointer" }}
                    onClick={()=>setAccordian(prevState => ({...prevState,financialNeed:!prevState.financialNeed}))}
                >
                    <Box>
                        <Icon icon='tabler:chevron-down' width={22} style={!accordian.financialNeed ? {rotate:"360deg"} : {rotate:"180deg"}}/>
                    </Box>
                    <Box>Financial needs</Box>
                    <Box marginLeft='auto'>Total capital requirement: 0 €</Box>
                </Stack>
                <Box sx={accordian.financialNeed ? {display:"block"} : {display:"none"} }>
                    <Box mt={4}>

                        {getLoanTypeForm()}
                       

                        {/* <FollowUpFinance formik={formik}/> */}
                    </Box>

                    {loanType==='Modernization' || loanType==="Raising capital" && (
                            <Box mt={4}>
                            <Capital formik={formik} />
                        </Box>
                    )}

                    <Box mt={4}>
                        <LoanFinanceObject formik={formik} />
                    </Box>
                    <Box mt={4}>
                        <FinancingCost formik={formik} />
                    </Box>
                </Box>
            </Box>

{/* Accrodian 2*/}

            <Box mt={4}>
                <Stack
                    direction='row'
                    gap={2}
                    mb={4}
                    alignItems='center'
                    color='#fff'
                    p={2}
                    borderRadius={0.5}
                    sx={{ backgroundColor: 'primary.main',cursor:"pointer" }}
                    onClick={()=>setAccordian(prevState => ({...prevState,assets:!prevState.assets}))}
                >
                    <Box>
                        <Icon icon='tabler:chevron-down' width={22} style={!accordian.assets ? {rotate:"360deg"} : {rotate:"180deg"}}/>
                    </Box>
                    <Box>Equity used, assets and third-party loans</Box>
                    <Box marginLeft='auto'>Capital employed: €0</Box>
                </Stack>
                <Box sx={accordian.assets ? {display:"block"} : {display:"none"} }>
                    <Box mt={4}>
                        <PersonContribution formik={formik} />
                    </Box>

                    <Box mt={4}>
                        <AssetsUsedHousehold formik={formik} />
                    </Box>
                    <Box mt={4}>
                        <PropertyUsedHousehold formik={formik} />
                    </Box>
                    <Box mt={4}>
                        <ExternalLoans formik={formik} />
                    </Box>
                </Box>
            </Box>
{/* Accrodian 3 */}

            <Box mt={4}>
                <Stack
                    direction='row'
                    gap={2}
                    mb={4}
                    alignItems='center'
                    color='#fff'
                    p={2}
                    borderRadius={0.5}
                    sx={{ backgroundColor: 'primary.main',cursor:"pointer" }}
                    onClick={()=>setAccordian(prevState => ({...prevState,preferences:!prevState.preferences}))}
                >
                    <Box>
                        <Icon icon='tabler:chevron-down' width={22} style={!accordian.preferences ? {rotate:"360deg"} : {rotate:"180deg"}}/>
                    </Box>

                    <Box>preferences</Box>
                    <Box marginLeft="auto">0 of 10 </Box>
                </Stack>
                <Box marginLeft='auto' sx={accordian.preferences ? {display:"block"} : {display:"none"} }>
                    <Preference formik={formik} />
                </Box>
            </Box>

{/* Accrodian 4 */}

            <Box mt={4}>
                <Stack
                    direction='row'
                    gap={2}
                    mb={4}
                    alignItems='center'
                    color='#fff'
                    p={2}
                    borderRadius={0.5}
                    sx={{ backgroundColor: 'primary.main',cursor:"pointer" }}
                    onClick={()=>setAccordian(prevState => ({...prevState,financingRequest:!prevState.financingRequest}))}
                >
                    <Box>
                        <Icon icon='tabler:chevron-down' width={22} style={!accordian.financingRequest ? {rotate:"360deg"} : {rotate:"180deg"}}/>
                    </Box>
                    <Box>Financing request</Box>
                    <Box marginLeft='auto'>Overfinancing : €0</Box>
                </Stack>
                <Box sx={accordian.financingRequest ? {display:"block"} : {display:"none"} }>
                    <FinanceRequest formik={formik} />
                </Box>
            </Box>
        </>
    );
}

export default Vorhaban;
