// ** MUI Imports
import { Drawer, FormControl, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { useState } from 'react';

// ** Icon Imports
import Icon from 'src/@core/components/icon';

const LoanAppHeader = (props) => {
  const [filterSideBar, setFilterSideBar] = useState(false);
  // ** Props
  const { handleFilter, toggle, value } = props;

  const closeFilterSideBAr = () => {
    setFilterSideBar(false);
  };

  const openFilterSideBar = () => {
    setFilterSideBar(true);
  };

  return (
    <Box
      sx={{
        py: 4,
        px: 6,
        rowGap: 2,
        columnGap: 4,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'end'
      }}>
      <Box sx={{ rowGap: 2, display: 'flex', flexWrap: 'wrap', alignItems: 'center' }}>
        <Tooltip placement="top" title="Filter">
          <Button
            variant="outlined"
            size="small"
            sx={{ padding: '8px 10px' }}
            onClick={openFilterSideBar}>
            <Icon icon="cil:filter" style={{ fontSize: '18px' }} />
          </Button>
        </Tooltip>
      </Box>
      <Drawer
        anchor="right"
        open={filterSideBar}
        onClose={closeFilterSideBAr}
        sx={{
          '& .MuiDrawer-paper': { width: { xs: '90%', sm: 450 }, padding: '1rem .71rem 2rem 1rem' }
        }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb="2rem">
          <Box sx={{ display: 'flex', flexDirection: 'row', gap: '5px' }}>
            <Box>
              <Icon icon="cil:filter" style={{ fontSize: '18px' }} />
            </Box>
            <Box>
              <Typography variant="h5">Filter</Typography>
            </Box>
          </Box>
          <Box>
            <IconButton size="small" onClick={closeFilterSideBAr}>
              <Icon icon="ic:round-close" />
            </IconButton>
          </Box>
        </Stack>
        <LoanAppFilter />
      </Drawer>
    </Box>
  );
};

export default LoanAppHeader;

const LoanAppFilter = () => {
  return (
    <form>
      <FormControl fullWidth sx={{ marginBottom: '1.5rem' }}>
        <Typography as="label" variant="label3" mb={1}>
          First name
        </Typography>
        <TextField name="firstName" size="small" />
      </FormControl>
      <FormControl fullWidth>
        <Typography as="label" variant="label3" mb={1}>
          Last name
        </Typography>
        <TextField name="lastName" size="small" />
      </FormControl>
    </form>
  );
};
