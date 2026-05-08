import Translations from '@/layouts/components/Translations';
import {
  Box,
  FormControl,
  Select,
  Typography,
  Menu,
  MenuItem,
  Stack,
  CircularProgress,
  Tooltip,
  TextField,
  Button,
  Autocomplete,
  FormHelperText
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import RefImage from '@/images/refNumber.png';
import {
  BDImportCustomer,
  blauDirektAccountList,
  PC24ImportCustomer,
  PC24IntigrationLists
} from '@/services/api/private/Intigrations';
import { toast, ToastContainer } from 'react-toastify';
import Image from 'next/image';
import CustomerAutoComplete from './CustomerAutoComplete';
import { useTranslation } from 'react-i18next';

function CustomerImported({ reload, close }) {
  const [selectType, setSelectedType] = useState('');
  const [isSubmitted, setIsSubmitted] = React.useState(false);
  const [selectedIntegration, setSelectedIntegration] = React.useState('');
  const [integrationLoading, setIntegrationLoading] = useState(true);

  const [integrationInputValue, setIntegrationInputValue] = React.useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [customerSearchShow, setCustomerSearchShow] = useState(false);
  const [integrations, setIntegrations] = useState([]);
  const [blauDirektIntegrations, setBlauDirektIntegrations] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [selectedBDCustomer, setSelectedBDCustomer] = useState(null);
  const { t } = useTranslation();

  const handleCustomerShow = () => {
    setIntegrationInputValue('');
    setCustomerSearchShow((prev) => !prev);
  };

  const slectTypeHandler = (e) => {
    let val = e.target.value;
    setSelectedType(val);
    setSelectedIntegration('');
  };

  const importPc24Customer = async () => {
    setIsSubmitted(true);
    setFormLoading(true);
    if (!Boolean(selectedIntegration) || !Boolean(integrationInputValue)) {
      setFormLoading(false);
      return;
    }
    let actionId = integrationInputValue.split('-')[1];
    let res = await PC24ImportCustomer(selectedIntegration, { actionId });
    if (res && res.success) {
      //   handlePc24Close();
      toast.success('Customer imported successfully');
      reload((prev) => !prev);
      close();
    } else {
      toast.error('Failed to import customer');
    }
    setIsSubmitted(false);
    setFormLoading(false);
  };

  const getPC24AccountList = () => {
    setIntegrationLoading(true);

    PC24IntigrationLists()
      .then((res) => {
        if (res && res.success) {
          setIntegrationLoading(false);
          setIntegrations(res.data?.integrations);
        }
      })
      .catch(() => {
        setIntegrationLoading(false);
      });
  };

  const getAccounts = async () => {
    try {
      setIntegrationLoading(true);
      let resa = await blauDirektAccountList();
      if (resa && resa.success) {
        setBlauDirektIntegrations(resa.data?.integrations || []);
      } else {
        toast.error('Failed to fetch accounts');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to fetch accounts');
    } finally {
      setIntegrationLoading(false);
    }
  };

  const importBDCustomer = async () => {
    // // debugger;
    setIsSubmitted(true);
    setFormLoading(true);

    if (!Boolean(integrationInputValue) && !selectedBDCustomer) {
      setFormLoading(false);
      return;
    }
    let customerId = integrationInputValue || selectedBDCustomer?.Id;
    let res = await BDImportCustomer(selectedIntegration, customerId);
    if (res && res.success) {
      toast.success('Customer imported successfully');
      reload((prev) => !prev);
      close();
    } else {
      toast.error('Failed to import customer');
    }
    setIsSubmitted(false);
    setFormLoading(false);
  };

  const handleSelect = async (event, value) => {
    setSelectedBDCustomer(value);
  };

  useEffect(() => {
    getPC24AccountList();
    getAccounts();
  }, []);

  return (
    <>
      <FormControl fullWidth>
        <Typography as="p" variant="label2" mb={2}>
          <Translations text="CUSTOMER_IMPORTED_FROM" />
        </Typography>

        <Select
          displayEmpty
          defaultValue=""
          value={selectType}
          onChange={slectTypeHandler}
          size="small"
          renderValue={(selected) => {
            if (!selected) {
              return (
                <Typography as="span" fontSize={'14'}>
                  {t('COMMON.SELECT')}
                </Typography>
              );
            }
            if (selected === 'pc24') return 'Procheck24';
            if (selected === 'bd') return 'Blaudirekt';

            return selected;
          }}>
          <MenuItem value={'pc24'}>Procheck24</MenuItem>
          <MenuItem value={'bd'}>Blaudirekt</MenuItem>
          {/* <MenuItem value={'csv'}>CSV file</MenuItem> */}
        </Select>
      </FormControl>

      {selectType === 'pc24' && (
        <>
          <Box mt={10}>
            <Box mt={5}>
              <FormControl
                size="small"
                fullWidth
                sx={{ marginBottom: '1.5rem' }}
                // error={isSubmitted && !Boolean(selectedIntegration)}
              >
                <Typography as="p" variant="label1" mb={2}>
                  <Translations text="INTEGRATION.SELECT_INTEGRATION" />
                </Typography>

                <Select
                  // variant="standared"
                  value={selectedIntegration}
                  onChange={(e) => setSelectedIntegration(e.target.value)}
                  sx={{
                    '& .MuiSelect-select:focus': {
                      background: 'unset'
                    }
                  }}>
                  {integrationLoading && (
                    <MenuItem>
                      <Stack direction={'row'} alignItems={'center'} justifyContent={'center'}>
                        <CircularProgress />
                      </Stack>
                    </MenuItem>
                  )}
                  {!integrationLoading &&
                    integrations.map((option, index) => (
                      <MenuItem value={option?._id} key={option?._id}>
                        {option?.name}
                        <span style={{ fontSize: '12px', marginLeft: '8px' }}>
                          ({option?.value})
                        </span>
                      </MenuItem>
                    ))}
                </Select>
                {isSubmitted && !Boolean(selectedIntegration) && (
                  <FormHelperText error>
                    <Translations text="ERRORS.FEILD_REQUIRED" />
                  </FormHelperText>
                )}
              </FormControl>
              <FormControl fullWidth mt={4} error={!Boolean(integrationInputValue)}>
                <Stack direction={'row'} alignItems={'center'} gap={2} mb={2}>
                  <Typography as="p" variant="label1">
                    Action Ref Id
                  </Typography>
                  <Box>
                    <Tooltip
                      placement="top"
                      title={
                        <Image
                          src={RefImage}
                          width={250}
                          height={200}
                          style={{ width: '100%' }}
                          alt="exaple arf number "
                          priority
                        />
                      }>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={16}
                        height={16}
                        viewBox="0 0 24 24">
                        <g
                          fill="none"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}>
                          <circle cx={12} cy={12} r={10}></circle>
                          <path d="M12 16v-4m0-4h.01"></path>
                        </g>
                      </svg>
                    </Tooltip>
                  </Box>
                </Stack>
                <TextField
                  size="small"
                  placeholder="RK-6573826"
                  value={integrationInputValue}
                  onChange={(e) => setIntegrationInputValue(e.target.value)}
                  error={isSubmitted && !Boolean(integrationInputValue)}
                  helperText={
                    isSubmitted &&
                    !Boolean(integrationInputValue) && <Translations text="ERRORS.FEILD_REQUIRED" />
                  }
                />
              </FormControl>
              <Box mt={'3.5rem'}>
                <Stack direction={'row'} justifyContent={'flex-end'} gap={4}>
                  <Button variant="contained" onClick={importPc24Customer}>
                    Importieren
                    {formLoading && (
                      <CircularProgress size={18} sx={{ color: '#fff', marginLeft: '10px' }} />
                    )}
                  </Button>
                </Stack>
              </Box>
            </Box>
          </Box>
        </>
      )}

      {selectType === 'bd' && (
        <Box mt={10}>
          <FormControl
            size="small"
            fullWidth
            sx={{ marginBottom: '1.5rem' }}
            // error={isSubmitted && !Boolean(selectedIntegration)}
          >
            <Typography as="p" variant="label1" mb={2}>
              <Translations text="INTEGRATION.SELECT_INTEGRATION" />
            </Typography>

            <Select
              // variant="standared"
              value={selectedIntegration}
              onChange={(e) => setSelectedIntegration(e.target.value)}
              sx={{
                '& .MuiSelect-select:focus': {
                  background: 'unset'
                }
              }}>
              {integrationLoading && (
                <MenuItem>
                  <Stack direction={'row'} alignItems={'center'} justifyContent={'center'}>
                    <CircularProgress />
                  </Stack>
                </MenuItem>
              )}
              {!integrationLoading &&
                blauDirektIntegrations.map((option, index) => (
                  <MenuItem value={option?._id} key={option?._id}>
                    {option?.name}
                  </MenuItem>
                ))}
            </Select>
            {isSubmitted && !Boolean(selectedIntegration) && (
              <FormHelperText error>
                <Translations text="ERRORS.FEILD_REQUIRED" />
              </FormHelperText>
            )}
          </FormControl>
          {selectedIntegration && (
            <>
              <FormControl fullWidth mt={4} error={!Boolean(integrationInputValue)}>
                <Stack direction={'row'} alignItems={'center'} gap={2} mb={2}>
                  <Typography as="p" variant="label1" className="required">
                    {customerSearchShow ? 'Kunden name' : 'Kunden-Id'}
                  </Typography>
                  <Box ml="auto">
                    {!customerSearchShow ? (
                      <Button size="small" variant="outlined" onClick={handleCustomerShow}>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width={16}
                          height={16}
                          viewBox="0 0 24 24"
                          style={{ marginRight: '10px' }}>
                          <path
                            fill="currentColor"
                            fillRule="evenodd"
                            d="M18.319 14.433A8.001 8.001 0 0 0 6.343 3.868a8 8 0 0 0 10.564 11.976l.043.045l4.242 4.243a1 1 0 1 0 1.415-1.415l-4.243-4.242zm-2.076-9.15a6 6 0 1 1-8.485 8.485a6 6 0 0 1 8.485-8.485"
                            clipRule="evenodd"></path>
                        </svg>
                        <Translations text="COMMON.SEARCH" /> <Translations text="MENU.CUSTOMERS" />
                      </Button>
                    ) : (
                      <Button size="small" variant="outlined" onClick={handleCustomerShow}>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width={16}
                          height={16}
                          viewBox="0 0 48 48"
                          style={{ marginRight: '10px' }}>
                          <circle cx={9.634} cy={22.279} r={0.75} fill="currentColor"></circle>
                          <path
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M9.634 27.384v11.044m5.101 0v-16.67h3.75a7.293 7.293 0 0 1 7.293 7.293v2.084a7.293 7.293 0 0 1-7.293 7.293z"
                            strokeWidth={1}></path>
                          <rect
                            width={37}
                            height={37}
                            x={5.5}
                            y={5.5}
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            rx={4}
                            ry={4}
                            strokeWidth={1}></rect>
                        </svg>
                        <Translations text={'ENTER_CUSTOMER_ID'} />
                      </Button>
                    )}
                  </Box>
                </Stack>
                {!customerSearchShow && (
                  <TextField
                    size="small"
                    placeholder="5001859386"
                    value={integrationInputValue}
                    onChange={(e) => setIntegrationInputValue(e.target.value)}
                    error={isSubmitted && !Boolean(integrationInputValue)}
                    helperText={
                      isSubmitted &&
                      !Boolean(integrationInputValue) && (
                        <Translations text="ERRORS.FEILD_REQUIRED" />
                      )
                    }
                  />
                )}
              </FormControl>

              {customerSearchShow && (
                <CustomerAutoComplete
                  inputValue={inputValue}
                  setInputValue={setInputValue}
                  handleSelect={handleSelect}
                  isSubmitted={isSubmitted}
                  integrationId={selectedIntegration}
                  customerSearchShow={customerSearchShow}
                  selectedBDCustomer={selectedBDCustomer}
                />
              )}
            </>
          )}

          <Box mt={'3.5rem'}>
            <Stack direction={'row'} justifyContent={'flex-end'} gap={4}>
              <Button
                variant="contained"
                onClick={importBDCustomer}
                disabled={!selectedIntegration}>
                Importieren
                {formLoading && (
                  <CircularProgress size={18} sx={{ color: '#fff', marginLeft: '10px' }} />
                )}
              </Button>
            </Stack>
          </Box>
        </Box>
      )}

      <ToastContainer position="bottom-left" />
    </>
  );
}

export default CustomerImported;
