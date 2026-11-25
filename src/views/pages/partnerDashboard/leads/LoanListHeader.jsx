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
  Modal,
  useTheme,
  useMediaQuery,
  Autocomplete,
  FormHelperText,
  FormGroup,
  FormControlLabel,
  Checkbox
} from '@mui/material';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { useFormik } from 'formik';
import { useRouter } from 'next/router';
import { useEffect, useState, useMemo } from 'react';
import { EurospaceIntigrationLists } from '@/services/api/private/Intigrations';
import Popper from '@mui/material/Popper';
import Fade from '@mui/material/Fade';
// ** Icon Imports
import Icon from 'src/@core/components/icon';
import LocalServices from '@/services/LocalServices';
import { LoanAppStagesEnum } from '@/utils/LoanAppEnums';
import ModalHeader from '@/views/components/molecules/ModalHeader';
import BulkImport from '@/views/components/Intigrations/europace/BulkImport';
import ImportSelection from '@/views/components/Intigrations/ImportSelection';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import CloseBtn from '@/views/components/atom/CloseBtn';
import ImportCase from '../../easybaufi/ImportCase';
const style1 = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: { xs: '95%', sm: '80%', md: '60%' },
  bgcolor: 'background.paper',
  boxShadow: 24,
  borderRadius: 1,
  p: 5
  // minHeight: '522px'
};

const LoanListHeader = (props) => {
  const [filterSideBar, setFilterSideBar] = useState(false);
  const [intigrationAccounts, setIntigrationAccounts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [clearSearch, setClearSearch] = useState(false);
  const [importOpen, setImportOpen] = useState(false);

  const router = useRouter();
  const defaultAdvisor = LocalServices.getServices('user').roleId;
  const { q } = router.query;
  const theme = useTheme();
  const mediaBTWSmMd = useMediaQuery((theme) => theme.breakpoints.between('sm', 'md'));
  const mediaDownXS = useMediaQuery((theme) => theme.breakpoints.down('sm'));
  const mediaDownMD = useMediaQuery((theme) => theme.breakpoints.down('lg'));
  const mediaUpLG = useMediaQuery((theme) => theme.breakpoints.up('lg'));
  // ** Props
  const { handleFilter, toggle, value, setFilters, filters } = props;

  const [openExtraFilter, setOpenExtraFilter] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);

  // useEffect(() => {
  //   if (defaultAdvisor) props.setFilters((prev) => ({ ...prev, advisor: [defaultAdvisor] }));
  // }, []);

  const handleFilterPoperClick = (event) => {
    setAnchorEl(event.currentTarget);
    setOpenExtraFilter((previousOpen) => !previousOpen);
  };

  const canBeOpen = openExtraFilter && Boolean(anchorEl);
  const id = canBeOpen ? 'transition-popper' : undefined;

  // const getEuropaceAccountList = () => {
  //   props.setLoading(true);
  //   setTimeout(() => {
  //     EurospaceIntigrationLists()
  //       .then((res) => {
  //         if (res && res.success) {
  //           props.setLoading(false);
  //           setIntigrationAccounts(res.data?.integrations);
  //         }
  //       })
  //       .catch(() => {
  //         console.log('CATCH ERRORS');
  //         props.setLoading(false);
  //       });
  //   }, 500);
  // };

  // useEffect(() => {
  //   getEuropaceAccountList();
  // }, []);
  useEffect(() => {
    if (q) setSearchQuery(q);
    if (q) setClearSearch(true);
  }, [router.query]);

  const closeFilterSideBAr = () => {
    setFilterSideBar(false);
  };

  const openFilterSideBar = () => {
    setFilterSideBar(true);
  };

  const handleSearchFilter = (e) => {
    let val = e.target.value;
    if (val) {
      setSearchQuery(val);
      setClearSearch(false);
      if (val.length >= 3) {
        searchGlobal(val);
      }
    } else {
      setSearchQuery(val);
      setClearSearch(false);
      removeSearchParam();
    }
  };

  const searchGlobal = (val) => {
    if (searchQuery.length >= 3 || val.length >= 3) {
      const updatedQuery = { ...router.query, q: val || searchQuery }; // Keep existing queries and add/update `q`

      router.push({
        pathname: router.pathname, // Keep the current page
        query: updatedQuery // Pass the updated query
      });
      props.setCachedPages({});
      props.setPage(0);
      setClearSearch(true);
    } else {
      removeSearchParam();
    }
  };

  const clearQueryFilter = () => {
    setSearchQuery('');
    setClearSearch(false);

    removeSearchParam();
  };

  const removeSearchParam = () => {
    // Parse the current URL query parameters
    const queryParams = new URLSearchParams(window.location.search);

    // Remove the 'q' parameter
    queryParams.delete('q');

    // Convert the remaining parameters back to an object
    const remainingQuery = Object.fromEntries(queryParams.entries());

    // Update the router
    router.push({
      pathname: router.pathname,
      query: Object.keys(remainingQuery).length ? remainingQuery : undefined // Pass remaining params
    });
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
      setFilters((prev) => ({ ...thisIsObject }));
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
      <Stack
        direction="row"
        // alignItems="center"
        gap={4}
        // mb={5}
        sx={{ width: '100%', flexDirection: { xs: 'column', sm: 'row', md: 'row' } }}>
        <Box sx={{ flex: '1 1 auto', minWidth: 220, mr: 1 }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Suche: Fall-ID, Name, Adresse …"
            value={searchQuery}
            onChange={handleSearchFilter}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.target.value) {
                e.preventDefault(); // Prevent default form submission behavior
                searchGlobal(); // Call the search function
              }
            }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  {clearSearch ? (
                    <IconButton size="small" onClick={clearQueryFilter}>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="1.2em"
                        height="1.2em"
                        viewBox="0 0 24 24">
                        <g fill="none" fillRule="evenodd">
                          <path d="m12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z"></path>
                          <path
                            fill="black"
                            d="m12 14.122l5.303 5.303a1.5 1.5 0 0 0 2.122-2.122L14.12 12l5.304-5.303a1.5 1.5 0 1 0-2.122-2.121L12 9.879L6.697 4.576a1.5 1.5 0 1 0-2.122 2.12L9.88 12l-5.304 5.304a1.5 1.5 0 1 0 2.122 2.12z"></path>
                        </g>
                      </svg>
                    </IconButton>
                  ) : (
                    <IconButton size="small" onClick={searchGlobal}>
                      <Icon icon="ion:search-outline" />
                    </IconButton>
                  )}
                </InputAdornment>
              )
            }}
          />
        </Box>
        <Box ml="auto">
          <Stack direction="row" alignItems="center" gap={3}>
            <Button variant="outlined" onClick={() => props.setReload((prev) => !prev)}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={18}
                height={18}
                viewBox="0 0 24 24"
                style={{ marginRight: '8px' }}>
                <path d="M0 0h24v24H0z" fill="none" />
                <g
                  fill="none"
                  stroke="currentColor"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2">
                  <path d="M19.933 13.041a8 8 0 1 1-9.925-8.788c3.899-1 7.935 1.007 9.425 4.747" />
                  <path d="M20 4v5h-5" />
                </g>
              </svg>
              <Translations text="COMMON.REFRESH" />
            </Button>
            {Object.keys(filters).length > 0 && (
              <Box>
                <Stack direction="row" alignItems="center" gap={3}>
                  <ShowFilters
                    show={
                      mediaUpLG
                        ? 3
                        : mediaDownMD && !mediaBTWSmMd && !mediaDownXS
                          ? 2
                          : mediaBTWSmMd
                            ? 0
                            : 0
                    }
                    filters={filters}
                    finPurposeTypeMap={finPurposeTypeMap}
                    removeFilter={removeFilter}
                    customers={props.customers}
                    partners={props.partners}
                  />
                  {Object.keys(filters).length > 3 && (
                    <>
                      <Box
                        onClick={handleFilterPoperClick}
                        sx={{
                          background: '#d1d1d1',
                          borderRadius: '3px',
                          padding: '0px 5px',
                          width: '35px',
                          height: '25px',
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          cursor: 'pointer'
                        }}>
                        <Typography as="span" fontSize="12px">
                          +
                          {mediaUpLG
                            ? Object.keys(filters).length - 3
                            : mediaDownMD && !mediaBTWSmMd && !mediaDownXS
                              ? Object.keys(filters).length - 2
                              : mediaBTWSmMd
                                ? Object.keys(filters).length - 0
                                : Object.keys(filters).length - 0}
                        </Typography>
                      </Box>
                      <Popper
                        id={id}
                        open={openExtraFilter}
                        anchorEl={anchorEl}
                        transition
                        placement="bottom-end"
                        sx={{ zIndex: 999 }}>
                        {({ TransitionProps }) => (
                          <Fade {...TransitionProps} timeout={350}>
                            <Stack direction="column" alignItems="center" gap={3}>
                              <Box sx={{ mb: 2, p: 1, bgcolor: 'background.paper' }}>
                                <ShowFilters
                                  popup={true}
                                  show={
                                    mediaUpLG
                                      ? Object.keys(filters).length - 3
                                      : mediaDownMD && !mediaBTWSmMd && !mediaDownXS
                                        ? Object.keys(filters).length - 2
                                        : mediaBTWSmMd
                                          ? Object.keys(filters).length - 0
                                          : Object.keys(filters).length - 0
                                  }
                                  filters={filters}
                                  finPurposeTypeMap={finPurposeTypeMap}
                                  removeFilter={removeFilter}
                                  mb={2}
                                  customers={props.customers}
                                  partners={props.partners}
                                />
                              </Box>
                            </Stack>
                          </Fade>
                        )}
                      </Popper>
                    </>
                  )}
                </Stack>
              </Box>
            )}
            <Box>
              <Button variant="outlined" onClick={openFilterSideBar}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={18}
                  height={18}
                  viewBox="0 0 36 36"
                  style={{ marginRight: '8px' }}>
                  <path d="M0 0h36v36H0z" fill="none" />
                  <path
                    fill="currentColor"
                    d="M33 4H3a1 1 0 0 0-1 1v1.67a1.8 1.8 0 0 0 .53 1.27L14 19.58v10.2l2 .76V19a1 1 0 0 0-.29-.71L4 6.59V6h28v.61L20.33 18.29A1 1 0 0 0 20 19v13.21l2 .79V19.5L33.47 8A1.8 1.8 0 0 0 34 6.7V5a1 1 0 0 0-1-1"
                    class="clr-i-outline clr-i-outline-path-1"
                  />
                  <path fill="none" d="M0 0h36v36H0z" />
                </svg>
                Filters{' '}
                {Object.values(filters).length > 0 ? `(${Object.values(filters).length})` : ''}
              </Button>
            </Box>
            <Box>
              <Button variant="outlined" onClick={handleImportOpen}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={18}
                  height={18}
                  viewBox="0 0 24 24"
                  style={{ marginRight: '8px' }}>
                  <path d="M0 0h24v24H0z" fill="none" />
                  <g
                    fill="none"
                    stroke="currentColor"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2">
                    <path d="M12 3v12m-4-4l4 4l4-4" />
                    <path d="M8 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-4" />
                  </g>
                </svg>
                Import
              </Button>
            </Box>
          </Stack>
        </Box>
      </Stack>
      {/* <Modal
        open={importOpen}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description">
        <Box sx={style1}>
          <ImportSelection close={handleImportClose} reload={true} setReload={props.setReload} />
           <EuropaseImport
            close={handleImportClose}
            integrations={intigrationAccounts}
            reload={true}
            setReload={props.setReload}
          /> 
        </Box>
      </Modal> */}

      <MuiDrawer open={importOpen} onClose={() => setImportOpen(false)}>
        <Stack direction={'row'} justifyContent="space-between" mb={8}>
          <Box>
            <Typography as="h4" variant="h6">
              <Translations text="EASYBAUFI.CASE_IMPORT" />
            </Typography>
          </Box>
          <Box>
            <CloseBtn close={handleImportClose} />
          </Box>
        </Stack>
        <ImportCase
          close={handleImportClose}
          integrations={intigrationAccounts}
          reload={true}
          setReload={props.setReload}
        />
      </MuiDrawer>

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
        <LoanAppFilter
          setFilters={setFilters}
          close={closeFilterSideBAr}
          filters={filters}
          customers={props.customers}
          partners={props.partners}
          setFilterSideBar={setFilterSideBar}
        />
      </Drawer>
    </>
  );
};

export default LoanListHeader;

const LoanAppFilter = ({ close, setFilters, filters, customers, partners, setFilterSideBar }) => {
  const defaultAdvisor = LocalServices.getServices('user').roleId;
  const filter = {
    email: '',
    purpose: '',
    plz: '',
    phone: '',
    customerEmail: '',
    customer: '', // RoleID
    advisor: [], // Now an array
    stage: '',
    visibility: ''
  };
  const [customerInputValue, setCustomerInputValue] = useState('');
  const [open, setOpen] = useState(false);
  const formik = useFormik({
    initialValues: { ...filter, advisor: [] },
    onSubmit: (values) => {
      const filteredValues = Object.fromEntries(
        Object.entries(values).filter(([_, value]) => value !== '' && value.length !== 0) // Exclude empty values
      );
      setFilters(filteredValues);
      window.localStorage.setItem('LoanListFilters', JSON.stringify(filteredValues));
      close();
    }
  });

  const filteredCustomers = useMemo(() => {
    const search = customerInputValue.toLowerCase();

    return customers.filter((option) => option.name?.toLowerCase().includes(search));
  }, [customers, customerInputValue]);

  useEffect(() => {
    if (open) {
      setOpen(false);
      setTimeout(() => setOpen(true), 0);
    }
  }, [filteredCustomers]);

  useEffect(() => {
    // if (defaultAdvisor) setFilters((prev) => ({ ...prev, advisor: formik.advisor }));

    if (Object.values(filters)) {
      formik.setFieldValue('email', filters.email || '');
      formik.setFieldValue('purpose', filters.purpose || '');
      formik.setFieldValue('plz', filters.plz || '');
      formik.setFieldValue('phone', filters.phone || '');
      formik.setFieldValue('customerEmail', filters.customerEmail || '');
      formik.setFieldValue('customer', filters.customer || '');
      formik.setFieldValue('stage', filters.stage || '');
      formik.setFieldValue(
        'advisor',
        Array.isArray(filters.advisor) && filters.advisor.length
          ? [...new Set([...filters.advisor])] // Ensure default is always present
          : []
      );
      formik.setFieldValue('visibility', filters.visibility || '');
    }
  }, [customers]);

  const clearFilter = (key = undefined) => {
    if (!key) {
      window.localStorage.removeItem('LoanListFilters');
      setFilters({});
      formik.resetForm();
      setFilterSideBar(false);
    }
  };

  const getAdvisorName = () => {
    return formik.values.advisor
      .map((id) => {
        if (id === LocalServices.getServices('user').roleId) {
          return LocalServices.getServices('user').name;
        }
        const match = partners.find((partner) => partner.id === id);
        return match ? match.name : null;
      })
      .filter(Boolean);
  };

  const userOption = {
    id: LocalServices.getServices('user').roleId,
    name: `${LocalServices.getServices('user').name} ${LocalServices.getServices('user')?.roleData?.role === 'OWNER' && '(Owner)'}`
  };

  const allOptions = useMemo(
    () => [{ id: 'All', name: 'All' }, userOption, ...(partners || [])],
    [partners]
  );

  return (
    <>
      <form onSubmit={formik.handleSubmit}>
        <FormControl fullWidth size="small" sx={{ marginBottom: '1.5rem' }}>
          <FormGroup>
            <FormControlLabel
              control={
                <Checkbox
                  checked={formik.values.visibility}
                  onChange={(e) => formik.setFieldValue('visibility', e.target.checked)}
                />
              }
              label="ausblenden"
            />
          </FormGroup>
        </FormControl>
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
        <FormControl fullWidth size="small" sx={{ marginBottom: '1.5rem' }}>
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
        <FormControl fullWidth sx={{ marginBottom: '1.5rem' }}>
          <Typography as="label" variant="label3" mb={1}>
            PLZ
          </Typography>
          <TextField
            size="small"
            name="plz"
            value={formik.values?.plz}
            onChange={formik.handleChange}
          />
        </FormControl>
        <FormControl fullWidth sx={{ marginBottom: '1.5rem' }}>
          <Typography as="label" variant="label3" mb={1}>
            Telefon
          </Typography>
          <TextField
            size="small"
            name="phone"
            type="number"
            value={formik.values?.phone}
            onChange={formik.handleChange}
          />
        </FormControl>
        <FormControl fullWidth sx={{ marginBottom: '1.5rem' }}>
          <Typography as="label" variant="label3" mb={1}>
            <Translations text="APPLICANT_FORM.ADVISOR" />
          </Typography>
          <FormControl
            size="small"
            fullWidth
            position="relative"
            error={formik.touched.advisor && Boolean(formik.errors.advisor)}>
            <Autocomplete
              size="small"
              multiple
              options={allOptions}
              getOptionLabel={(option) => option.name}
              value={formik.values.advisor
                .map((id) => allOptions.find((opt) => opt.id === id))
                .filter(Boolean)}
              onChange={(_, newValue) => {
                const hasAll = newValue.some((item) => item.id === 'All');

                if (hasAll) {
                  // Only keep "All", discard all others
                  formik.setFieldValue('advisor', ['All']);
                } else {
                  // Remove "All" if it was somehow included
                  const cleaned = newValue.filter((item) => item.id !== 'All');
                  formik.setFieldValue(
                    'advisor',
                    cleaned.map((item) => item.id)
                  );
                }
              }}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              clearOnEscape
              renderInput={(params) => <TextField {...params} />}
            />

            <FormHelperText className="form_error_absolute">
              {formik.touched.advisor && formik.errors.advisor}
            </FormHelperText>
          </FormControl>
        </FormControl>

        <FormControl fullWidth sx={{ marginBottom: '1.5rem' }}>
          <Typography as="label" variant="label3" mb={1}>
            Stage
          </Typography>
          <FormControl
            size="small"
            fullWidth
            position="relative"
            error={formik.touched.stage && Boolean(formik.errors.stage)}>
            <Select name="stage" value={formik.values.stage} onChange={formik.handleChange}>
              {LoanAppStagesEnum &&
                Object.keys(LoanAppStagesEnum).map((st) => {
                  return (
                    <MenuItem value={st} key={st}>
                      {LoanAppStagesEnum[st]}
                    </MenuItem>
                  );
                })}
            </Select>
            <FormHelperText className="form_error_absolute">
              {formik.touched.stage && formik.errors.stage}
            </FormHelperText>
          </FormControl>
        </FormControl>
        <Box>
          {customers && customers.length > 0 && (
            <>
              <Typography as="label" variant="label3" mb={1}>
                <Translations text="APPLICANT_FORM.CUSTOMERS" />
              </Typography>

              <FormControl
                size="small"
                fullWidth
                error={formik.touched.customer && Boolean(formik.errors.customer)}>
                <Autocomplete
                  open={open}
                  onOpen={() => setOpen(true)}
                  onClose={() => setOpen(false)}
                  name="customer"
                  value={customers.find((c) => c.id === formik.values.customer) || null}
                  inputValue={customerInputValue}
                  onInputChange={(event, newInputValue, reason) => {
                    if (reason === 'input') {
                      setCustomerInputValue(newInputValue);
                    }
                  }}
                  onChange={(event, newValue) => {
                    formik.setFieldValue('customer', newValue?.id || '');
                    // setCustomerInputValue(newValue?.name || '');
                  }}
                  isOptionEqualToValue={(option, value) => option.id === value.id}
                  size="small"
                  disablePortal
                  id="customers"
                  options={filteredCustomers}
                  filterOptions={(x) => x}
                  getOptionLabel={(option) => option.name || ''}
                  renderOption={(props, option) => (
                    <Box component="li" {...props}>
                      <Typography>{option.name}</Typography>
                      {option?.email && (
                        <Typography fontSize="13px" color="text.secondary" ml={1}>
                          ({option.email})
                        </Typography>
                      )}
                    </Box>
                  )}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      name="customer"
                      error={formik.touched.customer && Boolean(formik.errors.customer)}
                    />
                  )}
                />
                <FormHelperText className="form_error_absolute">
                  {formik.touched.customer && formik.errors.customer}
                </FormHelperText>
              </FormControl>
            </>
          )}
        </Box>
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

const ShowFilters = ({
  filters,
  finPurposeTypeMap,
  removeFilter,
  show,
  mb = 0,
  popup = false,
  customers = [],
  partners
}) => {
  const [iteration, setIteration] = useState(show);

  useEffect(() => {
    setIteration(show);
  }, [show]);

  const getAdvisorName = (roleIds) => {
    if (!Array.isArray(roleIds)) {
      roleIds = [roleIds]; // Ensure it's always an array
    }

    let advisorNames = roleIds
      .map((roleId) => {
        let match = partners.find((partner) => partner?.id === roleId);
        if (match) {
          return match?.name;
        }
        if (roleId === LocalServices.getServices('user').roleId) {
          return LocalServices.getServices('user').name;
        }
        if (roleId === 'All') return 'All Bearbeiter';
        return '';
      })
      .filter(Boolean) // Remove empty values
      .join(', ');

    return advisorNames || ''; // Return empty string if no match
  };

  const customerName = () => {
    let customer = customers && customers.find((customer) => filters['customer'] === customer.id);

    if (customer) {
      return customer.name;
    } else {
      return '';
    }
  };

  if (popup) {
    return (
      <>
        {Object.keys(filters)
          .reverse()
          .map((filter, index) => {
            if (index + 1 > show) return <></>;
            return (
              <Box
                key={filter}
                sx={{
                  background: '#d1d1d1',
                  borderRadius: '3px',
                  padding: '0px 5px',
                  marginBottom: mb,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  zIndex: '999 !important'
                }}>
                <Tooltip
                  position="top"
                  arrow
                  sx={{ zIndex: '999 !important' }}
                  title={
                    filter === 'purpose'
                      ? finPurposeTypeMap(filters[filter])
                      : filter === 'customer'
                        ? customerName()
                        : filter === 'advisor'
                          ? getAdvisorName(filters[filter])
                          : filter === 'visibility'
                            ? filters[filter] === true
                              ? 'Ausblenden'
                              : 'Ausblenden'
                            : filters[filter]
                  }>
                  <Typography
                    as="span"
                    fontSize="12px"
                    mr={2}
                    sx={{
                      maxWidth: '100px',
                      overflow: 'hidden',
                      whiteSpace: 'nowrap',
                      textOverflow: 'ellipsis',
                      zIndex: 999999
                    }}>
                    {filter === 'purpose'
                      ? finPurposeTypeMap(filters[filter])
                      : filter === 'customer'
                        ? customerName()
                        : filter === 'advisor'
                          ? getAdvisorName(filters[filter])
                          : filter === 'visibility'
                            ? filters[filter] === true
                              ? 'Ausblenden'
                              : 'Ausblenden'
                            : filters[filter]}
                  </Typography>
                </Tooltip>

                <Typography
                  as="span"
                  sx={{ cursor: 'pointer' }}
                  onClick={() => removeFilter(filter)}>
                  <Icon icon="bytesize:close" width={12} />
                </Typography>
              </Box>
            );
          })}
      </>
    );
  }

  const getStageName = (stage) => {
    return stage.split('_').join(' ').toLowerCase();
  };

  return (
    <>
      {Object.keys(filters).map((filter, index) => {
        if (index + 1 > show) return <></>;

        return (
          <>
            {filters[filter] && (
              <Box
                key={filter}
                sx={{
                  background: '#d1d1d1',
                  borderRadius: '3px',
                  padding: '0px 5px',
                  marginBottom: mb,
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center'
                }}>
                <Tooltip
                  position="top"
                  arrow
                  title={
                    filter === 'purpose'
                      ? finPurposeTypeMap(filters[filter])
                      : filter === 'customer'
                        ? customerName()
                        : filter === 'advisor'
                          ? getAdvisorName(filters[filter])
                          : filter === 'visibility'
                            ? filters[filter] === true
                              ? 'Ausblenden'
                              : 'Ausblenden'
                            : filter === 'stage'
                              ? getStageName(filters[filter])
                              : filters[filter]
                  }>
                  <Typography
                    as="span"
                    fontSize="12px"
                    mr={2}
                    sx={{
                      maxWidth: '100px',
                      overflow: 'hidden',
                      whiteSpace: 'nowrap',
                      textOverflow: 'ellipsis'
                    }}>
                    {filter === 'purpose'
                      ? finPurposeTypeMap(filters[filter])
                      : filter === 'customer'
                        ? customerName()
                        : filter === 'advisor'
                          ? getAdvisorName(filters[filter])
                          : filter === 'visibility'
                            ? filters[filter] === true
                              ? 'Ausblenden'
                              : 'Ausblenden'
                            : filter === 'stage'
                              ? getStageName(filters[filter])
                              : filters[filter]}
                  </Typography>
                </Tooltip>

                <Typography
                  as="span"
                  sx={{ cursor: 'pointer' }}
                  onClick={() => removeFilter(filter)}>
                  <Icon icon="bytesize:close" width={12} />
                </Typography>
              </Box>
            )}
          </>
        );
      })}
    </>
  );
};
