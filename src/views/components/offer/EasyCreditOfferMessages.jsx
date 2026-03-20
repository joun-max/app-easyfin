import { Skeleton, Stack, Box, Grid, Typography } from '@mui/material';
import React, { useEffect, useState, useRef } from 'react';
import AccordianComp from '@/views/components/AccordianComp';
import ErrorBoundary from '@/services/ErrorBoundary';

function EasyCreditOfferMessages({ offer }) {
  const [expanded, setExpanded] = React.useState('Feasibility');
  const handleChange = (panel) => (event, newExpanded) => {
    setExpanded(newExpanded ? panel : false);
  };
  return (
    <>
      <AccordianComp
        expanded={expanded}
        handleChange={handleChange}
        id="Feasibility"
        header="Machbarkeit">
        <ErrorBoundary>
          <Grid container spacing={4}>
            {offer &&
              offer?.machbarkeit?.messages &&
              Array.isArray(offer?.machbarkeit.messages) &&
              offer?.machbarkeit.messages.map((item) => {
                return (
                  <Grid item xs={12} sm={6}>
                    <Stack direction={'row'} gap={2} alignItems={'start'}>
                      <Box>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width={13}
                          height={13}
                          viewBox="0 0 48 48"
                          style={{ marginTop: '-11px' }}>
                          <path
                            fill="currentColor"
                            stroke="currentColor"
                            strokeWidth={4}
                            d="M24 33a9 9 0 1 0 0-18a9 9 0 0 0 0 18Z"></path>
                        </svg>
                      </Box>
                      <Box>
                        <Typography as="p" variant="label4">
                          {item?.text}
                        </Typography>
                      </Box>
                    </Stack>
                  </Grid>
                );
              })}
          </Grid>
        </ErrorBoundary>
      </AccordianComp>
      <AccordianComp
        expanded={expanded}
        handleChange={handleChange}
        id="Completeness"
        header="Vollständigkeit">
        <ErrorBoundary>
          <Grid container spacing={4}>
            {offer &&
              offer?.machbarkeit?.messages &&
              Array.isArray(offer?.machbarkeit.messages) &&
              offer?.vollstaendigkeit.messages.map((item) => {
                return (
                  <Grid item xs={12} sm={6}>
                    <Stack direction={'row'} gap={2} alignItems={'start'}>
                      <Box>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width={13}
                          height={13}
                          viewBox="0 0 48 48"
                          style={{ marginTop: '-11px' }}>
                          <path
                            fill="currentColor"
                            stroke="currentColor"
                            strokeWidth={4}
                            d="M24 33a9 9 0 1 0 0-18a9 9 0 0 0 0 18Z"></path>
                        </svg>
                      </Box>
                      <Box>
                        <Typography as="p" variant="label4">
                          {item?.text}
                        </Typography>
                      </Box>
                    </Stack>
                  </Grid>
                );
              })}
          </Grid>
        </ErrorBoundary>
      </AccordianComp>
    </>
  );
}

export default EasyCreditOfferMessages;
