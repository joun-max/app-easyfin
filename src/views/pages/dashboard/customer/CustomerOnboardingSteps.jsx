import { Stack, Box, Typography } from '@mui/material';
import React from 'react';
import { Icon } from '@iconify/react';
import { sub } from 'date-fns';

function CustomerOnboardingSteps({
    steps,
    activeSteps,
    activeSubSteps,
    completedStep,
    completedSubStep,
}) {
    return (
        <>
            {steps.map((item, index) => (
                <Box key={item.step}>
                    <Stack direction='row' gap={3} mb={2}>
                        <Box>
                            {(completedStep && completedStep.includes(item.step)) && (
                                <Icon icon='carbon:checkmark-filled' style={{color:"#7367F0"}} width={18}/>
                            )}
                        </Box>
                        <Box>
                            <Typography
                                as='p'
                                sx={{ fontSize: '15px', fontWeight: '500' }}
                                color={activeSteps===item.step ? "primary.main" :"text.main"}
                            >
                                {item.label}
                            </Typography>
                        </Box>
                    </Stack>
                    {item.subStep && (
                        <Box
                            marginLeft={3}
                            mb={2}
                            sx={
                                activeSteps === item.step
                                    ? { display: 'block' }
                                    : { display: 'none' }
                            }
                        >
                            {item.subStep.map((sub, index) => {
                                return (
                                    <Box key={sub.label} ml={5} mb={2}>
                                        <Typography as='p' variant='body1' color={(activeSteps===sub.step && activeSubSteps === sub.subStep) ? "primary.main" :"text.main"}>
                                            {sub.label}
                                        </Typography>
                                    </Box>
                                );
                            })}
                        </Box>
                    )}
                </Box>
            ))}
        </>
    );
}

export default CustomerOnboardingSteps;
