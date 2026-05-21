import Translations from '@/layouts/components/Translations';
import {
  EurospaceIntigrationLists,
  PC24IntigrationLists
} from '@/services/api/private/Intigrations';
import { updatePartnerSettings } from '@/services/api/private/settings';
import {
  Stack,
  Typography,
  Box,
  ToggleButtonGroup,
  ToggleButton,
  Paper,
  Button,
  Divider,
  CircularProgress,
  Skeleton
} from '@mui/material';
import { useRouter } from 'next/router';
import React, { useState } from 'react';
import { toast } from 'react-toastify';

function PartnerSettings({ permissions }) {
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [addCompanyPermission, setAddCompanyPermission] = React.useState(
    permissions?.enableCompany || false
  );
  const [sendInvitePermission, setSendInvitePermission] = React.useState(
    permissions?.enableInvitePartner || false
  );
  const [accountSwitchPermission, setAccountSwitchPermission] = React.useState(
    permissions?.enableImpersonation || false
  );
  const [widgetPermission, setWidgetPermission] = React.useState(
    permissions?.enableInvitePartner || false
  );
  const [massImportPermission, setMassImportPermission] = React.useState(
    permissions?.enableMassImport || false
  );
  const [SSOPermission, setSSOPermission] = React.useState(permissions?.enableSSO || false);
  const [ep2List, setEp2List] = React.useState([]);
  const [pc24List, setPc24List] = React.useState([]);
  const [integrationPermission, setIntegrationPermission] = React.useState({
    ep2: permissions?.ep2Integration || [],
    pc24: permissions?.pc24Integration || [],
    blauDirekt: permissions?.blauDirekt || false
  });

  React.useEffect(() => {
    setAddCompanyPermission(permissions?.enableCompany || false);
    setSendInvitePermission(permissions?.enableInvitePartner || false);
    setAccountSwitchPermission(permissions?.enableImpersonation || false);
    setWidgetPermission(permissions?.enableWidget || false);
    setMassImportPermission(permissions?.enableMassImport || false);
    setSSOPermission(permissions?.enableSSO || false);
    setIntegrationPermission({
      ep2: permissions?.ep2Integration || [],
      pc24: permissions?.pc24Integration || [],
      blauDirekt: permissions?.blauDirekt || false
    });
  }, [permissions]);

  const router = useRouter();
  const handleAlignment = (event, newAlignment) => {
    setAddCompanyPermission(newAlignment);
  };
  const handleSendInvitePermission = (event, newAlignment) => {
    setSendInvitePermission(newAlignment);
  };
  const handleAccountSwitchPermission = (event, newAlignment) => {
    setAccountSwitchPermission(newAlignment);
  };
  const handleMassImportPermission = (event, newAlignment) => {
    setMassImportPermission(newAlignment);
  };
  const handleWidgetPermission = (event, newAlignment) => {
    setWidgetPermission(newAlignment);
  };
  const handleSSOPermission = (event, newAlignment) => {
    setSSOPermission(newAlignment);
  };

  const getEuropaceAccountList = () => {
    try {
      EurospaceIntigrationLists()
        .then((res) => {
          if (res && res.success) {
            setEp2List(res.data?.integrations);
          }
        })
        .catch(() => {
          setLoading(false);
        });
    } catch (error) {
      console.log(error);
    } finally {
      getPC24AccountList();
    }
  };

  const getPC24AccountList = () => {
    try {
      setLoading(true);
      PC24IntigrationLists()
        .then((res) => {
          if (res && res.success) {
            setLoading(false);
            setPc24List(res.data?.integrations);
          }
        })
        .catch(() => {
          setLoading(false);
        });
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    getEuropaceAccountList();
  }, []);

  const addEp2PermissionChange = (event, newValue) => {
    let splitValue = newValue.split(':');
    let id = splitValue[0];
    let isActive = splitValue[1];
    if (isActive === 'true') {
      let ep2PrevArry = [...integrationPermission?.ep2];
      ep2PrevArry.push({
        integrationId: id,
        enableSSO: false
      });
      setIntegrationPermission((prev) => ({ ...prev, ep2: ep2PrevArry }));
    } else {
      let ep2PrevArry = [...integrationPermission?.ep2];
      let newArry = ep2PrevArry.filter((item) => item.integrationId !== id);
      setIntegrationPermission((prev) => ({ ...prev, ep2: newArry }));
    }
  };
  const addEp2SSOPermissionChange = (event, newValue) => {
    let splitValue = newValue.split(':');
    let id = splitValue[0];
    let isActive = splitValue[1];
    let ssoVal = isActive === 'true';

    let ep2PrevArry = [...integrationPermission?.ep2];
    let newChangesArr = ep2PrevArry.map((item) => {
      if (item?.integrationId === id) {
        item.enableSSO = ssoVal;
      }
      return item;
    });
    setIntegrationPermission((prev) => ({ ...prev, ep2: newChangesArr }));
  };
  const addPc24PermissionChange = (event, newValue) => {
    let splitValue = newValue.split(':');
    let id = splitValue[0];
    let isActive = splitValue[1];
    if (isActive === 'true') {
      let ep2PrevArry = [...integrationPermission?.pc24];
      ep2PrevArry.push({
        integrationId: id,
        enableSSO: false
      });
      setIntegrationPermission((prev) => ({ ...prev, pc24: ep2PrevArry }));
    } else {
      let ep2PrevArry = [...integrationPermission?.pc24];
      let newArry = ep2PrevArry.filter((item) => item.integrationId !== id);
      setIntegrationPermission((prev) => ({ ...prev, pc24: newArry }));
    }
  };

  const addPc24SSOPermissionChange = (event, newValue) => {
    let splitValue = newValue.split(':');
    let id = splitValue[0];
    let isActive = splitValue[1];
    let ssoVal = isActive === 'true';

    let pc24PrevArry = [...integrationPermission?.pc24];
    let newChangesArr = pc24PrevArry.map((item) => {
      if (item?.integrationId === id) {
        item.enableSSO = ssoVal;
      }
      return item;
    });
    setIntegrationPermission((prev) => ({ ...prev, pc24: newChangesArr }));
  };

  const saveSettings = async () => {
    try {
      setSaveLoading(true);
      let sentData = {
        enableCompany: addCompanyPermission,
        enableInvitePartner: sendInvitePermission,
        enableImpersonation: accountSwitchPermission,
        enableWidget: widgetPermission,
        enableMassImport: massImportPermission,
        enableSSO: SSOPermission,
        ep2: integrationPermission?.ep2,
        pc24: integrationPermission?.pc24
      };
      let res = await updatePartnerSettings(router?.query?.id, sentData);
      if (res && res.success) {
        toast.success('Permission saved successfully');
      } else {
        toast.error('Failed to save permissions');
      }
    } catch (error) {
      console.log(error);
    } finally {
      setSaveLoading(false);
    }
  };

  return (
    <Box position={'relative'}>
      <Stack direction={'row'} justifyContent={'space-between'} mb={8}>
        <Typography as="h4" variant="h4" mb={5}>
          <Translations text="PERMISSIONS" />
        </Typography>
        <Box>
          <Button
            variant="contained"
            sx={{ minWidth: '150px' }}
            onClick={saveSettings}
            disabled={saveLoading}>
            <Translations text="COMMON.SAVE" /> {saveLoading && <CircularProgress size={15} />}
          </Button>
        </Box>
      </Stack>
      {/* <Divider my={4} /> */}
      <Box py={4}>
        <Stack direction={'column'} alignItems={'start'} justifyContent={'flex-start'} gap={3}>
          <Typography as="p" variant="label2">
            <Translations text="PARTNER.COMPANY_PERMISSIONS" />
          </Typography>
          <Box>
            {permissions ? (
              <ToggleButtonGroup
                size="small"
                value={addCompanyPermission}
                exclusive
                onChange={handleAlignment}
                aria-label="text addCompanyPermission">
                <ToggleButton
                  value={true}
                  aria-label="left aligned"
                  sx={
                    addCompanyPermission
                      ? {
                          padding: '3px 10px',
                          textTransform: 'initial',
                          background: '#1A83CB !important',
                          color: '#fff !important',
                          border: '1px solid rgb(34 34 34 / 37%)',
                          minWidth: '75px'
                        }
                      : {
                          padding: '3px 10px',
                          textTransform: 'initial',
                          border: '1px solid rgb(34 34 34 / 37%)',
                          minWidth: '75px'
                        }
                  }
                  // sx={{ textTransform: 'initial', minWidth: '75px', padding: '4px' }}
                >
                  <Translations text="COMMON.YES" />
                </ToggleButton>
                <ToggleButton
                  value={false}
                  aria-label="centered"
                  sx={
                    !addCompanyPermission
                      ? {
                          padding: '3px 10px',
                          textTransform: 'initial',
                          background: '#1A83CB !important',
                          color: '#fff !important',
                          border: '1px solid rgb(34 34 34 / 37%)',
                          minWidth: '75px'
                        }
                      : {
                          padding: '3px 10px',
                          textTransform: 'initial',
                          border: '1px solid rgb(34 34 34 / 37%)',
                          minWidth: '75px'
                        }
                  }
                  // sx={{ textTransform: 'initial', minWidth: '75px', padding: '4px' }}
                >
                  <Translations text="COMMON.NO" />
                </ToggleButton>
              </ToggleButtonGroup>
            ) : (
              <Skeleton animation width={150} height={60} />
            )}
          </Box>
        </Stack>
      </Box>
      {/* <Divider my={4} /> */}
      <Box py={4}>
        <Stack direction={'column'} alignItems={'start'} justifyContent={'flex-start'} gap={3}>
          <Typography as="p" variant="label2">
            <Translations text="PARTNER.PARTNER_INVITE_PERMISSION" />
          </Typography>
          <Box>
            {permissions ? (
              <ToggleButtonGroup
                size="small"
                value={sendInvitePermission}
                exclusive
                onChange={handleSendInvitePermission}
                aria-label="text sendInvitePermission">
                <ToggleButton
                  value={true}
                  aria-label="left aligned"
                  sx={
                    sendInvitePermission
                      ? {
                          padding: '3px 10px',
                          textTransform: 'initial',
                          background: '#1A83CB !important',
                          color: '#fff !important',
                          border: '1px solid rgb(34 34 34 / 37%)',
                          minWidth: '75px'
                        }
                      : {
                          padding: '3px 10px',
                          textTransform: 'initial',
                          border: '1px solid rgb(34 34 34 / 37%)',
                          minWidth: '75px'
                        }
                  }
                  // sx={{ textTransform: 'initial', minWidth: '75px', padding: '4px' }}
                >
                  <Translations text="COMMON.YES" />
                </ToggleButton>
                <ToggleButton
                  value={false}
                  aria-label="centered"
                  sx={
                    !sendInvitePermission
                      ? {
                          padding: '3px 10px',
                          textTransform: 'initial',
                          background: '#1A83CB !important',
                          color: '#fff !important',
                          border: '1px solid rgb(34 34 34 / 37%)',
                          minWidth: '75px'
                        }
                      : {
                          padding: '3px 10px',
                          textTransform: 'initial',
                          border: '1px solid rgb(34 34 34 / 37%)',
                          minWidth: '75px'
                        }
                  }
                  // sx={{ textTransform: 'initial', minWidth: '75px', padding: '4px' }}
                >
                  <Translations text="COMMON.NO" />
                </ToggleButton>
              </ToggleButtonGroup>
            ) : (
              <Skeleton animation width={150} height={60} />
            )}
          </Box>
        </Stack>
      </Box>
      <Divider my={4} />
      <Box py={4}>
        <Stack direction={'column'} alignItems={'start'} justifyContent={'flex-start'} gap={3}>
          <Typography as="p" variant="label2">
            <Translations text="PARTNER.PARTNER_SWITCH_ACCOIUNT_PERMISSION" />
          </Typography>
          <Box>
            {permissions ? (
              <ToggleButtonGroup
                size="small"
                value={accountSwitchPermission}
                exclusive
                onChange={handleAccountSwitchPermission}
                aria-label="text accountSwitchPermission">
                <ToggleButton
                  value={true}
                  aria-label="left aligned"
                  sx={
                    accountSwitchPermission
                      ? {
                          padding: '3px 10px',
                          textTransform: 'initial',
                          background: '#1A83CB !important',
                          color: '#fff !important',
                          border: '1px solid rgb(34 34 34 / 37%)',
                          minWidth: '75px'
                        }
                      : {
                          padding: '3px 10px',
                          textTransform: 'initial',
                          border: '1px solid rgb(34 34 34 / 37%)',
                          minWidth: '75px'
                        }
                  }
                  // sx={{ textTransform: 'initial', minWidth: '75px', padding: '4px' }}
                >
                  <Translations text="COMMON.YES" />
                </ToggleButton>
                <ToggleButton
                  value={false}
                  aria-label="centered"
                  sx={
                    !accountSwitchPermission
                      ? {
                          padding: '3px 10px',
                          textTransform: 'initial',
                          background: '#1A83CB !important',
                          color: '#fff !important',
                          border: '1px solid rgb(34 34 34 / 37%)',
                          minWidth: '75px'
                        }
                      : {
                          padding: '3px 10px',
                          textTransform: 'initial',
                          border: '1px solid rgb(34 34 34 / 37%)',
                          minWidth: '75px'
                        }
                  }
                  // sx={{ textTransform: 'initial', minWidth: '75px', padding: '4px' }}
                >
                  <Translations text="COMMON.NO" />
                </ToggleButton>
              </ToggleButtonGroup>
            ) : (
              <Skeleton animation width={150} height={60} />
            )}
          </Box>
        </Stack>
      </Box>
      <Box py={4}>
        <Stack direction={'column'} alignItems={'start'} justifyContent={'flex-start'} gap={3}>
          <Typography as="p" variant="label2">
            <Translations text="PARTNER.MASS_IMPORT_PERMISSION" />
          </Typography>
          <Box>
            {permissions ? (
              <ToggleButtonGroup
                size="small"
                value={massImportPermission}
                exclusive
                onChange={handleMassImportPermission}
                aria-label="text massImportPermission">
                <ToggleButton
                  value={true}
                  aria-label="left aligned"
                  sx={
                    massImportPermission
                      ? {
                          padding: '3px 10px',
                          textTransform: 'initial',
                          background: '#1A83CB !important',
                          color: '#fff !important',
                          border: '1px solid rgb(34 34 34 / 37%)',
                          minWidth: '75px'
                        }
                      : {
                          padding: '3px 10px',
                          textTransform: 'initial',
                          border: '1px solid rgb(34 34 34 / 37%)',
                          minWidth: '75px'
                        }
                  }
                  // sx={{ textTransform: 'initial', minWidth: '75px', padding: '4px' }}
                >
                  <Translations text="COMMON.YES" />
                </ToggleButton>
                <ToggleButton
                  value={false}
                  aria-label="centered"
                  sx={
                    !massImportPermission
                      ? {
                          padding: '3px 10px',
                          textTransform: 'initial',
                          background: '#1A83CB !important',
                          color: '#fff !important',
                          border: '1px solid rgb(34 34 34 / 37%)',
                          minWidth: '75px'
                        }
                      : {
                          padding: '3px 10px',
                          textTransform: 'initial',
                          border: '1px solid rgb(34 34 34 / 37%)',
                          minWidth: '75px'
                        }
                  }
                  // sx={{ textTransform: 'initial', minWidth: '75px', padding: '4px' }}
                >
                  <Translations text="COMMON.NO" />
                </ToggleButton>
              </ToggleButtonGroup>
            ) : (
              <Skeleton animation width={150} height={60} />
            )}
          </Box>
        </Stack>
      </Box>
      <Divider my={4} />

      <Box py={4}>
        {ep2List && Array.isArray(ep2List) && ep2List.length > 0 && (
          <Box my={5} component={Paper} p={6}>
            <Typography as="p" variant="label2">
              Europace integrations
            </Typography>
            <Box my={4}>
              {ep2List &&
                Array.isArray(ep2List) &&
                ep2List.map((ep2) => {
                  let isShared = integrationPermission?.ep2.find(
                    (item) => item.integrationId === ep2?._id
                  );
                  let value = isShared ? `${ep2?._id}:true` : `${ep2?._id}:false`;
                  let ssoValue = isShared
                    ? isShared?.enableSSO
                      ? `${ep2?._id}:true`
                      : `${ep2?._id}:false`
                    : `${ep2?._id}:false`;

                  return (
                    <Box component={Paper} key={`ep2_${ep2?._id}`}>
                      <Stack
                        padding="12px 18px"
                        direction={'row'}
                        gap={1}
                        my={4}
                        justifyContent={'space-between'}
                        alignItems={'center'}>
                        <Box>
                          <Typography as="p" variant="h6" fontWeight={400}>
                            {ep2?.settings?.label}
                          </Typography>
                        </Box>
                        <Box>
                          <ConditionButton
                            value={value}
                            onChange={addEp2PermissionChange}
                            id={ep2?._id}
                          />
                        </Box>
                      </Stack>
                      {isShared && (
                        <Stack
                          padding="12px 18px"
                          direction={'column'}
                          alignItems={'start'}
                          justifyContent={'flex-start'}
                          gap={3}>
                          <Typography as="p" variant="label2">
                            <Translations text="PARTNER.SSO_PERMISSION" />
                          </Typography>
                          <Box>
                            <ConditionButton
                              value={ssoValue}
                              onChange={addEp2SSOPermissionChange}
                              id={ep2?._id}
                            />
                          </Box>
                        </Stack>
                      )}
                    </Box>
                  );
                })}
            </Box>
          </Box>
        )}

        {pc24List && Array.isArray(pc24List) && pc24List.length > 0 && (
          <Box my={5} component={Paper} p={6}>
            <Typography as="p" variant="label2">
              Procheck24 integrations
            </Typography>
            <Box my={4}>
              {pc24List &&
                Array.isArray(pc24List) &&
                pc24List.map((pc24) => {
                  let isShared = integrationPermission?.pc24.find(
                    (item) => item.integrationId === pc24?._id
                  );
                  let value = isShared ? `${pc24?._id}:true` : `${pc24?._id}:false`;
                  let ssoValue = isShared
                    ? isShared?.enableSSO
                      ? `${pc24?._id}:true`
                      : `${pc24?._id}:false`
                    : `${pc24?._id}:false`;

                  return (
                    <Box component={Paper} key={`pc24${pc24?._id}`}>
                      <Stack
                        padding="12px 18px"
                        direction={'row'}
                        gap={1}
                        my={4}
                        justifyContent={'space-between'}
                        alignItems={'center'}>
                        <Box>
                          <Typography as="p" variant="h6" fontWeight={400}>
                            {pc24?.name}{' '}
                            <Typography as="span" variant="label4">
                              ({pc24?.value})
                            </Typography>
                          </Typography>
                        </Box>
                        <Box>
                          <ConditionButton
                            value={value}
                            onChange={addPc24PermissionChange}
                            id={pc24?._id}
                          />
                        </Box>
                      </Stack>
                      {isShared && (
                        <Stack
                          padding="12px 18px"
                          direction={'column'}
                          alignItems={'start'}
                          justifyContent={'flex-start'}
                          gap={3}>
                          <Typography as="p" variant="label2">
                            <Translations text="PARTNER.SSO_PERMISSION" />
                          </Typography>
                          <Box>
                            <ConditionButton
                              value={ssoValue}
                              onChange={addPc24SSOPermissionChange}
                              id={pc24?._id}
                            />
                          </Box>
                        </Stack>
                      )}
                    </Box>
                  );
                })}
            </Box>
          </Box>
        )}
      </Box>

      <Box sx={{}}>
        <Button
          variant="contained"
          sx={{ minWidth: '150px' }}
          onClick={saveSettings}
          disabled={saveLoading}>
          <Translations text="COMMON.SAVE" /> {saveLoading && <CircularProgress size={15} />}
        </Button>
      </Box>
    </Box>
  );
}

export default PartnerSettings;

const ConditionButton = ({ value, onChange, id }) => {
  return (
    <ToggleButtonGroup size="small" value={value} exclusive onChange={(e, v) => onChange(e, v)}>
      <ToggleButton
        value={`${id}:true`}
        aria-label="left aligned"
        sx={
          value === `${id}:true`
            ? {
                padding: '3px 10px',
                textTransform: 'initial',
                background: '#1A83CB !important',
                color: '#fff !important',
                border: '1px solid rgb(34 34 34 / 37%)',
                minWidth: '75px'
              }
            : {
                padding: '3px 10px',
                textTransform: 'initial',
                border: '1px solid rgb(34 34 34 / 37%)',
                minWidth: '75px'
              }
        }
        // sx={{ textTransform: 'initial', minWidth: '75px', padding: '4px' }}
      >
        <Translations text="COMMON.YES" />
      </ToggleButton>
      <ToggleButton
        value={`${id}:false`}
        aria-label="centered"
        sx={
          value === `${id}:false`
            ? {
                padding: '3px 10px',
                textTransform: 'initial',
                background: '#1A83CB !important',
                color: '#fff !important',
                border: '1px solid rgb(34 34 34 / 37%)',
                minWidth: '75px'
              }
            : {
                padding: '3px 10px',
                textTransform: 'initial',
                border: '1px solid rgb(34 34 34 / 37%)',
                minWidth: '75px'
              }
        }
        // sx={{ textTransform: 'initial', minWidth: '75px', padding: '4px' }}
      >
        <Translations text="COMMON.NO" />
      </ToggleButton>
    </ToggleButtonGroup>
  );
};
