import { AclSubjectEnum } from '@/configs/acl';
import Translations from '@/layouts/components/Translations';
import {
  CreateEasyCreditLoanApi,
  CreateLoanApplicationApi,
  saveEasyCreditLoanApi,
  saveLoanApplicationApi
} from '@/services/api/private';
import { leadDetails } from '@/services/api/private/leads';
import { createNewCustomer } from '@/services/api/private/Customer';
import { leadEnum } from '@/utils/LoanAppEnums';
import Hauskauf from '@/views/pages/lead/Hauskauf';
import Neubau from '@/views/pages/lead/Neubau';
import Umschuldung from '@/views/pages/lead/Umschuldung';
import { Box, Button, Card, CardHeader, Grid, Stack, Typography } from '@mui/material';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import BaufiSmart from '@/views/pages/lead/BaufiSmart';
import ErrorBoundary from '@/services/ErrorBoundary';
import Project from '@/views/pages/lead/Project';
import EasyCredit from '@/views/pages/lead/EasyCredit';
import NoRecord from '@/images/NoRecord.jpg';
import Image from 'next/image';

const LeadDetails = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState({});
  const [details, setDetails] = useState(null);
  const route = useRouter();
  const { id } = route.query;

  const getDetails = async (leadId) => {
    try {
      let res = await leadDetails(leadId);
      if (res && res.success) {
        setDetails(res?.data);
      } else {
        if (res && !res.success && res?.data?.error?.code) {
          if (res?.data?.error?.code === 'INVALID_ID') {
            setError({ message: 'INVALID_ID' });
          }
          if (res?.data?.error?.code === 'NOT_FOUND') {
            setError({ message: 'NOT_FOUND' });
          }
          if (res?.data?.error?.code === 'PERMISSION_DENIED') {
            setError({ message: 'PERMISSION_DENIED' });
          }
        }
        if (res && !res.success && res?.response?.data?.error) {
          toast.error(res?.response?.data?.error?.message);
        } else {
          toast.error('Failed to fetch lead details');
        }
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setLoading(false);
    }
  };

  const convertCustomer = async (data, applicant) => {
    try {
      let res = await createNewCustomer({ ...data, leadId: id, key: applicant });
      if (res && res.success) {
        if (applicant === 1) {
          setDetails((prev) => ({ ...prev, customerId: res?.data?.customer?._id }));
        } else {
          setDetails((prev) => ({ ...prev, secondCustomerId: res?.data?.customer?._id }));
        }
        toast.success('Customer created successfully');
        return res;
      } else {
        if (res && !res.success && res?.response?.data?.error) {
          toast.error(res?.response?.data?.error?.message);
          return false;
        } else {
          toast.error('Failed to create customer');
          return false;
        }
      }
    } catch (error) {
      toast.error(error);
      return false;
    }
  };

  const addLoanapp = async (data, customerId, rawData = null) => {
    CreateLoanApplicationApi(customerId, data, id)
      .then(async (res) => {
        if (res && res.success) {
          console.log(res);
          let loanAppid = res?.data?.id;
          if (loanAppid && rawData) {
            let update = await saveLoanApplicationApi(loanAppid, rawData);
          }
          toast.success('Loan application created successfully', {
            position: toast.POSITION.BOTTOM_LEFT
          });
          return true;
        } else {
          return false;

          toast.error('Loan application creatation failed.', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        }
      })
      .catch(() => {
        return false;

        toast.error('somthing went wrong', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      });
  };

  const createEasyCreditApplication = (data, customerId, rawData = null) => {
    try {
      let sentData = {
        ...data,
        customerId: customerId,
        leadId: id
      };
      CreateEasyCreditLoanApi(sentData)
        .then(async (res) => {
          if (res && res?.success) {
            let loanAppid = res?.data?.id;
            if (loanAppid && rawData) {
              let update = await saveEasyCreditLoanApi(loanAppid, rawData);
              if (update && update.success) {
                toast.success('Loan application created successfully', {
                  position: toast.POSITION.BOTTOM_LEFT
                });
              }
            }
          } else {
            toast.error('Failed to creat loan application', {
              position: toast.POSITION.BOTTOM_LEFT
            });
          }
        })
        .catch((error) => {
          console.log(error);
          toast.error('Etwas ist schiefgelaufen.', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        });
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (id) {
      getDetails(id);
    }
  }, [id]);

  const handleBack = () => {
    if (window.history.length > 1) {
      route.back();
    } else {
      route.push('/leads');
    }
  };

  return (
    <>
      <Stack direction="row" justifyContent="start" gap={5} mb={5} flexWrap="wrap">
        <Box>
          <Typography as="h3" variant="h5">
            Lead details {details?.leadId ? `- ${details?.leadId}` : ''}
          </Typography>
        </Box>
        <Box ml="auto">
          <Button variant="outlined" onClick={handleBack} color="secondary">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width={22}
              height={22}
              style={{ marginRight: '8px' }}
              viewBox="0 0 512 512">
              <path
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={48}
                d="M244 400L100 256l144-144M120 256h292"></path>
            </svg>
            <Translations text="COMMON.BACK" />
          </Button>
        </Box>
      </Stack>

      {!loading && error?.message && (
        <Stack
          direction="column"
          justifyContent={'center'}
          alignItems={'center'}
          sx={{ height: '65vh' }}>
          <Box>
            <Image src={NoRecord} alt="no-record" width="200" height="200" />
          </Box>
          <Typography variant="h6" mb={2}>
            <Translations text="APPLICANT_FORM.INVALID_LEAD_PAGE" />
          </Typography>
          {error?.message === 'PERMISSION_DENIED' && (
            <Typography variant="h6">
              <Translations text="APPLICANT_FORM.PERMISSION_LEAD_ERROR" />
            </Typography>
          )}
        </Stack>
      )}

      {!loading && details && (
        <Box mb={10}>
          {details.type === leadEnum.HAUSKAUF && (
            <ErrorBoundary>
              <Hauskauf
                details={details}
                convertCustomer={convertCustomer}
                addLoanapp={addLoanapp}
              />
            </ErrorBoundary>
          )}
          {details.type === leadEnum.NEUBAU && (
            <ErrorBoundary>
              <Neubau details={details} convertCustomer={convertCustomer} addLoanapp={addLoanapp} />
            </ErrorBoundary>
          )}
          {details.type === leadEnum.UMSCHULDUNG && (
            <ErrorBoundary>
              <Umschuldung
                details={details}
                convertCustomer={convertCustomer}
                addLoanapp={addLoanapp}
              />
            </ErrorBoundary>
          )}
          {details.type === leadEnum.BAUFISMART && (
            <ErrorBoundary>
              <BaufiSmart
                details={details}
                convertCustomer={convertCustomer}
                addLoanapp={addLoanapp}
              />
            </ErrorBoundary>
          )}
          {details.type === leadEnum.PROJECT && (
            <ErrorBoundary>
              <Project
                details={details}
                convertCustomer={convertCustomer}
                addLoanapp={addLoanapp}
              />
            </ErrorBoundary>
          )}
          {details.type === leadEnum.EASYCREDIT && (
            <ErrorBoundary>
              <EasyCredit
                details={details}
                convertCustomer={convertCustomer}
                addLoanapp={createEasyCreditApplication}
              />
            </ErrorBoundary>
          )}
        </Box>
      )}
      <ToastContainer position="bottom-left" autoClose={5000} />
    </>
  );
};

LeadDetails.acl = { action: 'manage', subject: AclSubjectEnum.LEADS };

export default LeadDetails;
