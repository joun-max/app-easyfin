import Translations from '@/layouts/components/Translations';
import { approveCompany, getCompanies } from '@/services/api/private';
import {
  Button,
  CircularProgress,
  FormControl,
  Select,
  Skeleton,
  Stack,
  Typography
} from '@mui/material';
import React, { useState, useEffect } from 'react';
import { toast, ToastContainer } from 'react-toastify';

function ApproveCompany({ close }) {
  const [companyLoading, setCompanyLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [companies, setCompanies] = useState([]);
  const [companySelected, setCompanySelected] = useState(null);
  const getCompany = async () => {
    try {
      let res = await getCompanies();
      if (res && res.success && Array.isArray(res.data) && res.data.length > 0) {
        setCompanies(res.data);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setCompanyLoading(false);
    }
  };

  const sendConfirmation = async () => {
    if (!companySelected) return false;
    try {
      let res = await approveCompany({ userId: companySelected });
      if (res && res.success) {
        toast.success('Company approved successfully');
      } else {
        toast.error('Failed to approve company');
      }
    } catch (error) {}
  };

  useEffect(() => {
    getCompany();
  }, []);

  if (companyLoading) {
    return (
      <Stack direction="column" gap={4}>
        <Skeleton width={'100%'} height={30} />
        <Stack direction="row" gap={4} justifyContent={'space-between'} alignItems={'center'}>
          <Skeleton width={'10%'} height={40} />
          <Skeleton width={'10%'} height={40} />
        </Stack>
      </Stack>
    );
  }

  return (
    <>
      <FormControl fullWidth>
        <Typography as="p" variant="label3">
          Company owner
        </Typography>
        <Select
          native
          size="small"
          value={companySelected}
          onChange={(e) => setCompanySelected(e.target.value)}>
          {companies.map((company) => {
            return (
              <option value={company?.userId?._id} key={company?.userId?._id}>
                {company?.userId?.firstName} {company?.userId?.lastName}
                <Typography as="span" fontSize={'12px'}>
                  ({company?.userId?.email})
                </Typography>
              </option>
            );
          })}
        </Select>
      </FormControl>

      <Stack direction="row" gap={4} justifyContent={'start'} alignItems={'center'} mt="1.5rem">
        <Button variant="outlined" onClick={close}>
          <Translations text="COMMON.CANCEL" />{' '}
          {saveLoading && <CircularProgress sx={{ marginLeft: '10px' }} size={15} />}
        </Button>
        <Button variant="contained" onClick={sendConfirmation}>
          <Translations text="COMMON.SAVE" />
        </Button>
      </Stack>
      <ToastContainer position="bottom-left" />
    </>
  );
}

export default ApproveCompany;
