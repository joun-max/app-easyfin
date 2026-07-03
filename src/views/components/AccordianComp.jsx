import React from 'react';
import { styled } from '@mui/material/styles';

import MuiAccordion from '@mui/material/Accordion';
import MuiAccordionSummary from '@mui/material/AccordionSummary';
import MuiAccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import { Icon } from '@iconify/react';

const Accordion = styled((props) => (
  <MuiAccordion disableGutters elevation={0} square {...props} />
))(({ theme }) => ({
  border: `1px solid ${theme.palette.divider}`,
  '&:not(:last-child)': {
    borderBottom: 0
  },
  '&::before': {
    display: 'none'
  }
}));

const AccordionSummary = styled((props) => (
  <MuiAccordionSummary
    expandIcon={<Icon icon="iconamoon:arrow-down-2-light" width="35" height="35" color="#fff" />}
    {...props}
  />
))(({ theme }) => ({
  backgroundColor:
    theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, .05)' : theme.palette.primary.main,
  color: '#fff',
  flexDirection: 'row-reverse',
  '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': {
    transform: 'rotate(-180deg)',
    color: '#fff'
  },
  '& .MuiAccordionSummary-content': {
    marginLeft: theme.spacing(1)
  }
}));

const AccordionDetails = styled(MuiAccordionDetails)(({ theme }) => ({
  padding: theme.spacing(4),
  marginTop: '2rem'
  // borderTop: '1px solid rgba(0, 0, 0, .125)'
}));

function AccordianComp({ children, id, header, expanded, handleChange, by }) {
  // const [expanded, setExpanded] = React.useState('panel1');

  // const handleChange = (panel) => (event, newExpanded) => {
  //   console.log(panel, newExpanded);
  //   setExpanded(newExpanded ? panel : false);
  // };

  return (
    <Accordion expanded={by === 'boolean' ? expanded : expanded === id} onChange={handleChange(id)}>
      <AccordionSummary aria-controls={`${id}d-content`} id={`${id}d-header`}>
        {header}
      </AccordionSummary>
      <AccordionDetails>{children}</AccordionDetails>
    </Accordion>
  );
}

export default AccordianComp;
