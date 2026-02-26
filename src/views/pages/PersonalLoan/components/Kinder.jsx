import Translations from '@/layouts/components/Translations';
import MuiToggleButton from '@/views/components/atom/MuiToggleButton';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import ModalHeader from '@/views/components/molecules/ModalHeader';
import {
  Box,
  Button,
  Divider,
  FormControl,
  FormControlLabel,
  FormLabel,
  IconButton,
  InputAdornment,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import * as yup from 'yup';
import { useFormik } from 'formik';
import { childrenBelongTo } from '@/utils/LoanAppEnums';
import { EuroField } from '@/views/components/atom/Fields';
import configs from '@/configs/config';

function Kinder({ Mformik }) {
  const [openDrawer, setOpenDrawer] = React.useState(false);
  const [editChild, setEditChild] = useState(null);
  const [children, setChildren] = useState([]);
  const handleDrawerOpen = () => {
    setOpenDrawer(true);
  };

  let child = {
    name: '',
    childBenefit: '',
    childBenefitFor: '',
    isMaintaince: '',
    monthlyMaintenanceIncome: '',
    belongsToApplicant: ''
  };
  const schema = yup.object().shape({
    name: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />)
  });

  const formik = useFormik({
    initialValues: editChild || editChild === 0 ? children[editChild] : child,
    validationSchema: schema,
    onSubmit: (values) => {
      setChildren((prevState) => {
        if (editChild !== null && editChild !== undefined) {
          // Update the specific child
          return prevState.map((child, index) =>
            index === editChild ? { ...child, ...values } : child
          );
        } else {
          // Add a new child
          return [...prevState, values];
        }
      });

      handleDrawerClose();
    }
  });

  useEffect(() => {
    Mformik.setFieldValue('household.children', children);
  }, [children]);

  useEffect(() => {
    if (Mformik.values?.isSecondApplicant === false) {
      let childs = children.map((child, i) => {
        if (
          child?.belongsToApplicant === 'ANTRAGSTELLER_2' ||
          child?.belongsToApplicant === 'BEIDE'
        ) {
          child.belongsToApplicant = 'ANTRAGSTELLER_1';
        }
        return child;
      });

      setChildren(childs);
    }
  }, [Mformik.values?.isSecondApplicant]);

  useEffect(() => {
    if (Mformik.values?.household?.children && Array.isArray(Mformik.values?.household?.children)) {
      setChildren(Mformik.values?.household?.children);
    }
  }, []);

  const handleDrawerClose = () => {
    formik.resetForm();
    setEditChild(null);
    setOpenDrawer(false);
  };

  const handleEditChild = (i) => {
    setEditChild(i);
    let child = children[i];

    formik.setFieldValue('name', child?.name);
    formik.setFieldValue(
      'childBenefit',
      child?.childBenefit || child?.childBenefitFor ? true : false
    );
    formik.setFieldValue('childBenefitFor', child?.childBenefitFor);
    formik.setFieldValue(
      'isMaintaince',
      child?.isMaintaince || child?.monthlyMaintenanceIncome ? true : false
    );
    formik.setFieldValue('monthlyMaintenanceIncome', child?.monthlyMaintenanceIncome);
    formik.setFieldValue('belongsToApplicant', child?.belongsToApplicant);
    handleDrawerOpen();
  };

  const handleDeleteChild = (childIndex) => {
    setChildren((prevState) => prevState.filter((_, index) => index !== childIndex));
  };

  const noChildren = (childIndex) => {
    setChildren([]);
  };

  return (
    <>
      <Box sx={{ background: '#e9e9e9', p: 3 }}>
        <Typography variant="h6" mb={4}>
          <Translations text="EASYCREDIT.CHILDREN" />
        </Typography>
        <Typography mb={3}>
          <Translations text="EASYCREDIT.CHILDREN_IN_HOUSEHOLD" />
        </Typography>
        <Stack direction={'row'} gap={4}>
          <Box>
            <Button variant="contained" size="small" onClick={handleDrawerOpen}>
              <Translations text="EASYCREDIT.ADD_CHILD" />
            </Button>
          </Box>
          <Box>
            <Button variant="text" size="small" onClick={noChildren}>
              <Translations text="EASYCREDIT.NO_CHILDREN" />
            </Button>
          </Box>
        </Stack>
      </Box>
      <Box sx={{ background: '#f5f5f5', p: 3 }}>
        {children &&
          Array.isArray(children) &&
          children.length > 0 &&
          children.map((child, i) => {
            return (
              <>
                <Stack direction={'row'} gap={2} flexWrap={'wrap'} justifyContent={'space-between'}>
                  <Box>
                    <FormControl>
                      <FormLabel
                        className="form-label"
                        sx={{ fontWeight: '400 !important', mb: 2 }}>
                        <Translations text="EASYCREDIT.CHILD_NAME" />
                      </FormLabel>
                      <Typography as="p" variant="label1" mt={2}>
                        {child?.name}
                      </Typography>
                    </FormControl>
                  </Box>
                  <Box>
                    <FormControl>
                      <FormLabel
                        className="form-label"
                        sx={{ fontWeight: '400 !important', mb: 2 }}>
                        <Translations text="EASYCREDIT.CHILD_ALLOWANCE" />
                      </FormLabel>
                      <Typography as="p" variant="label1" mt={2}>
                        {child?.childBenefit || child?.childBenefitFor ? (
                          <Translations text="COMMON.YES" />
                        ) : (
                          <Translations text="COMMON.NO" />
                        )}
                      </Typography>
                    </FormControl>
                  </Box>
                  <Box>
                    <FormControl>
                      <FormLabel
                        className="form-label"
                        sx={{ fontWeight: '400 !important', mb: 2 }}>
                        <Translations text="EASYCREDIT.AMOUNT" />
                      </FormLabel>
                      <Typography as="p" variant="label1" mt={2}>
                        {child?.childBenefitFor
                          ? child?.childBenefitFor === 'ERSTES_ODER_ZWEITES_KIND'
                            ? '259 € (1./2. Kind)'
                            : child?.childBenefitFor === 'DRITTES_KIND'
                              ? '259 € (3. Kind)'
                              : child?.childBenefitFor === 'AB_VIERTEM_KIND'
                                ? '259 € (ab 4. Kind)'
                                : '-'
                          : '-'}
                      </Typography>
                    </FormControl>
                  </Box>
                  <Box>
                    <FormControl>
                      <FormLabel
                        className="form-label"
                        sx={{ fontWeight: '400 !important', mb: 2 }}>
                        <Translations text="EASYCREDIT.MAINTENANCE_INCOME" />
                      </FormLabel>
                      <Typography as="p" variant="label1" mt={2}>
                        {child?.isMaintaince || child?.monthlyMaintenanceIncome ? (
                          <Translations text="COMMON.YES" />
                        ) : (
                          <Translations text="COMMON.NO" />
                        )}
                      </Typography>
                    </FormControl>
                  </Box>
                  <Box>
                    <FormControl>
                      <FormLabel
                        className="form-label"
                        sx={{ fontWeight: '400 !important', mb: 2 }}>
                        <Translations text="EASYCREDIT.AMOUNT" />
                      </FormLabel>
                      <Typography as="p" variant="label1" mt={2}>
                        {child?.monthlyMaintenanceIncome}{' '}
                        {child?.monthlyMaintenanceIncome ? configs?.currency : '-'}
                      </Typography>
                    </FormControl>
                  </Box>
                  {Mformik.values?.isSecondApplicant && (
                    <Box>
                      <FormControl>
                        <FormLabel
                          className="form-label"
                          sx={{ fontWeight: '400 !important', mb: 2 }}>
                          <Translations text="EASYCREDIT.RIESTER_CHILD_ALLOWANCE" />
                        </FormLabel>
                        <Typography as="p" variant="label1" mt={2}>
                          {child?.belongsToApplicant === 'ANTRAGSTELLER_1'
                            ? 'Antragsteller 1'
                            : child?.belongsToApplicant === 'ANTRAGSTELLER_2'
                              ? 'Antragsteller 1'
                              : child?.belongsToApplicant === 'BEIDE'
                                ? 'Beide'
                                : '-'}
                        </Typography>
                      </FormControl>
                    </Box>
                  )}

                  <Box>
                    <Stack direction={'row'} gap={1}>
                      <Box>
                        <IconButton onClick={() => handleEditChild(i)}>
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
                      </Box>
                      <Box>
                        <IconButton onClick={() => handleDeleteChild(i)}>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width={18}
                            height={18}
                            viewBox="0 0 24 24">
                            <path
                              fill="none"
                              stroke="#f00"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"></path>
                          </svg>
                        </IconButton>
                      </Box>
                    </Stack>
                  </Box>
                </Stack>
                {children.length > 1 && children.length - 1 !== i && (
                  <Divider
                    sx={{ my: 3, borderColor: '#9e9e9e', borderRadius: '2px', borderWidth: '1px' }}
                  />
                )}
              </>
            );
          })}
      </Box>
      <MuiDrawer open={openDrawer} onClose={handleDrawerClose}>
        <ModalHeader title="Kinder" close={handleDrawerClose} />
        <KinderForm formik={formik} isSecondApplicant={Mformik.values?.isSecondApplicant} />
      </MuiDrawer>
    </>
  );
}

export default Kinder;

const KinderForm = ({ formik, isSecondApplicant }) => {
  return (
    <form onSubmit={formik.handleSubmit}>
      <FormControl fullWidth sx={{ marginBottom: 5 }}>
        <FormLabel className="form-label">
          <Translations text="EASYCREDIT.CHILD_NAME" />
        </FormLabel>
        <TextField
          fullWidth
          size="small"
          name="name"
          value={formik.values?.name}
          onChange={formik.handleChange}
        />
      </FormControl>
      <FormControl fullWidth sx={{ marginBottom: 5 }}>
        <FormLabel className="form-label" id="Kindergeld">
          <Translations text="EASYCREDIT.CHILD_ALLOWANCE" />
        </FormLabel>

        <RadioGroup
          row
          aria-labelledby="Kindergeld"
          name="childBenefit"
          value={formik.values?.childBenefit}
          onChange={(e) => formik.setFieldValue('childBenefit', e.target.value === 'true')}>
          <FormControlLabel
            value={true}
            control={<Radio />}
            label={<Translations text="COMMON.YES" />}
          />
          <FormControlLabel
            value={false}
            control={<Radio />}
            label={<Translations text="COMMON.NO" />}
          />
        </RadioGroup>
      </FormControl>

      {formik.values?.childBenefit && (
        <FormControl fullWidth sx={{ marginBottom: 5 }}>
          <FormLabel className="form-label" id="allowance">
            <Translations text="EASYCREDIT.AMOUNT" />
          </FormLabel>
          <Select
            fullWidth
            size="small"
            name="childBenefitFor"
            value={formik.values?.childBenefitFor}
            onChange={formik.handleChange}>
            <MenuItem value="ERSTES_ODER_ZWEITES_KIND">259 € (1./2. Kind)</MenuItem>
            <MenuItem value="DRITTES_KIND">259 € (3. Kind)</MenuItem>
            <MenuItem value="AB_VIERTEM_KIND">259 € (ab 4. Kind)</MenuItem>
          </Select>
        </FormControl>
      )}

      <FormControl fullWidth sx={{ marginBottom: 5 }}>
        <FormLabel className="form-label" id="maintainence">
          <Translations text="EASYCREDIT.MAINTENANCE_INCOME" />
        </FormLabel>
        <RadioGroup
          row
          aria-labelledby="maintainence"
          name="isMaintaince"
          value={formik.values?.isMaintaince}
          onChange={(e) => formik.setFieldValue('isMaintaince', e.target.value === 'true')}>
          <FormControlLabel
            value={true}
            control={<Radio />}
            label={<Translations text="COMMON.YES" />}
          />
          <FormControlLabel
            value={false}
            control={<Radio />}
            label={<Translations text="COMMON.NO" />}
          />
        </RadioGroup>
      </FormControl>

      {formik?.values?.isMaintaince && (
        <FormControl fullWidth sx={{ marginBottom: 5 }}>
          <FormLabel className="form-label" id="benifit">
            <Translations text="EASYCREDIT.AMOUNT" />
          </FormLabel>
          <TextField
            fullWidth
            placeholder="monatlich"
            size="small"
            name="monthlyMaintenanceIncome"
            value={formik.values?.monthlyMaintenanceIncome}
            onChange={formik.handleChange}
            InputProps={{
              endAdornment: <InputAdornment position="end">€</InputAdornment>
            }}
          />
        </FormControl>
      )}
      {isSecondApplicant && (
        <FormControl fullWidth sx={{ marginBottom: 5 }}>
          <FormLabel className="form-label" id="Antragsteller">
            <Translations text="EASYCREDIT.APPLICANT" />
          </FormLabel>
          <MuiToggleButton
            options={[
              { value: childrenBelongTo?.FIRST_APPLICANT?.value, label: '1' },
              { value: childrenBelongTo?.SECOND_APPLICANT?.value, label: '2' },
              { value: childrenBelongTo?.BOTH?.value, label: 'Beide' }
            ]}
            value={formik.values?.belongsToApplicant}
            onChange={(e) => formik.setFieldValue('belongsToApplicant', e)}
          />
        </FormControl>
      )}

      <Box mt={5}>
        <Button variant="contained" type="submit" disabled={formik.isSubmmiting}>
          <Translations text="COMMON.SAVE" />
        </Button>
      </Box>
    </form>
  );
};
