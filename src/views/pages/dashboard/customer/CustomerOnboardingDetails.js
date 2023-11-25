import { Box, Button, Grid, Stack, Typography } from '@mui/material';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import CustomerOnboardingSteps from './CustomerOnboardingSteps';
import Start from '@/views/components/forms/customerOnboarding/Start';
import PersonalInformation from '@/views/components/forms/customerOnboarding/PersonalInformation';
import Employment from '@/views/components/forms/customerOnboarding/Employment';
import Income from '@/views/components/forms/customerOnboarding/Income';
import Expenses from '@/views/components/forms/customerOnboarding/Expenses';
import Assets from '../../../components/forms/customerOnboarding/Assets';
import Properties from '../../../components/forms/customerOnboarding/Properties';
import Liabilities from '../../../components/forms/customerOnboarding/Liabilities';
import PropertyDetails from '../../../components/forms/customerOnboarding/PropertyDetails';
import MortgageDetails from '../../../components/forms/customerOnboarding/MortgageDetails';
import { useRouter } from 'next/router';

function CustomerOnboardingDetails({ slug }) {
    const [activeSteps, setActiveSteps] = useState(0);
    const [activeSubSteps, setActiveSubSteps] = useState(0);
    const [completedStep, setCompletedStep] = useState([]);
    const [completedSubStep, setCompletedSubStep] = useState(-1);
    const route = useRouter();

    useEffect(() => {
        reloadSteps();
    }, []);

    const reloadSteps = () => {
        // Todo
    };

    const handleNext = () => {
        if (activeSteps === steps.length - 1) {
            return;
        }
        let slug = '';
        if (
            steps[activeSteps].subStep &&
            steps[activeSteps].subStep.length - 1 !== activeSubSteps
        ) {
            setActiveSubSteps((prev) => prev + 1);
            setCompletedSubStep(activeSubSteps);

            slug = steps[activeSteps].subStep[activeSubSteps + 1].slug;
        } else if (
            steps[activeSteps].subStep &&
            steps[activeSteps].subStep.length - 1 === activeSubSteps
        ) {
            setActiveSteps((prev) => prev + 1);
            setActiveSubSteps(0);
            setCompletedStep([...completedStep, activeSteps]);
            setCompletedSubStep(activeSubSteps + 1);
            if (steps[activeSteps + 1].slug) {
                slug = steps[activeSteps + 1].slug;
            } else {
                slug = steps[activeSteps + 1].subStep[0].slug;
            }
        } else {
            setActiveSteps((prev) => prev + 1);
            setActiveSubSteps(0);
            setCompletedStep([...completedStep, activeSteps]);
            if (steps[activeSteps + 1].slug) {
                slug = steps[activeSteps + 1].slug;
            } else {
                slug = steps[activeSteps + 1].subStep[0].slug;
            }
        }

        route.push(`/onboarding/customer/application-details/${slug}`);
    };

    const handleBack = () => {
        if (activeSteps === 0) {
            return;
        }
        // debugger
        if (steps[activeSteps - 1].subStep && activeSubSteps === 0) {
            setActiveSubSteps(steps[activeSteps - 1].subStep.length - 1);
            setActiveSteps((prev) => prev - 1);
        } else if (steps[activeSteps].subStep && activeSubSteps > 0) {
            setActiveSubSteps((prev) => prev - 1);
        } else {
            setActiveSteps((prev) => prev - 1);

            if (steps[activeSteps - 1].subStep) {
                setActiveSubSteps(steps[activeSteps - 1].subStep.length - 1);
            }
        }
    };

    const renderStepForms = (step, subStep) => {
        switch (step) {
            case 0:
                return <Start next={handleNext} back={handleBack} />;
            case 1:
                if (subStep === 0) {
                    return (
                        <PersonalInformation
                            next={handleNext}
                            back={handleBack}
                        />
                    );
                } else if (subStep === 1) {
                    return <Employment next={handleNext} back={handleBack} />;
                } else if (subStep === 2) {
                    return <Income next={handleNext} back={handleBack} />;
                } else if (subStep === 3) {
                    return <Expenses next={handleNext} back={handleBack} />;
                }
            case 2:
                if (subStep === 0) {
                    return <Assets next={handleNext} back={handleBack} />;
                } else if (subStep === 1) {
                    return <Properties next={handleNext} back={handleBack} />;
                } else if (subStep === 2) {
                    return <Liabilities next={handleNext} back={handleBack} />;
                } else {
                    return 'unknown step';
                }
            case 3:
                return <PropertyDetails next={handleNext} back={handleBack} />;
            case 4:
                return <MortgageDetails next={handleNext} back={handleBack} />;
            default:
                return 'Unknown step';
        }
    };

    return (
        <Box my={5}>
            <Grid
                container
                my={'3rem'}
                sx={{ borderBottom: '1px solid #ccc' }}
                pb={5}
                alignItems='center'
            >
                <Grid item xs={12} sm={4}>
                    <Typography as='h5' variant='h5' textAlign={'right'}>
                        {steps[activeSteps].heading}
                    </Typography>
                </Grid>
                <Grid item xs={12} sm={8} textAlign='right'>
                    <Link href='/dashboard/customer'>Back to dashboard</Link>
                </Grid>
            </Grid>
            <Grid container>
                <Grid item xs={12} sm={3}>
                    <CustomerOnboardingSteps
                        steps={steps}
                        activeSteps={activeSteps}
                        activeSubSteps={activeSubSteps}
                        completedStep={completedStep}
                        completedSubStep={completedSubStep}
                    />
                </Grid>
                <Grid item xs={12} sm={9}>
                    <Box sx={{ width: { xs: '100%', sm: '600px' } }}>
                        {renderStepForms(activeSteps, activeSubSteps)}
                    </Box>
                </Grid>
            </Grid>
        </Box>
    );
}

export default CustomerOnboardingDetails;

const steps = [
    {
        step: 0,
        label: 'Start',
        heading: 'Start',
        subStep: null,
        slug: 'start',
    },
    {
        step: 1,
        label: 'About',
        heading: 'About',
        subStep: [
            {
                step: 1,
                subStep: 0,
                label: 'Personal information',
                heading: 'Personal information',
                slug: 'personal-information',
            },
            {
                step: 1,
                subStep: 1,
                label: 'Employment',
                heading: 'Employment',
                slug: 'employment',
            },
            {
                step: 1,
                subStep: 2,
                label: 'Income',
                heading: 'Income',
                slug: 'imcome',
            },
            {
                step: 1,
                subStep: 3,
                label: 'Expenses',
                heading: 'Expenses',
                slug: 'expenses',
            },
        ],
    },
    {
        step: 2,
        label: 'Finances',
        heading: 'Finances',
        subStep: [
            {
                step: 2,
                subStep: 0,
                label: 'Assets',
                heading: 'Assets',
                slug: 'assets',
            },
            {
                step: 2,
                subStep: 1,
                label: 'Properties',
                heading: 'Properties',
                slug: 'properties',
            },
            {
                step: 2,
                subStep: 2,
                label: 'Liabilities',
                heading: 'Liabilities',
                slug: 'liabilities',
            },
        ],
    },
    {
        step: 3,
        label: 'Property details',
        heading: 'Property details',
        subStep: null,
        slug: 'property-details',
    },
    {
        step: 4,
        label: 'Mortgage details',
        heading: 'Mortgage details',
        subStep: null,
        slug: 'mortgage-details',
    },
];
