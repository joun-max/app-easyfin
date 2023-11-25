import React from 'react';
import { Box, Button, Divider, Grid, Stack, Typography } from '@mui/material';

function CostsModernization({ formik }) {
    return (
        <>
            <Stack direction='row' justifyContent='space-between'>
                <Box>Cost</Box>
                <Box>Cost: 0 €</Box>
            </Stack>
            <Box className='bg_main applicant_form'>
                <Grid container spacing={5}>
                    <Grid item xs={12} sm={4}>
                        <label className='f15w400'>Modernization costs</label>
                        <Box position='relative'>
                            <input
                                type='number'
                                className='w_100 c_input border_0'
                                name='modernizationCosts'
                            />
                            <span className='input-props'>€</span>
                        </Box>
                    </Grid>

                    <Grid item xs={12} sm={4}>
                        <label className='f15w400 label_block'>
                            Number of partial payments
                        </label>
                        <Box position='relative'>
                            <input
                                type='text'
                                className='w_100 c_input border_0'
                                name='numberPartialPayments'
                            />
                        </Box>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                        <label className='f15w400 label_block'>
                            Renovation costs
                        </label>
                        <Box position='relative'>
                            <input
                                type='text'
                                className='w_100 c_input border_0'
                                name='renovationCosts'
                            />
                            <span className='input-props'>€</span>
                        </Box>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                        <label className='f15w400 label_block'>
                            other costs
                        </label>
                        <Box position='relative'>
                            <input
                                type='text'
                                className='w_100 c_input border_0'
                                name='otherCosts'
                            />
                        </Box>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                        <label className='f15w400 label_block'>
                            furniture costs
                        </label>
                        <Box position='relative'>
                            <input
                                type='text'
                                className='w_100 c_input border_0'
                                name='furnitureCosts'
                            />
                            <span className='input-props'>%</span>
                        </Box>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                        <label className='f15w400 label_block'>
                            Endenergie(geplant)
                        </label>
                        <Box position='relative'>
                            <input
                                type='text'
                                className='w_100 c_input border_0'
                                name='endenergie'
                            />
                            <span className='input-props'>
                                kWh/m<sup>2</sup>a
                            </span>
                        </Box>
                    </Grid>

                    <Grid item xs={12}>
                        <Divider sx={{ borderColor: '#000' }} />
                    </Grid>
                    <Grid item xs={12} sm={3}>
                        <label className='f15w400 label_block'>
                            total cost
                        </label>

                        <Typography as='p' variant='sutitle1'>
                            €0
                        </Typography>
                    </Grid>
                    <Grid item xs={12} sm={3}>
                        <label className='f15w400 label_block'>
                            Of these, costs already paid
                        </label>
                        <Box position='relative'>
                            <input
                                type='text'
                                className='w_100 c_input border_0'
                                name='paidOfTotal'
                            />
                            <span className='input-props'>€</span>
                        </Box>
                    </Grid>
                </Grid>
            </Box>
        </>
    );
}

export default CostsModernization;
