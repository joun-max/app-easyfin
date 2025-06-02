import Translations from '@/layouts/components/Translations';
import { createClearance, partnerActiveApi } from '@/services/api/private';
import {
  Box,
  Button,
  Checkbox,
  FormControl,
  FormControlLabel,
  FormGroup,
  FormHelperText,
  Select,
  Typography
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useRouter } from 'next/router';

const ClearanceAssign = () => {
  const [loading, setLoading] = useState(true);
  const [managementPartner, setManagementPartner] = useState([]);
  const router = useRouter();
  const { id } = router?.query;

  const getActiveList = () => {
    partnerActiveApi(1, undefined, { type: 'MANAGEMENT' }, 50)
      .then((res) => {
        if (res && res.success) {
          setManagementPartner((prevData) => [...res.data.partners.docs]);

          setLoading(false);
        } else {
          setLoading(false);

          toast.error('Failed to fetch data', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        }
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    getActiveList();
  }, []);

  const schema = yup.object().shape({
    assignTo: yup.string().required(<Translations text="ERRORS.REQUIRED_FIELD" />),
    sectionAssigned: yup
      .array()
      .of(yup.string())
      .min(1, <Translations text="ERRORS.REQUIRED_FIELD" />)
      .required(<Translations text="ERRORS.REQUIRED_FIELD" />)
  });

  const formik = useFormik({
    initialValues: {
      assignTo: '',
      sectionAssigned: [],
      roleIdAssigned: id
    },
    validationSchema: schema,
    onSubmit: (values) => {
      console.log(values);
      sendForClearance(values);
    }
  });

  const sendForClearance = async (values) => {
    try {
      let sentData = {
        managementPartnerId: values?.assignTo,
        sectionForApproval: values?.sectionAssigned
      };

      let res = await createClearance(values?.roleIdAssigned, sentData);
      if (res && res.success) {
        toast.success('Assigned');
      }
    } catch (error) {
      toast.error(error);
    }
  };

  const handleCheckboxChange = (value) => {
    const current = formik.values.sectionAssigned;
    const set = new Set(current);

    if (set.has(value)) {
      set.delete(value);
    } else {
      set.add(value);
    }

    formik.setFieldValue('sectionAssigned', Array.from(set));
  };

  return (
    <>
      <Typography as="h4" variant="h4" mb={8}>
        Clearance
      </Typography>

      <form onSubmit={formik.handleSubmit}>
        <FormControl
          sx={{ minWidth: '450px', marginBottom: '1.5rem' }}
          error={formik.touched.assignTo && Boolean(formik.errors.assignTo)}>
          <Typography as="p" variant="label1" fontWeight={500} mb={1}>
            Select management partner
          </Typography>
          <Select
            size="small"
            native
            name="assignTo"
            value={formik.values?.assignTo}
            onChange={formik.handleChange}>
            <option value="">
              <Translations text="COMMON.SELECT" />
            </option>
            {managementPartner.map((item) => {
              return (
                <option value={item._id} key={item?._id}>
                  {item?.name}
                </option>
              );
            })}
          </Select>
          <FormHelperText error>{formik.touched.assignTo && formik.errors.assignTo}</FormHelperText>
        </FormControl>

        <FormControl
          sx={{ minWidth: '450px', marginBottom: '1.5rem' }}
          error={formik.touched.sectionAssigned && Boolean(formik.errors.sectionAssigned)}>
          <Typography as="p" variant="label1" fontWeight={500} mb={1}>
            What need to be send for clearance?
          </Typography>

          <FormControlLabel
            control={
              <Checkbox
                name="sectionAssigned"
                onChange={() => handleCheckboxChange('OVERVIEW')}
                value="OVERVIEW"
              />
            }
            label="Overview"
          />
          <FormControlLabel
            control={
              <Checkbox
                name="sectionAssigned"
                onChange={() => handleCheckboxChange('DOCUMENT')}
                value="DOCUMENT"
              />
            }
            label="Dokumente"
          />
          <FormControlLabel
            control={
              <Checkbox
                name="sectionAssigned"
                onChange={() => handleCheckboxChange('COMPANY')}
                value="COMPANY"
              />
            }
            label="Unternehmen"
          />

          <FormHelperText error>
            {formik.touched.sectionAssigned && formik.errors.sectionAssigned}
          </FormHelperText>
        </FormControl>

        <Box>
          <Button variant="contained" type="submit">
            <Translations text="COMMON.SUBMIT" />
          </Button>
        </Box>
      </form>
    </>
  );
};

export default ClearanceAssign;
