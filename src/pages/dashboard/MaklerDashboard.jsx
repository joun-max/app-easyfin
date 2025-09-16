import CardStatsHorizontal from '@/views/components/Cards/CardStatsHorizontal';
import AnalyticCard from '@/views/components/AnalyticCard';
import KanbanBoard from '@/views/pages/kanban/KanbanBoard';
import Europace from '@/images/europace.png';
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
import { useEffect, useState } from 'react';
import Translations from '@/layouts/components/Translations';
import { Icon } from '@iconify/react';
import ErrorBoundary from '@/services/ErrorBoundary';
import Image from 'next/image';
import {
  EuropaceLogin,
  EurospaceIntigrationLists,
  PC24IntigrationLists
} from '@/services/api/private/Intigrations';
import Link from 'next/link';
import { toast } from 'react-toastify';

const MaklerDashboard = () => {
  const [collaped, setCollaped] = useState({
    ep2: false,
    pc24: false
  });
  const [integrations, seIntegrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bLoading, setBLoading] = useState(false);
  const newApplicantForm = () => {
    setSideDrawer((prevState) => !prevState);
  };
  const [reload, setReload] = useState(false);
  const [sideDrawer, setSideDrawer] = useState(false);

  const statsHorizontal = [
    {
      stats: '15',
      icon: 'icon-park-outline:customer',
      title: <Translations text="MENU.CUSTOMERS" />
    },
    {
      stats: '5',
      icon: 'carbon:user',
      title: <Translations text="MENU.PARTNER" />,
      avatarColor: 'success'
    },
    {
      stats: '12',
      avatarColor: 'error',
      title: <Translations text="MENU.LOAN_APPLICATION" />,
      icon: 'tabler:clipboard-list'
    }
  ];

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
          console.log('CATCH ERRORS');
          setLoading(false);
        });
    }, 500);
  };

  useEffect(() => {
    getEuropaceAccountList();
  }, []);

  const loginToEuropace = async (data) => {
    try {
      setBLoading(true);
      let res = await EuropaceLogin(data._id);
      if (res && res.success) {
        let otp = res.data.opt;
        if (otp) {
          let url = `https://www.europace2.de/authorize/silent-sign-in?subject=${data?.settings?.partnerId}&otp=${otp}`;
          window.open(url, 'blank');
        }
      } else {
        toast.error('Europace login service is unavailable. Please try again');
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBLoading(false);
    }
  };

  const getintegrationName = (key) => {
    let name;
    switch (key) {
      case 'ep2':
        name = 'Europace';
        break;
      case 'ep2':
        name = 'Procheck24';
        break;

      default:
        name = '';
        break;
    }

    return name;
  };

  const handleCollapse = (e) => {
    setCollaped(e);
  };

  return (
    <>
      <Grid container spacing={5} mb={12} flexWrap={'wrap-reverse'}>
        <Grid item xs={12} sm={6} md={8}>
          <Grid container spacing={5} mb={12}>
            <Grid item xs={12} sm={12} md={4}>
              <ErrorBoundary>
                <AnalyticCard title="Prolongationen Baufinanzierung" subtitle="" percentage="6" />
              </ErrorBoundary>
            </Grid>
            <Grid item xs={12} sm={12} md={4}>
              <ErrorBoundary>
                <AnalyticCard title="Automatisierter Privatkredit-Optimierer" percentage="85" />
              </ErrorBoundary>
            </Grid>
            <Grid item xs={12} sm={12} md={4}>
              <ErrorBoundary>
                <AnalyticCard title="Ranking" percentage="90" />
              </ErrorBoundary>
            </Grid>
            {statsHorizontal.map((item) => {
              return (
                <Grid item xs={12} sm={12} md={4}>
                  <ErrorBoundary>
                    <CardStatsHorizontal data={item} />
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
                    overflowY: 'auto'
                  }}>
                  {integrations && Object.keys(integrations).length > 0 && (
                    <>
                      {Object.keys(integrations).map((item, key) => {
                        return (
                          <>
                            <Box
                              sx={{
                                padding: 2,
                                margin: 2,
                                borderRadius: 1,
                                background: '#f3f3f3'
                              }}>
                              <Stack
                                direction={'row'}
                                justifyContent={'space-between'}
                                sx={{ cursor: 'pointer' }}
                                onClick={() => handleCollapse('ep2')}>
                                <Box>
                                  <Typography as="h4" variant="h4">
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
                                {integrations?.[item] &&
                                  Array.isArray(integrations?.[item]) &&
                                  integrations?.[item].length > 0 &&
                                  integrations?.[item].map((integration, index) => {
                                    return (
                                      <Grid
                                        container
                                        justifyContent={'space-between'}
                                        sx={{
                                          borderBottom:
                                            integrations?.[item].length > 1
                                              ? '1px solid #bbb'
                                              : 'unset',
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
                                            <Typography
                                              as="p"
                                              variant="label3"
                                              sx={{ textTransform: 'capitalize' }}>
                                              {integration?.settings?.label}
                                            </Typography>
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
                                                BaufiSmart
                                              </Typography>
                                              <Typography as="p" variant="label4">
                                                {integration?.settings?.partnerId}
                                              </Typography>
                                            </Box>
                                          </Box>
                                        </Grid>

                                        <Grid item xs={5} textAlign={'right'}>
                                          <Tooltip
                                            title={`Weiter zur Anmeldung mit ${integration?.settings?.label}`}
                                            placement="top">
                                            <Button
                                              size="small"
                                              variant="outlined"
                                              onClick={() => loginToEuropace(integration)}>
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
                              </Collapse>
                            </Box>
                          </>
                        );
                      })}
                    </>
                  )}
                  {/* {integrations &&
                    integrations.map((item, index) => {
                      return (
                        <Grid
                          container
                          justifyContent={'space-between'}
                          sx={{
                            borderBottom: integrations.length > 1 ? '1px solid #bbb' : 'unset',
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
                              <Typography
                                as="p"
                                variant="label3"
                                sx={{ textTransform: 'capitalize' }}>
                                {item?.settings?.label}
                              </Typography>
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
                                  BaufiSmart
                                </Typography>
                                <Typography as="p" variant="label4">
                                  {item?.settings?.partnerId}
                                </Typography>
                              </Box>
                            </Box>
                          </Grid>

                          <Grid item xs={5} textAlign={'right'}>
                            <Tooltip
                              title={`Weiter zur Anmeldung mit ${item?.settings?.label}`}
                              placement="top">
                              <Button
                                size="small"
                                variant="outlined"
                                onClick={() => loginToEuropace(item)}>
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
                    })} */}

                  {/* {integrations && integrations.length === 0 && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%,-50%)'
                      }}>
                      <Link href="/settings">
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
                  )} */}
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
      <Backdrop open={bLoading}>
        <CircularProgress />
      </Backdrop>
      <ErrorBoundary>
        {!loading && <KanbanBoard q="" filters={[]} rowsPerPage={25} />}
      </ErrorBoundary>
    </>
  );
};

export default MaklerDashboard;
