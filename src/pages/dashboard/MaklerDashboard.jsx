'use client';
import CardStatsHorizontal from '@/views/components/Cards/CardStatsHorizontal';
import AnalyticCard from '@/views/components/AnalyticCard';
import KanbanBoard from '@/views/pages/kanban/KanbanBoard';
import Europace from '@/images/europace.png';
import Pc24 from '@/images/pc24.png';
import ProhypImage from '@/images/prohyp.svg';
import {
  Grid,
  Button,
  FormControl,
  Drawer,
  Stack,
  Box,
  Typography,
  IconButton,
  Card,
  CardHeader,
  CardContent,
  Backdrop,
  CircularProgress,
  Tooltip,
  Collapse
} from '@mui/material';
import { CsTextField } from '@/@core/components/styledComponents';
import LeadForm from '@/views/components/forms/LeadForm';
import React, { useEffect, useState } from 'react';
import Translations from '@/layouts/components/Translations';
import { Icon } from '@iconify/react';
import ErrorBoundary from '@/services/ErrorBoundary';
import Image from 'next/image';
import {
  EuropaceLogin,
  EurospaceIntigrationLists,
  PC24IntigrationLists,
  PC24SilentSignin,
  ProhypIntigrationLists
} from '@/services/api/private/Intigrations';
import Link from 'next/link';
import { toast } from 'react-toastify';
import { statsDashboard } from '@/services/api/private';
import { UserRoleEnum } from '@/utils/userRoleEnum';
import { navigatorCheck } from '@/utils/hepler';
import { useAuth } from '@/hooks/useAuth';

const MaklerDashboard = ({ role }) => {
  const [collaped, setCollaped] = useState({
    ep2: false,
    pc24: false,
    PROHYP: false
  });
  const [integrations, seIntegrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statLoading, setStatLoading] = useState(true);
  const [bLoading, setBLoading] = useState(false);
  const newApplicantForm = () => {
    setSideDrawer((prevState) => !prevState);
  };
  const [reload, setReload] = useState(false);
  const [sideDrawer, setSideDrawer] = useState(false);

  const statsHorizontal = [
    {
      stats: '-',
      icon: 'icon-park-outline:customer',
      type: 'CUSTOMER',
      title: <Translations text="MENU.CUSTOMERS" />
    },
    {
      stats: '-',
      icon: 'carbon:user',
      type: 'PARTNER',
      title: <Translations text="MENU.PARTNER" />,
      avatarColor: 'success'
    },
    {
      stats: '-',
      avatarColor: 'error',
      type: 'LOAN_APPLICATION',
      title: <Translations text="MENU.LOAN_APPLICATION" />,
      icon: 'tabler:clipboard-list'
    },
    {
      stats: '-',
      avatarColor: 'error',
      type: 'EASY_CREDIT',
      title: <Translations text="MENU.PERSONAL_LOAN" />,
      icon: 'tabler:clipboard-list'
    }
  ];
  const [stats, setStats] = useState(statsHorizontal);
  const { user } = useAuth();

  const getStats = async () => {
    try {
      let statsResult = statsHorizontal.map((item) => {
        if (item?.type === 'CUSTOMER') {
          item.stats = user?.roleData?.stats?.customer;
        }
        if (item?.type === 'PARTNER') {
          item.stats = user?.roleData?.stats?.partner;
        }
        if (item?.type === 'LOAN_APPLICATION') {
          item.stats = user?.roleData?.stats?.easyBaufi;
        }
        if (item?.type === 'EASY_CREDIT') {
          item.stats = user?.roleData?.stats?.easyCredit;
        }

        return item;
      });

      setStats(statsResult);
    } catch (error) {
      console.log(error);
    } finally {
      setStatLoading(false);
    }
  };

  const getEuropaceAccountList = () => {
    setTimeout(() => {
      EurospaceIntigrationLists()
        .then((res) => {
          if (res && res.success) {
            setLoading(false);
            seIntegrations((prev) => ({ ...prev, ep2: res.data?.integrations }));
          }
        })
        .catch(() => {
          setLoading(false);
        });
    }, 500);
  };

  const getPC24AccountList = () => {
    setLoading(true);
    setTimeout(() => {
      PC24IntigrationLists()
        .then((res) => {
          if (res && res.success) {
            setLoading(false);
            seIntegrations((prev) => ({ ...prev, pc24: res.data?.integrations }));
          }
        })
        .catch(() => {
          setLoading(false);
        });
    }, 500);
  };
  const getProhypAccountList = () => {
    setLoading(true);
    setTimeout(() => {
      ProhypIntigrationLists()
        .then((res) => {
          if (res && res.success) {
            setLoading(false);
            seIntegrations((prev) => ({ ...prev, PROHYP: res.data?.integrations }));
          }
        })
        .catch(() => {
          setLoading(false);
        });
    }, 500);
  };

  useEffect(() => {
    getEuropaceAccountList();
    getStats();
    setTimeout(() => {
      getPC24AccountList();
    }, 10);
    setTimeout(() => {
      getProhypAccountList();
    }, 10);
  }, []);

  const getintegrationName = (key) => {
    let name;
    switch (key) {
      case 'ep2':
        name = 'Europace';
        break;
      case 'pc24':
        name = 'Procheck24';
        break;
      case 'PROHYP':
        name = 'Prohyp/eHyp';
        break;

      default:
        name = '';
        break;
    }

    return name;
  };

  const quickLinkVomponent = (key, data) => {
    switch (key) {
      case 'ep2':
        return <EuropaceQuickLink integration={data} setBLoading={setBLoading} />;
      case 'pc24':
        return <ProCheck24QuickLink integration={data} setBLoading={setBLoading} />;
      case 'PROHYP':
        return <PROHYPQuickLink integration={data} setBLoading={setBLoading} />;

      default:
        return null;
    }
  };

  const handleCollapse = (e) => {
    setCollaped((prev) => ({ ...prev, [e]: !prev[e] }));
  };

  const MemoKanban = React.useMemo(
    () => <KanbanBoard q="" filters={[]} rowsPerPage={25} />,
    [] // empty deps -> only created once
  );

  return (
    <>
      <Grid container spacing={5} mb={12} flexWrap={'wrap-reverse'}>
        <Grid item xs={12} sm={6} md={8}>
          <Grid container spacing={5} mb={12}>
            <Grid item xs={12} sm={12} md={4}>
              <ErrorBoundary>
                <AnalyticCard
                  title={<Translations text="DASHBOARD.PROLONGATION_CONSTRUCTION_FINANCING" />}
                  subtitle=""
                  percentage="6"
                />
              </ErrorBoundary>
            </Grid>
            <Grid item xs={12} sm={12} md={4}>
              <ErrorBoundary>
                <AnalyticCard
                  title={<Translations text="DASHBOARD.AUTOMATED_PERSONAL_LOAN_OPTIMIZER" />}
                  percentage="85"
                />
              </ErrorBoundary>
            </Grid>
            <Grid item xs={12} sm={12} md={4}>
              <ErrorBoundary>
                <AnalyticCard title={<Translations text="DASHBOARD.RANKING" />} percentage="90" />
              </ErrorBoundary>
            </Grid>
            {stats.map((item, index) => {
              return (
                <Grid item xs={12} sm={6} md={3} key={`${index}_cards`}>
                  <ErrorBoundary>
                    <CardStatsHorizontal data={item} loading={statLoading} />
                  </ErrorBoundary>
                </Grid>
              );
            })}
          </Grid>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Card sx={{ height: '89%', position: 'relative' }}>
            <CardContent sx={{ padding: 0 }}>
              <Typography
                as="h4"
                textAlign="left"
                sx={{
                  padding: '1.5rem 10px',
                  paddingBottom: '0',
                  fontSize: '0.95rem',
                  fontWeight: '600'
                }}>
                <Translations text="QUICK_LOGIN" />
              </Typography>
              {!loading && (
                <Box
                  my={4}
                  sx={{
                    minHeight: '100%',
                    maxHeight: '300px',
                    overflowX: 'hidden',
                    overflowY: 'scroll'
                  }}>
                  {integrations['ep2'] &&
                    Array.isArray(integrations['ep2']) &&
                    integrations['ep2'].length === 0 &&
                    integrations['pc24'] &&
                    Array.isArray(integrations['pc24']) &&
                    integrations['pc24'].length === 0 && (
                      <Stack
                        direction={'column'}
                        justifyContent={'center'}
                        alignItems={'center'}
                        height={'215px'}>
                        <Typography as="p" variant="h5">
                          <Translations text="DASHBOARD.NO_QUICK_LINKS" />
                        </Typography>
                      </Stack>
                    )}
                  {integrations &&
                    Object.keys(integrations).length > 0 &&
                    ((integrations['ep2'] &&
                      Array.isArray(integrations['ep2']) &&
                      integrations['ep2'].length > 0) ||
                      (integrations['pc24'] &&
                        Array.isArray(integrations['pc24']) &&
                        integrations['pc24'].length > 0) ||
                      (integrations['PROHYP'] &&
                        Array.isArray(integrations['PROHYP']) &&
                        integrations['PROHYP'].length > 0)) && (
                      <>
                        {Object.keys(integrations).map((item, key) => {
                          if (integrations[item].length === 0) return null;
                          return (
                            <>
                              <Box
                                key={item}
                                sx={{
                                  margin: 2,
                                  marginBottom: '1rem',
                                  borderRadius: 1,
                                  background: '#f6f6f6'
                                }}>
                                <Stack
                                  direction={'row'}
                                  justifyContent={'space-between'}
                                  sx={{
                                    cursor: 'pointer',
                                    padding: '8px 12px',
                                    background: collaped?.[item] ? '#edfbed' : 'transparent',
                                    position: collaped?.[item] ? 'sticky' : 'relative',
                                    top: collaped?.[item] ? '0' : '0',
                                    zIndex: 10,
                                    boxShadow: collaped?.[item]
                                      ? '0px 5px 5px 0px #bdbbbb'
                                      : '0px 5px 7px 0px transparent'
                                  }}
                                  onClick={() => handleCollapse(item)}>
                                  <Box>
                                    <Typography as="h6" variant="h6">
                                      {getintegrationName(item)}
                                    </Typography>
                                  </Box>
                                  <Box>
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      width={20}
                                      height={20}
                                      viewBox="0 0 20 20"
                                      style={
                                        collaped?.[item]
                                          ? {
                                              transform: 'rotate(180deg)',
                                              transition: '0.2s ease-in-out'
                                            }
                                          : { transition: '0.2s ease-in-out' }
                                      }>
                                      <g fill="currentColor">
                                        <path d="m16.64 8.268l-6 5c-1.024.854-2.304-.683-1.28-1.536l6-5c1.024-.854 2.305.683 1.28 1.536"></path>
                                        <path d="m4.64 6.732l6 5c1.024.853-.256 2.39-1.28 1.536l-6-5c-1.024-.853.256-2.39 1.28-1.536"></path>
                                      </g>
                                    </svg>
                                  </Box>
                                </Stack>

                                <Collapse in={collaped?.[item]}>
                                  {quickLinkVomponent(item, integrations?.[item])}
                                </Collapse>
                              </Box>
                            </>
                          );
                        })}
                      </>
                    )}
                </Box>
              )}

              {loading && (
                <Stack
                  direction="column"
                  justifyContent={'center'}
                  alignItems={'center'}
                  sx={{ height: '250px' }}>
                  <CircularProgress />
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      <Backdrop open={bLoading} sx={{ zIndex: 9999 }}>
        <CircularProgress />
      </Backdrop>
      {role !== UserRoleEnum.OWNER && <ErrorBoundary>{!loading && MemoKanban}</ErrorBoundary>}
    </>
  );
};

export default MaklerDashboard;

const EuropaceQuickLink = ({ integration, setBLoading }) => {
  const loginToEuropace = async (data) => {
    try {
      setBLoading(true);
      let res = await EuropaceLogin(data._id);
      if (res && res.success) {
        let otp = res.data.opt;
        if (otp) {
          let url = `https://www.europace2.de/authorize/silent-sign-in?subject=${data?.settings?.partnerId}&otp=${otp}`;

          navigatorCheck(url);
        }
      } else {
        toast.error(<Translations text="DASHBOARD.EUROPACE_LOGIN_SERVICE_UNAVAILABLE" />);
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBLoading(false);
    }
  };
  if (integration && Array.isArray(integration) && integration.length === 0) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: '4',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '1.5rem'
        }}>
        <Typography as="p" fontWeight={500} mb={5}>
          <Translations text="DASHBOARD.NO_QUICK_ACCESS" />
        </Typography>
        <Link href="/settings/integrations/europace">
          <Button variant="contained">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width={20}
              height={20}
              viewBox="0 0 16 16"
              style={{ marginRight: '8px' }}>
              <path
                fill="currentColor"
                d="M9 3a1 1 0 0 0-2 0v4H3a1 1 0 0 0 0 2h4v4a1 1 0 0 0 2 0V9h4a1 1 0 0 0 0-2H9z"></path>
            </svg>
            <Translations text="DASHBOARD.ADD_INTEGRATIONS" />
          </Button>
        </Link>
      </Box>
    );
  }
  return (
    <>
      {integration &&
        Array.isArray(integration) &&
        integration.length > 0 &&
        integration.map((item, index) => {
          return (
            <Grid
              key={`${index}_item`}
              container
              justifyContent={'space-between'}
              sx={{
                borderBottom: integration.length > 1 ? '1px solid #bbb' : 'unset',
                padding: '10px 1rem'
              }}>
              <Grid
                item
                xs={7}
                sx={{
                  width: '40%',
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center', //
                  gap: 3
                }}>
                <Image
                  src={Europace}
                  width={40}
                  height={40}
                  alt="icon"
                  style={{
                    border: '1px solid #ccc',
                    borderRadius: '4px',
                    padding: '3px'
                  }}
                />
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1,
                    flexWrap: 'wrap'
                  }}>
                  <Stack direction={'row'} alignItems={'center'} gap={2}>
                    <Box>
                      {item?.shared && (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width={20}
                          height={20}
                          viewBox="0 0 24 24">
                          <g fill="none">
                            <path
                              stroke="currentColor"
                              strokeWidth={2}
                              d="M9 6a3 3 0 1 0 6 0a3 3 0 0 0-6 0Zm-4.562 7.902a3 3 0 1 0 3 5.195a3 3 0 0 0-3-5.196Zm15.124 0a2.999 2.999 0 1 1-2.998 5.194a2.999 2.999 0 0 1 2.998-5.194Z"></path>
                            <path
                              fill="currentColor"
                              fillRule="evenodd"
                              d="M9.07 6.643a3 3 0 0 1 .42-2.286a9 9 0 0 0-6.23 10.79a3 3 0 0 1 1.77-1.506a7 7 0 0 1 4.04-6.998m5.86 0a7 7 0 0 1 4.04 6.998a3 3 0 0 1 1.77 1.507a9 9 0 0 0-6.23-10.79a3 3 0 0 1 .42 2.285m3.3 12.852a3 3 0 0 1-2.19-.779a7 7 0 0 1-8.08 0a3 3 0 0 1-2.19.78a9 9 0 0 0 12.46 0"
                              clipRule="evenodd"></path>
                          </g>
                        </svg>
                      )}
                    </Box>
                    <Typography as="p" variant="label3" sx={{ textTransform: 'capitalize' }}>
                      {item?.settings?.label}
                    </Typography>
                  </Stack>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'row',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      gap: 2
                    }}>
                    <Typography
                      as="p"
                      sx={{
                        width: 'fit-content',
                        background: '#b11f301c',
                        color: '#b11f30',
                        borderRadius: '4px',
                        padding: '1px 8px',
                        fontSize: '12px',
                        whiteSpace: 'nowrap'
                      }}>
                      <Translations text="DASHBOARD.BAUFISMART" />
                    </Typography>
                    {/* {!item?.shared && ( */}
                    <Typography as="p" variant="label4">
                      {item?.settings?.partnerId}
                    </Typography>
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={5} textAlign={'right'}>
                <Tooltip
                  title={
                    <Translations
                      text="DASHBOARD.GO_TO_LOGIN_WITH"
                      values={{ provider: item?.settings?.label }}
                    />
                  }
                  placement="top">
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => loginToEuropace(item)}
                    disabled={(item?.shared && !item?.ssoPermission) || false}>
                    <Icon
                      icon="uil:external-link-alt"
                      width="18"
                      height="18"
                      style={{ marginRight: '5px', marginTop: '-2px' }}
                    />
                    <Translations text="DASHBOARD.LOGIN" />
                  </Button>
                </Tooltip>
              </Grid>
            </Grid>
          );
        })}
    </>
  );
};
const ProCheck24QuickLink = ({ integration, setBLoading }) => {
  const loginToPC24 = async (data) => {
    try {
      setBLoading(true);
      let res = await PC24SilentSignin(data._id);
      if (res && res.success) {
        let url = res.data.url;

        if (url) {
          navigatorCheck(url);
        } else {
          toast.error(
            'Der Procheck-Anmeldeservice ist derzeit nicht verfügbar. Bitte versuchen Sie es später erneut.'
          );
        }

        setBLoading(false);
      } else {
        toast.error(
          'Der Procheck-Anmeldeservice ist derzeit nicht verfügbar. Bitte versuchen Sie es später erneut.'
        );
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBLoading(false);
    }
  };

  if (integration && Array.isArray(integration) && integration.length === 0) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: '4',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '1.5rem'
        }}>
        <Typography as="p" fontWeight={500} mb={5}>
          Kein Schnellzugriff
        </Typography>
        <Link href="/settings/integrations/procheck24">
          <Button variant="contained">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width={20}
              height={20}
              viewBox="0 0 16 16"
              style={{ marginRight: '8px' }}>
              <path
                fill="currentColor"
                d="M9 3a1 1 0 0 0-2 0v4H3a1 1 0 0 0 0 2h4v4a1 1 0 0 0 2 0V9h4a1 1 0 0 0 0-2H9z"></path>
            </svg>
            Add integrations
          </Button>
        </Link>
      </Box>
    );
  }

  return (
    <>
      {integration &&
        Array.isArray(integration) &&
        integration.length > 0 &&
        integration.map((item, index) => {
          return (
            <Grid
              key={`${index}_item`}
              container
              justifyContent={'space-between'}
              sx={{
                borderBottom: integration.length > 1 ? '1px solid #bbb' : 'unset',
                padding: '10px 1rem'
              }}>
              <Grid
                item
                xs={7}
                sx={{
                  width: '40%',
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center', //
                  gap: 3
                }}>
                <Image
                  src={Pc24}
                  width={40}
                  height={40}
                  alt="icon"
                  style={{
                    border: '1px solid #ccc',
                    borderRadius: '4px',
                    padding: '3px'
                  }}
                />
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1,
                    flexWrap: 'wrap'
                  }}>
                  <Stack direction={'row'} alignItems={'center'} gap={2}>
                    <Box>
                      {item?.shared && (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width={20}
                          height={20}
                          viewBox="0 0 24 24">
                          <g fill="none">
                            <path
                              stroke="currentColor"
                              strokeWidth={2}
                              d="M9 6a3 3 0 1 0 6 0a3 3 0 0 0-6 0Zm-4.562 7.902a3 3 0 1 0 3 5.195a3 3 0 0 0-3-5.196Zm15.124 0a2.999 2.999 0 1 1-2.998 5.194a2.999 2.999 0 0 1 2.998-5.194Z"></path>
                            <path
                              fill="currentColor"
                              fillRule="evenodd"
                              d="M9.07 6.643a3 3 0 0 1 .42-2.286a9 9 0 0 0-6.23 10.79a3 3 0 0 1 1.77-1.506a7 7 0 0 1 4.04-6.998m5.86 0a7 7 0 0 1 4.04 6.998a3 3 0 0 1 1.77 1.507a9 9 0 0 0-6.23-10.79a3 3 0 0 1 .42 2.285m3.3 12.852a3 3 0 0 1-2.19-.779a7 7 0 0 1-8.08 0a3 3 0 0 1-2.19.78a9 9 0 0 0 12.46 0"
                              clipRule="evenodd"></path>
                          </g>
                        </svg>
                      )}
                    </Box>
                    <Typography as="p" variant="label3" sx={{ textTransform: 'capitalize' }}>
                      {item?.name}
                    </Typography>
                  </Stack>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'row',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      gap: 2
                    }}>
                    <Typography as="p" variant="label4">
                      {item?.value}
                    </Typography>
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={5} textAlign={'right'}>
                <Tooltip title={`Weiter zur Anmeldung mit ${item?.value}`} placement="top">
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => loginToPC24(item)}
                    disabled={(item?.shared && !item?.ssoPermission) || false}>
                    <Icon
                      icon="uil:external-link-alt"
                      width="18"
                      height="18"
                      style={{ marginRight: '5px', marginTop: '-2px' }}
                    />
                    Anmeldung
                  </Button>
                </Tooltip>
              </Grid>
            </Grid>
          );
        })}
    </>
  );
};
const PROHYPQuickLink = ({ integration, setBLoading }) => {
  if (integration && Array.isArray(integration) && integration.length === 0) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: '4',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '1.5rem'
        }}>
        <Typography as="p" fontWeight={500} mb={5}>
          Kein Schnellzugriff
        </Typography>
        <Link href="/settings/integrations/prohyp">
          <Button variant="contained">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width={20}
              height={20}
              viewBox="0 0 16 16"
              style={{ marginRight: '8px' }}>
              <path
                fill="currentColor"
                d="M9 3a1 1 0 0 0-2 0v4H3a1 1 0 0 0 0 2h4v4a1 1 0 0 0 2 0V9h4a1 1 0 0 0 0-2H9z"></path>
            </svg>
            Add integrations
          </Button>
        </Link>
      </Box>
    );
  }

  return (
    <>
      {integration &&
        Array.isArray(integration) &&
        integration.length > 0 &&
        integration.map((item, index) => {
          return (
            <Grid
              key={`${index}_item`}
              container
              justifyContent={'space-between'}
              sx={{
                borderBottom: integration.length > 1 ? '1px solid #bbb' : 'unset',
                padding: '10px 1rem'
              }}>
              <Grid
                item
                xs={7}
                sx={{
                  width: '40%',
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center', //
                  gap: 1
                }}>
                <Image
                  src={ProhypImage}
                  width={40}
                  height={40}
                  alt="icon"
                  style={{
                    border: '1px solid #ccc',
                    borderRadius: '4px',
                    padding: '3px'
                  }}
                />
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1,
                    flexWrap: 'wrap'
                  }}>
                  <Stack direction={'row'} alignItems={'center'} gap={2}>
                    <Box>
                      {item?.shared && (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width={20}
                          height={20}
                          viewBox="0 0 24 24">
                          <g fill="none">
                            <path
                              stroke="currentColor"
                              strokeWidth={2}
                              d="M9 6a3 3 0 1 0 6 0a3 3 0 0 0-6 0Zm-4.562 7.902a3 3 0 1 0 3 5.195a3 3 0 0 0-3-5.196Zm15.124 0a2.999 2.999 0 1 1-2.998 5.194a2.999 2.999 0 0 1 2.998-5.194Z"></path>
                            <path
                              fill="currentColor"
                              fillRule="evenodd"
                              d="M9.07 6.643a3 3 0 0 1 .42-2.286a9 9 0 0 0-6.23 10.79a3 3 0 0 1 1.77-1.506a7 7 0 0 1 4.04-6.998m5.86 0a7 7 0 0 1 4.04 6.998a3 3 0 0 1 1.77 1.507a9 9 0 0 0-6.23-10.79a3 3 0 0 1 .42 2.285m3.3 12.852a3 3 0 0 1-2.19-.779a7 7 0 0 1-8.08 0a3 3 0 0 1-2.19.78a9 9 0 0 0 12.46 0"
                              clipRule="evenodd"></path>
                          </g>
                        </svg>
                      )}
                    </Box>
                    <Box>
                      <Typography as="p" variant="label3" sx={{ textTransform: 'capitalize' }}>
                        {item?.name}
                      </Typography>
                      <Typography as="p" color={'text.secondary'} fontSize={'12px'}>
                        {item.environment === 'dev' ? (
                          <>
                            <Translations text="COMMON.DEVELOPEMNT" />
                          </>
                        ) : (
                          <>
                            <Translations text="COMMON.PRODUCTION" />
                          </>
                        )}{' '}
                        · {item?.firmId && `Firma ${item?.firmId}`}
                      </Typography>
                    </Box>
                  </Stack>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'row',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      gap: 2
                    }}>
                    <Typography as="p" variant="label4">
                      {item?.value}
                    </Typography>
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={5} textAlign={'right'}>
                {item?.portalUrl ? (
                  <Tooltip title={`Weiter zur Anmeldung mit ${item?.value}`} placement="top">
                    <Link href={item?.portalUrl}>
                      <Button
                        size="small"
                        variant="outlined"

                        disabled={(item?.shared && !item?.ssoPermission) || false}>
                        <Icon
                          icon="uil:external-link-alt"
                          width="18"
                          height="18"
                          style={{ marginRight: '5px', marginTop: '-2px' }}
                        />
                        Anmeldung
                      </Button>
                    </Link>
                  </Tooltip>
                ) : (
                  <Tooltip
                    title={`Portal-Adresse fehlt — in den Einstellungen hinterlegen (z. B. https://<firma>.ehyp.de/pipeline)`}
                    placement="top">
                    <Link href={'settings/integrations/prohyp'}>
                      <Button
                        size="small"
                        variant="outlined"

                        disabled={(item?.shared && !item?.ssoPermission) || false}>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"

                          viewBox="0 0 1024 1024"
                          width="18"
                          height="18"
                          style={{ marginRight: '5px', marginTop: '-2px' }}>
                          <path d="M0 0h1024v1024H0z" fill="none" />
                          <path
                            fill="currentColor"
                            d="M600.7 64a32 32 0 0 1 30.5 22.2l35.2 109.4a348 348 0 0 1 42.4 24.5l112.4-24.2a32 32 0 0 1 34.4 15.4l88.7 153.5a32 32 0 0 1-4 37.5l-77.1 85.1a357 357 0 0 1 0 49l77 85.3a32 32 0 0 1 4.1 37.5l-88.7 153.6a32 32 0 0 1-34.4 15.3l-112.4-24.2q-20.2 13.6-42.4 24.5l-35.2 109.4a32 32 0 0 1-30.5 22.2H423.3a32 32 0 0 1-30.5-22.2l-35.1-109.3a352 352 0 0 1-42.6-24.7l-112.3 24.3a32 32 0 0 1-34.4-15.4L79.7 659.2a32 32 0 0 1 4-37.5l77.1-85.3a357 357 0 0 1 0-48.8l-77-85.3a32 32 0 0 1-4.1-37.5l88.7-153.6a32 32 0 0 1 34.4-15.3l112.3 24.3a355 355 0 0 1 42.6-24.7l35.2-109.3A32 32 0 0 1 423.2 64zm-23.4 64H446.7l-36.3 113l-24.5 12a294 294 0 0 0-34.9 20.2l-22.6 15.3l-116.2-25l-65.3 113l79.7 88.3l-2 27.1a293 293 0 0 0 0 40.2l2 27.1l-79.8 88.2L212 760.6l116.2-25l22.7 15.2a294 294 0 0 0 34.8 20.1l24.5 12L446.7 896h130.7L614 782.8l24.4-11.9a288 288 0 0 0 34.8-20l22.6-15.3l116.3 25l65.2-113.2l-79.7-88.2l2-27.1a293 293 0 0 0 0-40.3l-2-27.1l79.8-88.1L812 263.4l-116.3 25l-22.6-15.2a288 288 0 0 0-34.8-20.1L614 241zM512 320a192 192 0 1 1 0 384a192 192 0 0 1 0-384m0 64a128 128 0 1 0 0 256a128 128 0 0 0 0-256"
                          />
                        </svg>

                        <Translations text="ADDRESS_MISSING" />
                      </Button>
                    </Link>
                  </Tooltip>
                )}
              </Grid>
            </Grid>
          );
        })}
    </>
  );
};
