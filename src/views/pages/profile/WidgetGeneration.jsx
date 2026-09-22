import configs from '@/configs/config';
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
import { useRouter } from 'next/router';
import React, { useEffect, useRef, useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import Translations from '@/layouts/components/Translations';
const widgets = [
  {
    id: 1,
    name: 'Hauskauf',
    label: <Translations text="ACTIVELIST.OVERVIEW.WIDGETS.HOUSE_PURCHASE" />,
    type: 'LEAD'
  },
  {
    id: 2,
    name: 'Neubau',
    label: <Translations text="ACTIVELIST.OVERVIEW.WIDGETS.NEW_CONSTRUCTION" />,
    type: 'LEAD'
  },
  {
    id: 3,
    name: 'Umschuldung',
    label: <Translations text="ACTIVELIST.OVERVIEW.WIDGETS.REFINANCING" />,
    type: 'LEAD'
  },
  {
    id: 4,
    name: 'BaufiSmart',
    label: <Translations text="ACTIVELIST.OVERVIEW.WIDGETS.BAUFISMART" />,
    type: 'LEAD'
  },
  {
    id: 5,
    name: 'Project',
    label: <Translations text="ACTIVELIST.OVERVIEW.WIDGETS.SELF_DISCLOSURE" />,
    type: 'LEAD'
  },
  {
    id: 6,
    name: 'EasyKredit',
    label: 'EasyKredit',
    type: 'LEAD'
  }
];

function WidgetGeneration() {
  const scriptRef = useRef(null);
  const [saveLoading, setSaveLoading] = useState({});
  const [statusLoading, setStatusLoading] = useState({});
  const [script, setScript] = useState({});
  const [reload, setReload] = useState(false);
  const [sourceCodeFor, setSourceCodeFor] = useState('html');
  const route = useRouter();
  const { id } = route?.query;
  useEffect(() => {
    widgets.map((item) => setSaveLoading((prev) => ({ ...prev, [item.name]: false })));
  }, []);

  const generateWidget = async (item) => {
    try {
      setSaveLoading((prev) => ({ ...prev, [item.name]: true }));
      let res = await getWidgetScript(id, { name: item?.name });
      if (res && res?.success) {
        let k = item.name;
        setScript((prev) => ({ ...prev, [k]: res?.data }));
        setReload((prev) => !prev);
      } else {
        toast.error('Failed to generate widget');
      }
    } catch (error) {
      if (error.code === 'ERR_NETWORK') {
        alert('Network issue. Please check your connection.');
      } else {
        console.error(error);
      }
    } finally {
      setSaveLoading((prev) => ({ ...prev, [item.name]: false }));
    }
  };
  const reGenerateWidget = async (item) => {
    try {
      setSaveLoading((prev) => ({ ...prev, [item.name]: true }));
      let res = await getWidgetScript(id, { name: item?.name, wid: item?.wid });
      if (res && res?.success) {
        let k = item.name;
        setScript((prev) => ({ ...prev, [k]: res?.data }));
        setReload((prev) => !prev);
      } else {
        toast.error('Failed to generate widget');
      }
    } catch (error) {
      if (error.code === 'ERR_NETWORK') {
        alert('Network issue. Please check your connection.');
      } else {
        console.error(error);
      }
    } finally {
      setSaveLoading((prev) => ({ ...prev, [item.name]: false }));
    }
  };

  const changeWidgetStatus = async (item, status) => {
    try {
      setStatusLoading((prev) => ({ ...prev, [item.name]: true }));
      let res = await updateWidgetStatus(item?.wid);
      if (res && res.success) {
        setScript((prev) => ({ ...prev, [item.name]: { ...prev[item.name], status: status } }));
      } else {
        toast.error('Failed to update');
      }
    } catch (error) {
      console.log(error);
    }
  };

  const fetchWidgets = async () => {
    try {
      let res = await getWidget(id);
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
  }, [reload]);
  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Copied!');
    } catch (err) {
      toast.error('Failed to copy');
    }
  };

  const generateProjectUrl = (key) => {
    const data = script?.[key] || {};
    let url = `${configs.publicURL}/customer/application/${data.wid}`;
    return url;
  };
  const generateEasyCreditUrl = (key) => {
    const data = script?.[key] || {};
    let url = `${configs.publicURL}/customer/easycredit/${data.wid}`;
    return url;
  };

  const generatedScripts = (key) => {
    const data = script?.[key] || {};

    const settings = {
      wid: data.wid || '',
      c: data.companyId || '',
      key: data.apiKey || '',
      vj: Number(data.version) || 1
    };

    const host = data.host || '';

    if (!host) {
      console.warn('EasyFin: host is missing');
    }

    return `
<script>
(function (w, d, v) {
  w._easyWidgetSettings = ${JSON.stringify(settings, null, 2)};

  var currentScript =
    d.currentScript ||
    (function () {
      var scripts = d.getElementsByTagName("script");
      return scripts[scripts.length - 1];
    })();

  var s = d.createElement("script");
  s.async = true;
  s.src = v + ".js?v=" + w._easyWidgetSettings.vj;

  if (currentScript && currentScript.parentNode) {
    currentScript.parentNode.insertBefore(s, currentScript.nextSibling);
  }
})(window, document, ${JSON.stringify(host + '/embed')});
</script>
`.trim();
  };

  const generateForReact = (key) => {
    let data = script[key];
    const reactCode = `
    <script
  dangerouslySetInnerHTML={{
    __html: (function (w, d, v) {
      w._easyWidgetSettings = {
        wid: ${data?.wid || '""'},
          c:${data?.companyId || '""'},
          key: ${data?.apiKey || '""'},
          vj: ${data?.version || '""'}
      };

      // find the current script tag
      var currentScript =
        d.currentScript ||
        (function () {
          var scripts = d.getElementsByTagName('script');
          return scripts[scripts.length - 1];
        })();

      // create new script
      var s = d.createElement('script');
      s.async = true;
      s.src = v + '.js?v=' + w._easyWidgetSettings.vj;

      // insert right after the current script
      if (currentScript && currentScript.parentNode) {
        currentScript.parentNode.insertBefore(s, currentScript.nextSibling);
      }
    })(window, document, ${data?.host}/embed);
  
  }}
/>
    `;

    return reactCode;
  };

  const handleOpenUrl = (url) => {
    const ua = navigator.userAgent;
    const isSafari = /^((?!chrome|crios|fxios|edgios|android).)*safari/i.test(ua);

    if (isSafari) {
      // Safari → open same tab (popup blockers are strict)
      window.location.replace(url);
    } else {
      // Others → open in new tab
      window.open(url, '_blank');
    }
  };
  const generateUrl = (key) => {
    let data = script[key];
    let url = `${data?.host}/widget?wid=${data?.wid}&key=${data?.apiKey}&c=${data.companyId}`;
    return url;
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
              <Stack
                direction={'row'}
                gap={2}
                justifyContent={'space-between'}
                alignItems={'center'}>
                <Typography as="p" variant="label1">
                  {item?.label}
                </Typography>
                {script[item.name] && script[item.name]?.status ? (
                  <Stack direction="row" gap={2} flexWrap={'wrap'}>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() =>
                        handleOpenUrl(
                          item?.id === 5
                            ? generateProjectUrl(item.name)
                            : item?.id === 6
                              ? generateEasyCreditUrl(item?.name)
                              : generateUrl(item.name)
                        )
                      }>
                      Open URL
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() =>
                        handleCopy(
                          item?.id === 5
                            ? generateProjectUrl(item.name)
                            : item?.id === 6
                              ? generateEasyCreditUrl(item?.name)
                              : generateUrl(item.name)
                        )
                      }>
                      Copy URL
                    </Button>
                    {item?.id !== 5 && item?.id !== 6 && (
                      <>
                        <Button
                          size="small"
                          variant="outlined"
                          color="error"
                          onClick={() =>
                            changeWidgetStatus({ ...item, ...script[item.name] }, false)
                          }
                          disabled={statusLoading[index]}>
                          De-activate {statusLoading[index + 1] && <CircularProgress size={15} />}
                        </Button>
                        <Button
                          size="small"
                          variant="contained"
                          onClick={() => reGenerateWidget({ ...item, ...script[item.name] })}
                          disabled={saveLoading[index]}>
                          Re-generate {saveLoading[index + 1] && <CircularProgress size={15} />}
                        </Button>
                      </>
                    )}
                  </Stack>
                ) : script[item.name] && script[item.name]?.status === false ? (
                  <Button
                    size="small"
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
                )}
              </Stack>
              {script[item.name] && (
                <>
                  <Divider sx={{ marginBlock: '1.5rem' }} />
                  <Stack direction={'row'} justifyContent={'space-between'} alignItems={'center'}>
                    <Box
                      sx={{
                        background: '#f6f6f6',
                        padding: '1rem',
                        borderRadius: '4px',
                        width: '100%'
                      }}>
                      <Stack direction="row" gap={2} mb={2}></Stack>
                      {item?.id === 5 ? (
                        <code ref={scriptRef}>
                          {sourceCodeFor === 'html' && generateProjectUrl(item.name)}
                        </code>
                      ) : item?.id === 6 ? (
                        <code ref={scriptRef}>
                          {sourceCodeFor === 'html' && generateEasyCreditUrl(item.name)}
                        </code>
                      ) : (
                        <code ref={scriptRef}>
                          {sourceCodeFor === 'html' && generatedScripts(item.name)}
                        </code>
                      )}
                    </Box>
                    <Box>
                      <Tooltip title="Click to copy" placement="top">
                        <IconButton
                          onClick={() =>
                            handleCopy(
                              sourceCodeFor === 'html'
                                ? item?.id === 5
                                  ? generateProjectUrl(item.name)
                                  : item?.id === 6
                                    ? generateEasyCreditUrl(item.name)
                                    : generatedScripts(item.name)
                                : generateForReact(item.name)
                            )
                          }>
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

export default WidgetGeneration;
