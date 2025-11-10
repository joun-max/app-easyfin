import React, { useEffect, useState } from 'react';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import { toast, ToastContainer } from 'react-toastify';
import {
  createCustomSlotDocument,
  deleteCustomSlotDocument,
  slotCategoriesApi
} from '@/services/api/private';
import {
  Button,
  FormControl,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography
} from '@mui/material';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import Translations from '@/layouts/components/Translations';
import AlertDialog from '@/views/components/AlertDialog';

const DocumentSettings = () => {
  const [value, setValue] = React.useState(0);
  const [slotCategories, setSlotCategories] = useState([]);
  const [activeSlot, setActiveSlot] = useState(null);
  const [sideBar, setSideBar] = useState(false);
  const [activePreset, setActivePreset] = useState(null);
  const [presetTextValue, setPresetTextValue] = useState('');
  const [Ep2Value, setEp2Value] = useState('');
  const [error, setError] = useState(null);
  const [removePreset, setRemovePreset] = useState(null);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  const fetchCategories = async (atv) => {
    try {
      let res = await slotCategoriesApi();
      if (res && res.success) {
        setSlotCategories(res?.data?.slotCategories || []);
        if (atv) {
          setActiveSlot(res?.data?.slotCategories?.[6]?.presets);
          // setValue(6);
        } else {
          setActiveSlot(res?.data?.slotCategories?.[0]?.presets);
        }
      } else {
        if (res && !res.success && res?.data?.error) {
          toast.error(res?.data?.error?.message);
        } else if (res?.response?.data?.error) {
          toast.error(res?.response?.data?.error?.message);
        } else {
          toast.error('Failed to fetch categories');
        }
      }
    } catch (error) {
      toast.error(error);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleNewSlot = () => {
    setActivePreset(null);
    setSideBar(true);
  };

  const handleEditCustomSlot = (preset) => {
    setActivePreset(preset);
    setSideBar(true);
  };

  const handleSubmit = async () => {
    if (!presetTextValue) {
      setError((prev) => ({ ...prev, presetText: 'Feld ist erforderlich' }));
      return false;
    }
    if (!Ep2Value) {
      setError((prev) => ({ ...prev, ep2: 'Feld ist erforderlich' }));
      return false;
    }
    setError(null);
    let categoryId = slotCategories?.[value]?.id;

    try {
      let res = await createCustomSlotDocument(categoryId, {
        slot: presetTextValue,
        ep2: Ep2Value,
        presetId: activePreset?._id
      });
      if (res && res.success) {
        setSideBar(false);
        fetchCategories(true);
        toast.success('Successfully created slot');
      } else {
        if (res && !res.success && res?.data?.error) {
          toast.error(res?.data?.error?.message);
        } else if (res?.response?.data?.error) {
          toast.error(res?.response?.data?.error?.message);
        } else {
          toast.error('Failed to create.');
        }
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setEp2Value('');
    }
  };

  const handleRemoveCustome = (preset) => {
    setRemovePreset(preset);
  };

  const deletePreset = async () => {
    let categoryId = slotCategories?.[value]?.id;
    try {
      let res = await deleteCustomSlotDocument(categoryId, removePreset?._id);
      if (res && res.success) {
        setRemovePreset(null);
        fetchCategories(true);
        toast.success('Successfully deleted slot');
      } else {
        if (res && !res.success && res?.data?.error) {
          toast.error(res?.data?.error?.message);
        } else if (res?.response?.data?.error) {
          toast.error(res?.response?.data?.error?.message);
        } else {
          toast.error('Failed to delete.');
        }
      }
    } catch (error) {
      toast.error(error);
    }
  };

  const handleEdit = (preset) => {
    setActivePreset(preset);
    setPresetTextValue(preset?.name);
    setEp2Value(preset?.ep2Name);
    setSideBar(true);
  };

  return (
    <Box sx={{ bgcolor: 'background.paper' }}>
      <Tabs
        value={value}
        onChange={handleChange}
        variant="scrollable"
        scrollButtons={'auto'}
        aria-label="scrollable auto tabs example">
        {slotCategories?.map((slot) => {
          return (
            <Tab
              key={slot?.name}
              label={slot?.name}
              {...a11yProps(0)}
              sx={{ textTransform: 'initial' }}
            />
          );
        })}
      </Tabs>

      {slotCategories?.map((slot, index) => {
        return (
          <CustomTabPanel value={value} index={index} key={slot?.id}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>Ep2 Name</TableCell>
                    <TableCell>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {slotCategories?.[value]?.presets &&
                    Array.isArray(slotCategories?.[value]?.presets) && (
                      <>
                        {slotCategories?.[value]?.presets.map((preset, index) => {
                          return (
                            <TableRow key={`slot_pre_${index}`}>
                              <TableCell>{preset?.name}</TableCell>
                              <TableCell>{preset?.ep2Name || '-'}</TableCell>
                              <TableCell>
                                <Stack direction="row" gap={3}>
                                  <IconButton onClick={() => handleEdit(preset)}>
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      width={18}
                                      height={18}
                                      viewBox="0 0 24 24">
                                      <g
                                        fill="none"
                                        stroke="currentColor"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}>
                                        <path d="M7 7H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-1"></path>
                                        <path d="M20.385 6.585a2.1 2.1 0 0 0-2.97-2.97L9 12v3h3zM16 5l3 3"></path>
                                      </g>
                                    </svg>
                                  </IconButton>
                                  {value === 6 && (
                                    <IconButton
                                      onClick={() => {
                                        handleRemoveCustome(preset);
                                      }}>
                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width={18}
                                        height={18}
                                        viewBox="0 0 24 24">
                                        <g className="trash-outline">
                                          <g
                                            fill="#fd0000"
                                            fillRule="evenodd"
                                            className="Vector"
                                            clipRule="evenodd">
                                            <path d="M4.917 6.003a1 1 0 0 1 1.08.914l.849 10.248A2 2 0 0 0 8.839 19h6.322a2 2 0 0 0 1.993-1.835l.85-10.248a1 1 0 0 1 1.993.166l-.85 10.247A4 4 0 0 1 15.162 21H8.84a4 4 0 0 1-3.987-3.67l-.85-10.247a1 1 0 0 1 .914-1.08"></path>
                                            <path d="M3 7a1 1 0 0 1 1-1h16a1 1 0 1 1 0 2H4a1 1 0 0 1-1-1m7 2a1 1 0 0 1 1 1v6a1 1 0 1 1-2 0v-6a1 1 0 0 1 1-1m4 0a1 1 0 0 1 1 1v4a1 1 0 1 1-2 0v-4a1 1 0 0 1 1-1"></path>
                                            <path d="M10.441 5a1 1 0 0 0-.948.684l-.544 1.632a1 1 0 1 1-1.898-.632l.544-1.633A3 3 0 0 1 10.441 3h3.117a3 3 0 0 1 2.846 2.051l.545 1.633a1 1 0 0 1-1.898.632l-.544-1.632A1 1 0 0 0 13.56 5h-3.117Z"></path>
                                          </g>
                                        </g>
                                      </svg>
                                    </IconButton>
                                  )}
                                </Stack>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </>
                    )}
                </TableBody>
              </Table>
            </TableContainer>
          </CustomTabPanel>
        );
      })}

      {value === 6 && (
        <Box sx={{ display: 'flex', alignItems: 'start', marginTop: '2rem' }}>
          <Button variant="contained" onClick={handleNewSlot}>
            Unterlagenslot erstellen
          </Button>
        </Box>
      )}

      <MuiDrawer
        open={sideBar}
        onClose={() => {
          setSideBar(false);
          setError(null);
          setPresetTextValue('');
          setEp2Value('');
        }}>
        <Stack direction="row" justifyContent={'space-between'}>
          <Typography as="p" variant="h6">
            {activePreset ? activePreset?.name : 'Neuer Unterlagenslot'}
          </Typography>
          <Box>
            <IconButton
              onClick={() => {
                setSideBar(false);
                setError(null);
                setPresetTextValue('');
                setEp2Value('');
              }}
              sx={{ border: '1px solid #ccc' }}
              size="small">
              <svg xmlns="http://www.w3.org/2000/svg" width={25} height={25} viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="m12 10.587l4.95-4.95l1.414 1.414l-4.95 4.95l4.95 4.95l-1.415 1.414l-4.95-4.95l-4.949 4.95l-1.414-1.415l4.95-4.95l-4.95-4.95L7.05 5.638z"></path>
              </svg>
            </IconButton>
          </Box>
        </Stack>

        <Box mt={5}>
          <FormControl fullWidth sx={{ marginBottom: '1rem' }}>
            <Typography mb={1}>
              Name<sup>*</sup>
            </Typography>
            <TextField
              size="small"
              fullWidth
              type="text"
              name="presetText"
              disabled={value !== 6}
              value={presetTextValue}
              onChange={(e) => {
                setPresetTextValue(e.target.value);
                setError(null);
              }}
              sx={value !== 6 ? { cursor: 'not-allowed' } : { cursor: 'pointer' }}
              error={error && Boolean(error?.presetText)}
              helperText={error && error?.presetText}
            />
          </FormControl>
          <FormControl fullWidth sx={{ marginBottom: '3rem' }}>
            <Typography mb={1}>
              Ep2 Name<sup>*</sup>
            </Typography>
            <TextField
              size="small"
              fullWidth
              type="text"
              name="Ep2Value"
              value={Ep2Value}
              onChange={(e) => {
                setEp2Value(e.target.value);
                setError(null);
              }}
              error={error && Boolean(error?.ep2)}
              helperText={error && error?.ep2}
            />
          </FormControl>

          <Box>
            <Button variant="contained" onClick={handleSubmit}>
              <Translations text="COMMON.SUBMIT" />
            </Button>
          </Box>
        </Box>
      </MuiDrawer>

      <AlertDialog
        open={Boolean(removePreset)}
        close={() => setRemovePreset(null)}
        save={deletePreset}
        title={'Sind Sie sicher, dass Sie diesen Dokumentenschlitz entfernen wollen?'}
        content="Wenn Sie fortfahren, gehen alle zugehörigen Dokumente für diesen Dokumentenschlitz verloren."
      />

      <ToastContainer position="bottom-left" />
    </Box>
  );
};

export default DocumentSettings;

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`
  };
}

function CustomTabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}
