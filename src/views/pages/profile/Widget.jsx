import { useAuth } from '@/hooks/useAuth';
import {
  changeStatus,
  getWidget,
  getWidgetScript,
  updateWidgetStatus
} from '@/services/api/private/settings';
import {
  Box,
  Button,
  CircularProgress,
  Divider,
  IconButton,
  Paper,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';
import React, { useEffect, useRef, useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';

const widgets = [
  {
    id: 1,
    name: 'Hauskauf',
    type: 'LEAD'
  },
  {
    id: 2,
    name: 'Neubau',
    type: 'LEAD'
  },
  {
    id: 3,
    name: 'Umschuldung',
    type: 'LEAD'
  }
];

function Widget() {
  const scriptRef = useRef(null);
  const [saveLoading, setSaveLoading] = useState({});
  const [statusLoading, setStatusLoading] = useState({});
  const [script, setScript] = useState({});
  const { user } = useAuth();
  useEffect(() => {
    widgets.map((item) => setSaveLoading((prev) => ({ ...prev, [item.name]: false })));
  }, []);

  // const generateWidget = async (item) => {
  //   try {
  //     setSaveLoading((prev) => ({ ...prev, [item.name]: true }));
  //     let res = await getWidgetScript({ name: item?.name });
  //     if (res && res?.success) {
  //       let k = item.name;
  //       setScript((prev) => ({ ...prev, [k]: res?.data }));
  //     } else {
  //       toast.error('Failed to generate widget');
  //     }
  //   } catch (error) {
  //     if (error.code === 'ERR_NETWORK') {
  //       alert('Network issue. Please check your connection.');
  //     } else {
  //       console.error(error);
  //     }
  //   } finally {
  //     setSaveLoading((prev) => ({ ...prev, [item.name]: false }));
  //   }
  // };
  // const reGenerateWidget = async (item) => {
  //   try {
  //     setSaveLoading((prev) => ({ ...prev, [item.name]: true }));
  //     let res = await getWidgetScript({ name: item?.name, wid: item?.wid });
  //     if (res && res?.success) {
  //       let k = item.name;
  //       setScript((prev) => ({ ...prev, [k]: res?.data }));
  //     } else {
  //       toast.error('Failed to generate widget');
  //     }
  //   } catch (error) {
  //     if (error.code === 'ERR_NETWORK') {
  //       alert('Network issue. Please check your connection.');
  //     } else {
  //       console.error(error);
  //     }
  //   } finally {
  //     setSaveLoading((prev) => ({ ...prev, [item.name]: false }));
  //   }
  // };

  // const changeWidgetStatus = async (item, status) => {
  //   try {
  //     setStatusLoading((prev) => ({ ...prev, [item.name]: true }));
  //     let res = await updateWidgetStatus(item?.wid);
  //     if (res && res.success) {
  //       setScript((prev) => ({ ...prev, [item.name]: { ...prev[item.name], status: status } }));
  //     } else {
  //       toast.error('Failed to update');
  //     }
  //   } catch (error) {
  //     console.log(error);
  //   }
  // };

  const fetchWidgets = async () => {
    try {
      let res = await getWidget(user?.roleId);
      if (res && res.success) {
        setScript(res?.data?.widget);
      } else {
        // toast.error('Failed to fetch widgets');
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchWidgets();
  }, []);
  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Copied!');
    } catch (err) {
      toast.error('Failed to copy');
    }
  };
  return (
    <>
      <Typography as="h6" variant="h6">
        Widgets
      </Typography>

      {widgets.map((item, index) => {
        return (
          <>
            <Box component={Paper} p={4} my={4} key={item?.name}>
              <Stack direction={'row'} justifyContent={'space-between'} alignItems={'center'}>
                <Typography as="p" variant="label1">
                  {item?.name}
                </Typography>
                {/* {script[item.name] && script[item.name]?.status ? (
                  <Stack direction="row" gap={4}>
                    <Button
                      variant="outlined"
                      color="error"
                      onClick={() => changeWidgetStatus({ ...item, ...script[item.name] }, false)}
                      disabled={statusLoading[index]}>
                      De-activate {statusLoading[index + 1] && <CircularProgress size={15} />}
                    </Button>
                    <Button
                      variant="contained"
                      onClick={() => reGenerateWidget({ ...item, ...script[item.name] })}
                      disabled={saveLoading[index]}>
                      Re-generate {saveLoading[index + 1] && <CircularProgress size={15} />}
                    </Button>
                  </Stack>
                ) : script[item.name] && script[item.name]?.status === false ? (
                  <Button
                    variant="outlined"
                    color="success"
                    onClick={() => changeWidgetStatus({ ...item, ...script[item.name] }, true)}
                    disabled={statusLoading[index]}>
                    Activate {statusLoading[index + 1] && <CircularProgress size={15} />}
                  </Button>
                ) : (
                  <Button
                    variant="contained"
                    onClick={() => generateWidget(item)}
                    disabled={saveLoading[index]}>
                    Generate widget {saveLoading[index + 1] && <CircularProgress size={15} />}
                  </Button>
                )} */}
              </Stack>
              {script[item.name] && (
                <>
                  <Divider sx={{ marginBlock: '1.5rem' }} />
                  <Stack direction={'row'} justifyContent={'space-between'} alignItems={'center'}>
                    <Box>
                      <code ref={scriptRef}>{script[item.name]?.script}</code>
                    </Box>
                    <Box>
                      <Tooltip title="Click to copy" placement="top">
                        <IconButton onClick={() => handleCopy(script[item.name]?.script)}>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width={28}
                            height={28}
                            viewBox="0 0 24 24">
                            <g
                              fill="none"
                              stroke="currentColor"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={1.5}>
                              <path d="M18.327 7.286h-8.044a1.93 1.93 0 0 0-1.925 1.938v10.088c0 1.07.862 1.938 1.925 1.938h8.044a1.93 1.93 0 0 0 1.925-1.938V9.224c0-1.07-.862-1.938-1.925-1.938"></path>
                              <path d="M15.642 7.286V4.688c0-.514-.203-1.007-.564-1.37a1.92 1.92 0 0 0-1.361-.568H5.673c-.51 0-1 .204-1.36.568a1.95 1.95 0 0 0-.565 1.37v10.088c0 .514.203 1.007.564 1.37s.85.568 1.361.568h2.685"></path>
                            </g>
                          </svg>
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Stack>
                </>
              )}
            </Box>
          </>
        );
      })}
      <ToastContainer position="bottom-left" />
    </>
  );
}

export default Widget;
