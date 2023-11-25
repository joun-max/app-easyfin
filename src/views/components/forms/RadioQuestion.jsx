import React from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { options } from 'numeral';

function RadioQuestion({ isActive=false,  option }) {
    return (
       
            <Stack
                direction='row'
                alignItems='center'
                justifyContent='start'
                sx={{cursor:"inherit"}}
                gap={4}
            >
                {isActive ? (
                    <Icon icon='clarity:check-circle-solid' width={25} color='#7367F0'/>
                ) : (
                    <Icon icon='ph:circle-thin' width={25}/>
                )}
                <Typography as='p' variant='body1'>
                    {option}
                </Typography>
            </Stack>
    
    );
}

export default RadioQuestion;
