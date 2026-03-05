import { IconButton, Stack } from '@mui/material';
import React from 'react';
import { Icon } from '@iconify/react';
function ActionButton({ activeStep, steps, handleBack }) {
    return (
        <Stack
            direction='row'
            alignItems='center'
            justifyContent='space-between'
            mb={"2rem"}
        >
            <IconButton
            sx={{

                padding:"5px"
            }}
                size='large'
                disabled={activeStep === 0}
                onClick={handleBack}
            >
                <Icon icon='tabler:direction-sign' rotate={2} />
            </IconButton>
            <IconButton size='large'  type='submit'
            sx={{

                padding:"5px"
            }}>
                <Icon icon='tabler:direction-sign' />
            </IconButton>
        </Stack>
    );
}

export default ActionButton;
