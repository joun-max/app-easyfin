// ** React Imports
import React, { Fragment, useEffect, useState } from 'react';
import { useRouter } from 'next/router';

// ** MUI Imports
import {
  Box,
  Divider,
  Card,
  Grid,
  Button,
  Stepper,
  StepLabel,
  Typography,
  styled,
  Stack
} from '@mui/material';
import MuiStep from '@mui/material/Step';
import Avatar from '@mui/material/Avatar';

import CardContent from '@mui/material/CardContent';
import { hexToRGBA } from '@/utils/hepler';
import { Icon } from '@iconify/react';
import { toast, ToastContainer } from 'react-toastify';

// ** Custom Components Imports
import StepperCustomDot from '@/views/components/StepperCustomDot';

// ** Styled Component
import StepperWrapper from '@/views/components/StepperWrapper';
import { Container } from '@mui/material';
import Step1 from './Step1';
import Step2 from './Step2';
import Step3 from './Step3';
import Step4 from './Step4';
import Step5 from './Step5';
import Step6 from './Step6';
import Step7 from './Step7';
import { useAuth } from '@/hooks/useAuth';
import CustomAvatar from '@/views/components/Avatar';
import Translations from '@/layouts/components/Translations';

const steps = [
  {
    title: 'basicInfo',
    subtitle: '',
    icon: 'tabler:user',
    slug: 'intro'
  },
  {
    title: 'brokerInformation',
    subtitle: '',
    icon: 'la:certificate',
    slug: 'makler-information'
  },
  {
    title: 'taxInformation',
    subtitle: '',
    icon: 'tabler:link',
    slug: 'steuerinformation'
  },
  {
    title: 'documents',
    subtitle: '',
    icon: 'tabler:link',
    slug: 'document'
  },
  {
    title: 'provision',
    subtitle: '',
    icon: 'tabler:link',
    slug: 'provision'
  },
  {
    title: 'company',
    subtitle: '',
    icon: 'tabler:link',
    slug: 'company'
  }
];

const StepperHeaderContainer = styled(CardContent)(({ theme }) => ({
  borderRight: `1px solid ${theme.palette.divider}`,
  [theme.breakpoints.down('md')]: {
    display: 'none',
    borderRight: 0,
    borderBottom: `1px solid ${theme.palette.divider}`
  }
}));

const Step = styled(MuiStep)(({ theme }) => ({
  paddingLeft: theme.spacing(3),
  paddingRight: theme.spacing(3),
  '&:first-of-type': {
    paddingLeft: 0
  },
  '&:last-of-type': {
    paddingRight: 0
  },
  '& .MuiStepLabel-iconContainer': {
    display: 'none'
  },
  '& .step-label': {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center !important',
    justifyContent: 'center'
    // minHeight:"88px"
  },
  '& .step-subtitle': {
    color: `${theme.palette.text.disabled} !important`
  },
  '& + svg': {
    [theme.breakpoints.down('md')]: {
      display: 'none !important'
    },
    color: theme.palette.text.disabled
  },
  '&.Mui-completed .step-title': {
    color: theme.palette.text.disabled
  },
  '&.Mui-completed + svg': {
    color: theme.palette.primary.main,
    [theme.breakpoints.down('md')]: {
      display: 'none !important'
    }
  }
}));

const PartnerOnboarding = ({ activestep, userId, mode, userData, profileId, permissions }) => {
  const router = useRouter();
  const { partnerOnboarding, setPartnerOnboarding } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [completedStep, setCompletedStep] = useState(activeStep);
  const [submitForm, setSubmitForm] = useState(false);
  useEffect(() => {
    if (activestep) {
      switch (activestep) {
        case 'intro':
          setActiveStep(0);
          setCompletedStep(0);
          break;
        case 'makler-information':
          setActiveStep(1);
          setCompletedStep(1);
          break;
        case 2:
        case 'steuerinformation':
          setActiveStep(2);
          setCompletedStep(2);
          break;
        case 3:
        case 'document':
          setActiveStep(3);
          setCompletedStep(3);
          break;
        case 4:
        case 'provision':
          setActiveStep(4);
          setCompletedStep(4);
          break;
        case 5:
        case 'company':
          setActiveStep(5);
          setCompletedStep(5);
          break;
        default:
          setActiveStep(0);
          setCompletedStep(0);
          break;
      }
    }
  }, [activestep]);

  // Handle Stepper
  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
    // router.push(`/onboarding/${userId}/${steps[activeStep - 1].slug}`);
  };

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
    if (completedStep <= activeStep) {
      setCompletedStep(activeStep + 1);
    }
    // router.push(`/onboarding/${userId}/${steps[activeStep + 1].slug}`);
  };

  useEffect(() => {
    if (activeStep > completedStep) {
      setCompletedStep(activeStep);
    }
  }, [activeStep]);

  const directJump = (step, index) => {
    if (index <= completedStep) {
      // setSubmitForm(true);
      // router.push(steps[index].slug);
      if (!submitForm) {
        setActiveStep(index);

        // router.push(`/onboarding/${userId}/${steps[index].slug}`);
      } else {
        toast.info('Data is changed,Please save to move next', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      }
    }
  };

  const getStepContent = (steps, activeStep, handleBack, handleNext) => {
    switch (activeStep) {
      case 0:
        return (
          <Step1
            steps={steps}
            activeStep={activeStep}
            handleBack={handleBack}
            handleNext={handleNext}
            userId={userId}
            setSubmitForm={setSubmitForm}
            submitForm={submitForm}
            userData={userData}
            profileId={profileId}
          />
        );
      case 1:
      case 'makler-information':
        return (
          <Step2
            steps={steps}
            activeStep={activeStep}
            handleBack={handleBack}
            handleNext={handleNext}
            userId={userId}
            setSubmitForm={setSubmitForm}
            submitForm={submitForm}
            userData={userData}
            profileId={profileId}
          />
        );
      case 2:
      case 'steuerinformation':
        return (
          <Step3
            steps={steps}
            activeStep={activeStep}
            handleBack={handleBack}
            handleNext={handleNext}
            userId={userId}
            setSubmitForm={setSubmitForm}
            submitForm={submitForm}
            userData={userData}
            profileId={profileId}
          />
        );
      case 3:
      case 'document':
        return (
          <Step5
            steps={steps}
            activeStep={activeStep}
            handleBack={handleBack}
            handleNext={handleNext}
            userId={userId}
            setSubmitForm={setSubmitForm}
            submitForm={submitForm}
            userData={userData}
            profileId={profileId}
          />
        );
      case 4:
      case 'impressum':
        return (
          <Step6
            steps={steps}
            activeStep={activeStep}
            handleBack={handleBack}
            handleNext={handleNext}
            userId={userId}
            setSubmitForm={setSubmitForm}
            submitForm={submitForm}
            userData={userData}
            profileId={profileId}
          />
        );
      case 5:
      case 'company':
        return (
          <Step7
            steps={steps}
            activeStep={activeStep}
            handleBack={handleBack}
            handleNext={handleNext}
            userId={userId}
            setSubmitForm={setSubmitForm}
            submitForm={submitForm}
            userData={userData}
            profileId={profileId}
            permissions={permissions}
          />
        );

      default:
        return 'Unknown Step';
    }
  };

  return (
    <Container maxWidth="xl">
      <Grid container spacing={4}>
        <Grid item xs={12} sm={12}>
          <Card
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', md: 'column' },
              boxShadow: 'rgba(47, 43, 61, 0.1) 0px 4px 18px 0px',

              marginTop: '2rem'
            }}>
            <StepperHeaderContainer>
              <StepperWrapper sx={{ height: '100%' }}>
                <Stepper
                  sx={{
                    padding: '1rem',
                    justifyContent: 'space-between'
                  }}
                  activeStep={activeStep}
                  connector={<Icon icon="tabler:chevron-right" />}>
                  {steps.map((step, index) => {
                    const RenderAvatar = activeStep >= index ? CustomAvatar : Avatar;
                    return (
                      <Step
                        key={index}
                        onClick={() => directJump(step, index)}
                        sx={{
                          ...(activeStep < index && {
                            display: {
                              sm: 'none !important',
                              md: 'flex !important'
                            }
                          }),
                          ...(activeStep > index && {
                            display: {
                              sm: 'none !important',
                              md: 'flex !important'
                            }
                          })
                        }}
                        // as='div'
                      >
                        <StepLabel StepIconComponent={StepperCustomDot}>
                          <Box
                            className="step-label"
                            sx={{
                              ...((completedStep > index || activeStep === index) && {
                                cursor: 'pointer'
                              })
                            }}>
                            <RenderAvatar
                              variant="rounded"
                              {...(activeStep >= index && {
                                color: 'success',
                                skin: 'light'
                              })}
                              {...(activeStep === index && {
                                skin: 'filled'
                              })}
                              {...(completedStep >= index && {
                                color: 'primary'
                              })}
                              sx={{
                                ...(activeStep === index && {
                                  boxShadow: (theme) => theme.shadows[5],
                                  backgroundColor: (theme) =>
                                    `${hexToRGBA(theme.palette.primary.main, 1)} !important`,
                                  cursor: 'pointer'
                                }),
                                ...(completedStep >= index &&
                                  activeStep !== index && {
                                    backgroundColor: (theme) =>
                                      hexToRGBA(theme.palette.success.main, 0.71),
                                    color: '#fff',
                                    cursor: 'pointer'
                                  }),
                                marginRight: '10px !important'
                              }}>
                              <Icon icon={step.icon} />
                            </RenderAvatar>
                            <div>
                              <Typography
                                color="text.primary"
                                className="step-title"
                                mt={1}
                                textAlign={'center'}>
                                <Translations text={step.title} />
                              </Typography>
                            </div>
                          </Box>
                        </StepLabel>
                      </Step>
                    );
                  })}
                </Stepper>
              </StepperWrapper>
            </StepperHeaderContainer>
          </Card>
          <Card
            sx={{
              marginTop: '2rem',
              minHeight: '700px',
              marginBottom: '4rem',
              boxShadow: 'rgba(47, 43, 61, 0.1) 0px 4px 18px 0px'
            }}>
            <CardContent sx={{ width: '100%', padding: '1rem' }}>
              {getStepContent(steps, activeStep, handleBack, handleNext)}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default PartnerOnboarding;

function CommentList({ transalationKey, comment }) {
  return (
    <li
      style={{
        display: 'flex',
        flexDirection: 'column',
        listStyle: 'circle',
        marginBottom: '1rem'
      }}>
      <>
        <Stack direction="row">
          <div>
            <Icon
              icon="zondicons:close-outline"
              width="1.2rem"
              height="1.2rem"
              style={{
                color: '#ff0000',
                marginRight: '10px',
                marginTop: '2px'
              }}
            />
          </div>
          <div>
            <Typography as="span" fontWeight={600} fontSize={'17px'}>
              <Translations text={transalationKey} />
            </Typography>
            <Typography as="p">
              <Typography as="span" sx={{ fontSize: '15px !important' }}>
                {comment}
              </Typography>
            </Typography>
          </div>
        </Stack>
      </>
    </li>
  );
}
