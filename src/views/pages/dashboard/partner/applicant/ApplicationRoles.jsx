import Translations from '@/layouts/components/Translations';
import { partnerAllActiveApi } from '@/services/api/private';
import LocalServices from '@/services/LocalServices';
import { colorCode } from '@/utils/hepler';
import { LoanAppStagesEnum } from '@/utils/LoanAppEnums';
import { UserRoleEnum } from '@/utils/userRoleEnum';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import ApplicationRoleChange from '@/views/components/forms/ApplicationRoleChange';
import ReAssignAgent from '@/views/components/forms/ReAssignAgent';
import ModalHeader from '@/views/components/molecules/ModalHeader';
import SideBarHeader from '@/views/components/SideBarHeader';
import { Icon } from '@iconify/react';
import {
  Box,
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Stack,
  Table,
  TableCell,
  TableRow,
  Typography,
  TableContainer,
  IconButton,
  Skeleton,
  Card,
  Grid
} from '@mui/material';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

function ApplicationRoles({ loanAppId, data, setLoanBasicInfo, setReload }) {
  let { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [advisorOpen, setAdvisorOpen] = useState(false);
  const [roleOpen, setRoleOpen] = useState(false);
  const [roleTileOpen, setRoleTitletOpen] = useState('');
  const [expanded, setExpanded] = React.useState('panel1');
  const [partners, setPartners] = useState([]);
  const [copied, setCopied] = useState(false);
  const [activeRoleChange, setActiveRoleChange] = useState(null);
  const handleChange = (panel) => (event, isExpanded) => {
    setExpanded(isExpanded ? panel : false);
  };
  // const [activePartner,setActivePartner] = useState({

  // })

  const getAllPartners = async () => {
    try {
      let res = await partnerAllActiveApi();
      if (res && res.success) {
        setPartners(res.data.partners || []);
      } else {
        toast.error('Es konnten nicht alle Partner abgerufen werden');
      }
    } catch (error) {
      toast.error(error);
      console.log('CATCH ERROR ALL PARTNER', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = (role) => {
    setActiveRoleChange(role);
    if (role === 'EDITOR') {
      let title = t('APPLICANT_FORM.EDITOR');
      setRoleTitletOpen(title);
    }
    if (role === 'TIPGIVER') {
      let title = t('APPLICANT_FORM.TIPGIVER');
      setRoleTitletOpen(title);
    }
    setRoleOpen(true);
  };

  const handleRoleModalClose = () => {
    setActiveRoleChange(null);
    setRoleOpen(false);
  };

  useEffect(() => {
    getAllPartners();
  }, []);

  return (
    <>
      <Box>
        <Box mb={2} py={2} px={2} component={Card}>
          <Stack direction={'row'} alignItems={'center'} gap={2} flexWrap={'wrap'}>
            <Box>
              <Typography
                variant="label2"
                as="p"
                sx={{
                  // wordBreak: 'break-word',
                  // overflowWrap: 'break-word',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}>
                <Translations text="APPLICANT_FORM.ADVISOR" />
              </Typography>
            </Box>
            <Box>
              <Typography>:</Typography>
            </Box>
            <Box>
              {data?.advisorId?._id === LocalServices.getServices('user')?.roleId ? (
                <Link
                  href={`/profile`}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ '&:hover': { textDecoration: 'underline' } }}>
                  <Typography as="p" variant="label2" color="primary">
                    {data?.advisor || <Skeleton animation height={15} width={90} />}
                  </Typography>
                </Link>
              ) : (
                <Link
                  href={`/partner/${data?.advisorId}/details`}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ '&:hover': { textDecoration: 'underline' } }}>
                  <Typography as="p" variant="label2" color="primary">
                    {data?.advisor || <Skeleton animation height={15} width={90} />}
                  </Typography>
                </Link>
              )}
            </Box>
            {(data?.advisorId?._id === LocalServices.getServices('user')?.roleId ||
              LocalServices.getServices('user')?.role === 'OWNER') && (
              <Box>
                <IconButton size="small" onClick={() => setAdvisorOpen(true)}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={15}
                    height={15}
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
              </Box>
            )}
          </Stack>
        </Box>
        <Box mb={2} py={2} px={2} component={Card}>
          <Stack direction={'row'} alignItems={'center'} gap={2} flexWrap={'wrap'}>
            <Box>
              <Typography variant="label2" as="p">
                <Translations text="APPLICANT_FORM.EDITOR" />
              </Typography>
            </Box>
            <Box>
              <Typography>:</Typography>
            </Box>
            <Box>
              {data?.editorId === LocalServices.getServices('user')?.roleId ? (
                <Link
                  href={`/profile`}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ '&:hover': { textDecoration: 'underline' } }}>
                  <Typography as="p" variant="label2" color="primary">
                    {data?.editor === undefined ? (
                      <Skeleton animation="wave" height={15} width={60} />
                    ) : data.editor ? (
                      data.editor
                    ) : (
                      <Typography
                        as="p"
                        variant="label4"
                        sx={{ cursor: 'pointer' }}
                        onClick={() => handleRoleChange('EDITOR')}>
                        <Translations text="COMMON.ADD" />
                      </Typography>
                    )}
                  </Typography>
                </Link>
              ) : (
                <Link
                  href={`/partner/${data?.editorId}/details`}
                  target="data?.editor_blank"
                  rel="noopener noreferrer"
                  sx={{ '&:hover': { textDecoration: 'underline' } }}>
                  <Typography as="p" variant="label2" color="primary">
                    {data?.editor === undefined ? (
                      <Skeleton animation="wave" height={15} width={60} />
                    ) : data.editor ? (
                      data.editor
                    ) : (
                      <Typography
                        as="p"
                        variant="label4"
                        sx={{ cursor: 'pointer' }}
                        onClick={() => handleRoleChange('EDITOR')}>
                        <Translations text="COMMON.ADD" />
                      </Typography>
                    )}
                  </Typography>
                </Link>
              )}
            </Box>
            {(data?.advisorId?._id === LocalServices.getServices('user')?.roleId ||
              LocalServices.getServices('user')?.role === 'OWNER') && (
              <Box>
                <IconButton size="small" onClick={() => handleRoleChange('EDITOR')}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={15}
                    height={15}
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
              </Box>
            )}
          </Stack>
        </Box>
        <Box mb={2} py={2} px={2} component={Card}>
          <Stack direction={'row'} alignItems={'center'} gap={2} flexWrap={'wrap'}>
            <Box>
              <Typography variant="label2" as="p">
                <Translations text="APPLICANT_FORM.TIPGIVER" />
              </Typography>
            </Box>
            <Box>
              <Typography>:</Typography>
            </Box>
            <Box>
              {data?.tipgiverId === LocalServices.getServices('user')?.roleId ? (
                <>
                  {data?.tipgiver === undefined ? (
                    <Skeleton animation="wave" height={15} width={60} />
                  ) : data?.tipgiver ? (
                    <Link
                      href={`/profile`}
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{ '&:hover': { textDecoration: 'underline' } }}>
                      <Typography as="p" variant="label2" color="primary">
                        {data?.tipgiver}
                      </Typography>
                    </Link>
                  ) : (
                    <Typography
                      as="p"
                      variant="label4"
                      sx={{ cursor: 'pointer' }}
                      onClick={() => handleRoleChange('TIPGIVER')}>
                      <Translations text="COMMON.ADD" />
                    </Typography>
                  )}
                </>
              ) : (
                <>
                  {data?.tipgiver === undefined ? (
                    <Skeleton animation="wave" height={15} width={60} />
                  ) : data?.tipgiver ? (
                    <Link
                      href={`/partner/${data?.tipgiverId}/details`}
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{ '&:hover': { textDecoration: 'underline' } }}>
                      <Typography as="p" variant="label2" color="primary">
                        {data?.tipgiver}
                      </Typography>
                    </Link>
                  ) : (
                    <Typography
                      as="p"
                      variant="label4"
                      sx={{ cursor: 'pointer' }}
                      onClick={() => handleRoleChange('TIPGIVER')}>
                      <Translations text="COMMON.ADD" />
                    </Typography>
                  )}
                </>
              )}
            </Box>
            {(data?.advisorId?._id === LocalServices.getServices('user')?.roleId ||
              LocalServices.getServices('user')?.role === 'OWNER') && (
              <Box>
                <IconButton size="small" onClick={() => handleRoleChange('TIPGIVER')}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={15}
                    height={15}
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
              </Box>
            )}
          </Stack>
        </Box>
      </Box>

      <MuiDrawer open={advisorOpen} onClose={() => setAdvisorOpen(false)}>
        <SideBarHeader title="Kundenbetreuer neu zuordnen" close={() => setAdvisorOpen(false)} />
        <ReAssignAgent
          application={{ id: loanAppId }}
          close={() => setAdvisorOpen(false)}
          reload={setReload}
          partners={partners}
        />
      </MuiDrawer>
      <MuiDrawer open={roleOpen} onClose={handleRoleModalClose}>
        <SideBarHeader title={`${roleTileOpen} neu zuordnen`} close={handleRoleModalClose} />
        <ApplicationRoleChange
          application={loanAppId}
          close={handleRoleModalClose}
          reload={setReload}
          partners={partners}
          role={activeRoleChange}
          title={roleTileOpen}
        />
      </MuiDrawer>
    </>
  );
}

export default ApplicationRoles;
