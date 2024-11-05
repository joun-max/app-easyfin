// ** MUI Imports
import Translations from '@/layouts/components/Translations';
import { finPurposeTypeMap } from '@/utils/hepler';
import EuropaseImport from '@/views/components/Intigrations/europace/import';
import {
  Drawer,
  FormControl,
  IconButton,
  InputAdornment,
  Select,
  Stack,
  Tooltip,
  Typography,
  MenuItem,
  Modal
} from '@mui/material';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { useFormik } from 'formik';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { EurospaceIntigrationLists } from '@/services/api/private/Intigrations';

// ** Icon Imports
import Icon from 'src/@core/components/icon';
const style1 = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '60%',
  bgcolor: 'background.paper',
  boxShadow: 24,
  borderRadius: 1,
  p: 5
};

const LoanListHeader = (props) => {
  const [filterSideBar, setFilterSideBar] = useState(false);
  const [intigrationAccounts, setIntigrationAccounts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [importOpen, setImportOpen] = useState(false);
  const router = useRouter();
  const { q } = router.query;
  // ** Props
  const { handleFilter, toggle, value, setFilters, filters } = props;

  const getEuropaceAccountList = () => {
    props.setLoading(true);
    setTimeout(() => {
      EurospaceIntigrationLists()
        .then((res) => {
          if (res && res.success) {
            props.setLoading(false);
            setIntigrationAccounts(res.data?.integrations);
          }
        })
        .catch(() => {
          console.log('CATCH ERRORS');
          props.setLoading(false);
        });
    }, 500);
  };

  useEffect(() => {
    getEuropaceAccountList();
  }, []);

  const closeFilterSideBAr = () => {
    setFilterSideBar(false);
  };

  const openFilterSideBar = () => {
    setFilterSideBar(true);
  };

  const handleSearchFilter = (e) => {
    let val = e.target.value;
    setSearchQuery(val);
  };

  const searchGlobal = () => {
    if (searchQuery.length >= 3) {
      router.query.q = searchQuery;
      router.push(router);
    }
  };

  const removeFilter = (k) => {
    if (k && filters.hasOwnProperty(k)) {
      let fill = filters;
      let thisIsObject = Object.keys(fill)
        .filter((key) => key !== k)
        .reduce((obj, key) => {
          obj[key] = fill[key];
          return obj;
        }, {});
      setFilters(thisIsObject);
      window.localStorage.setItem('LoanListFilters', JSON.stringify(thisIsObject));
    }
  };

  const handleImportOpen = () => {
    setImportOpen(true);
  };
  const handleImportClose = () => {
    setImportOpen(false);
  };

  return (
    <>
      <Stack direction="row" alignItems="center" gap={4} mb={5}>
        <Box>
          <TextField
            size="small"
            placeholder="Search"
            value={searchQuery || q}
            onChange={handleSearchFilter}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={searchGlobal}>
                    <Icon icon="ion:search-outline" />
                  </IconButton>
                </InputAdornment>
              )
            }}
          />
        </Box>
        <Box ml="auto">
          {Object.keys(filters).length > 0 && (
            <Stack direction="row" alignItems="center" gap={3}>
              {Object.keys(filters).map((filter, index) => {
                return (
                  <Box
                    key={filter}
                    sx={{ background: '#d1d1d1', borderRadius: '3px', padding: '0px 5px' }}>
                    {console.log(filter)}
                    <Typography as="span" fontSize="12px" mr={2}>
                      {filter === 'purpose' ? finPurposeTypeMap(filters[filter]) : filters[filter]}
                    </Typography>
                    <Typography
                      as="span"
                      sx={{ cursor: 'pointer' }}
                      onClick={() => removeFilter(filter)}>
                      <Icon icon="bytesize:close" width={12} />
                    </Typography>
                  </Box>
                );
              })}
            </Stack>
          )}
        </Box>
        <Box>
          <Button variant="outlined" onClick={openFilterSideBar}>
            <Icon icon="clarity:filter-line" style={{ marginRight: '8px' }} />
            Filters {Object.keys(filters).length > 0 ? `(${Object.keys(filters).length})` : ''}
          </Button>
        </Box>
        <Box>
          <Button variant="outlined" onClick={handleImportOpen}>
            <Icon icon="solar:import-linear" style={{ marginRight: '8px' }} />
            Import
          </Button>
        </Box>
      </Stack>
      <Modal
        open={importOpen}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description">
        <Box sx={style1}>
          <EuropaseImport
            close={handleImportClose}
            integrations={intigrationAccounts}
            reload={true}
            setReload={props.setReload}
          />
        </Box>
      </Modal>
      <Drawer
        anchor="right"
        open={filterSideBar}
        onClose={closeFilterSideBAr}
        sx={{
          '& .MuiDrawer-paper': {
            width: { xs: '90%', sm: 450 },
            padding: '1rem .71rem 2rem 1rem'
          }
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
        <LoanAppFilter setFilters={setFilters} close={closeFilterSideBAr} filters={filters} />
      </Drawer>
    </>
  );
};

export default LoanListHeader;

const LoanAppFilter = ({ close, setFilters, filters }) => {
  const filter = {
    email: '',
    purpose: ''
  };

  const formik = useFormik({
    initialValues: filter,
    onSubmit: (values) => {
      setFilters(values);
      window.localStorage.setItem('LoanListFilters', JSON.stringify(values));
      close();
    }
  });

  useEffect(() => {
    if (Object.values(filters)) {
      formik.setFieldValue('email', filters.email);
      formik.setFieldValue('purpose', filters.purpose);
    }
  }, []);

  const clearFilter = (key = undefined) => {
    if (!key) {
      window.localStorage.removeItem('LoanListFilters');
      setFilters({});
      formik.resetForm();
    }
  };

  return (
    <>
      <form onSubmit={formik.handleSubmit}>
        {console.log('filters', filters)}
        <FormControl fullWidth sx={{ marginBottom: '1.5rem' }}>
          <Typography as="label" variant="label3" mb={1}>
            E-mail
          </Typography>
          <TextField
            name="email"
            size="small"
            value={formik.values.email}
            onChange={formik.handleChange}
          />
        </FormControl>
        <FormControl fullWidth size="small">
          <Typography as="label" variant="label3" mb={1}>
            Zweck
          </Typography>

          <Select name="purpose" value={formik.values.purpose} onChange={formik.handleChange}>
            <MenuItem value="KAUF_NEUBAU_VOM_BAUTRAEGER">
              <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.BUY_A_NEW_BUILDING_FROM_DEVELOPER" />
            </MenuItem>
            <MenuItem value="KAUF">
              <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.BUY_AN_EXISTING_PROPERTY" />
            </MenuItem>
            <MenuItem value="NEUBAU">
              <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.OWN_CONSTRUCTION_PROJECT" />
            </MenuItem>
            <MenuItem value="MODERNISIERUNG_UMBAU_ANBAU">
              <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.MODERNIZATION" />
            </MenuItem>
            <MenuItem value="ANSCHLUSSFINANZIERUNG">
              <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.REFINANCE" />
            </MenuItem>
            <MenuItem value="KAPITALBESCHAFFUNG">
              <Translations text="APPLICANT_FORM.FINANCING_TYPE_DATA.CAPITAL_RAISING" />
            </MenuItem>
          </Select>
        </FormControl>
        <Stack direction="row" justifyContent="space-between" textAlign="right" mt={8}>
          <Button variant="contained" type="submit">
            <Translations text="COMMON.SUBMIT" />
          </Button>
          <Button variant="outlined" onClick={() => clearFilter()}>
            Alle löschen
          </Button>
        </Stack>
      </form>
    </>
  );
};
