import { Skeleton, Stack, Box } from '@mui/material';
import React, { useEffect, useState, useRef } from 'react';
import AccordianComp from '@/views/components/AccordianComp';
import ErrorBoundary from '@/services/ErrorBoundary';

function CalculationTab({ calculations, loading }) {
  const [expanded, setExpanded] = React.useState('Haushaltsrechnung');
  const handleChange = (panel) => (event, newExpanded) => {
    setExpanded(newExpanded ? panel : false);
  };
  return (
    <>
      {console.log(calculations)}
      {!calculations && loading && (
        <Stack direction="column" gap={5}>
          <Box>
            <Skeleton variant="rectangular" width={'100%'} height={40} animation="wave" />
            <Stack direction={'column'} gap={2} mt={3}>
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
            </Stack>
          </Box>
          <Box>
            <Skeleton variant="rectangular" width={'100%'} height={40} animation="wave" />
            <Stack direction={'column'} gap={2} mt={3}>
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
            </Stack>
          </Box>
          <Box>
            <Skeleton variant="rectangular" width={'100%'} height={40} animation="wave" />
            <Stack direction={'column'} gap={2} mt={3}>
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
              <Skeleton variant="rectangular" width={'60%'} height={10} animation="wave" />
            </Stack>
          </Box>
        </Stack>
      )}

      {calculations && !loading && (
        <>
          <AccordianComp
            expanded={expanded}
            handleChange={handleChange}
            id="Haushaltsrechnung"
            header="Haushaltsrechnung">
            <ErrorBoundary>
              {calculations?.haushaltsrechnung &&
                calculations?.haushaltsrechnung.map((item, index) => {
                  const decodedHtml = Buffer.from(item?.html, 'base64').toString('utf8');
                //   const decodedHtml = atob(item?.html);
                  const blob = new Blob([decodedHtml], { type: 'text/html' });
                  const url = URL.createObjectURL(blob);
                  return <div dangerouslySetInnerHTML={{ __html: decodedHtml }} />;
                })}
            </ErrorBoundary>
          </AccordianComp>
          <AccordianComp
            expanded={expanded}
            handleChange={handleChange}
            id="Lebensphasenplanung"
            header="Lebensphasenplanung">
            <ErrorBoundary>
              {calculations?.lebensphasenplanung &&
                calculations?.lebensphasenplanung.map((item, index) => {
                   const decodedHtml = Buffer.from(item?.html, 'base64').toString('utf8');
                  return <div dangerouslySetInnerHTML={{ __html: decodedHtml }} />;
                })}
            </ErrorBoundary>
          </AccordianComp>
          <AccordianComp
            expanded={expanded}
            handleChange={handleChange}
            id="Kondition"
            header="Kondition">
            <ErrorBoundary>
              {calculations?.kondition &&
                calculations?.kondition.map((item, index) => {
                   const decodedHtml = Buffer.from(item?.html, 'base64').toString('utf8');
                  return <div dangerouslySetInnerHTML={{ __html: decodedHtml }} />;
                })}
            </ErrorBoundary>
          </AccordianComp>
          <AccordianComp
            expanded={expanded}
            handleChange={handleChange}
            id="Beleihungsauslauf"
            header="Beleihungsauslauf">
            <ErrorBoundary>
              {calculations?.beleihungsauslauf &&
                calculations?.beleihungsauslauf.map((item, index) => {
                   const decodedHtml = Buffer.from(item?.html, 'base64').toString('utf8');
                  return <div dangerouslySetInnerHTML={{ __html: decodedHtml }} />;
                })}
            </ErrorBoundary>
          </AccordianComp>
        </>
      )}
    </>
  );
}

export default CalculationTab;
