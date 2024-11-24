import React from 'react';
import {
  Typography,
  IconButton,
  Stack,
  Box,
  FormControl,
  RadioGroup,
  FormControlLabel,
  Radio,
  Tooltip,
  TextField,
  Button
} from '@mui/material';
// import { TextField } from '@/@core/components/styledComponents';
import { Icon } from '@iconify/react';
import { useAuth } from '@/hooks/useAuth';
import { serverDateFormat } from '@/utils/hepler';
import Translations from '@/layouts/components/Translations';
import moment from 'moment';

function ChildrenForm({ formik }) {
  const { applicantData, importData } = useAuth();
  let item = {};

  const setChildValue = () => {};
  return (
    <form onSubmit={formik.handleSubmit}>
      
      <Box mb={4}>
        <WithToolTip
          label={<Translations text="HOUSEHOLD.NAME" />}
          action={setChildValue}
          data={item?.thirdPartyData?.name}
          isDifferent={item.isDifferent && formik.values?.name !== item?.thirdPartyData?.name}
          name="name"
        />

        <TextField
          size="small"
          fullWidth
          type="text"
          className={`border_0 c_input w-100 ${
            item.isDifferent && item?.name !== item?.thirdPartyData?.name ? 'diffrence' : ''
          }`}
          name="name"
          value={formik.values?.name}
          onChange={formik.handleChange}
          error={formik.touched.name && Boolean(formik.errors.name)}
          helperText={formik.touched.name && formik.errors.name}
        />
      </Box>
      <Box mb={4}>
        <WithToolTip
          label={<Translations text="HOUSEHOLD.DOB" />}
          action={setChildValue}
          data={formik.values.dateOfBirth}
          isDifferent={false}
          name="dateOfBirth"
        />

        <TextField
          size="small"
          fullWidth
          type="date"
          className={`border_0 c_input w-100 ${
            item.isDifferent && item?.dateOfBirth !== item?.thirdPartyData?.dateOfBirth
              ? 'diffrence'
              : ''
          }`}
          name="dateOfBirth"
          value={serverDateFormat(formik.values?.dateOfBirth)}
          onChange={formik.handleChange}
          inputProps={{
            max: moment().format('YYYY-MM-DD')
          }}
        />
      </Box>
      <Box mb={4}>
        <WithToolTip
          label={<Translations text="HOUSEHOLD.CILD_BENIFIT" />}
          action={setChildValue}
          data={formik.values.childBenefit}
          isDifferent={false}
          name="childBenefit"
        />

        <FormControl fullWidth>
          <RadioGroup
            row
            aria-labelledby="demo-row-radio-buttons-group-label"
            name={`childBenefit`}
            className={`${
              item.isDifferent && item?.childBenefit !== item?.thirdPartyData?.childBenefit
                ? 'diffrence'
                : ''
            }`}
            value={formik.values?.childBenefit || false}
            onChange={formik.handleChange}>
            <FormControlLabel
              sx={{ fontSize: '14px' }}
              value={false}
              control={<Radio />}
              label={<Translations text="COMMON.NO" />}
            />
            <FormControlLabel
              sx={{ fontSize: '14px' }}
              value={true}
              control={<Radio />}
              label={<Translations text="COMMON.YES" />}
            />
          </RadioGroup>
        </FormControl>
      </Box>
      <Box mb={4}>
        <WithToolTip
          label={<Translations text="HOUSEHOLD.MAINTENAINCE_INCOME" />}
          action={setChildValue}
          data={formik.values?.maintenance}
          isDifferent={false}
          name="ismaintenance"
        />

        <FormControl fullWidth>
          <RadioGroup
            row
            aria-labelledby="demo-row-radio-buttons-group-label"
            className={`${
              item.isDifferent && item?.maintenance !== item?.thirdPartyData?.maintenance
                ? 'diffrence'
                : ''
            }`}
            name={`ismaintenance`}
            value={formik.values?.ismaintenance || formik.values?.maintenance || false}
            onChange={formik.handleChange}>
            <FormControlLabel
              sx={{ fontSize: '14px' }}
              // checked={formik.values.ismaintenance === false ? true : false}
              value={false}
              defaultChecked
              control={<Radio />}
              label={<Translations text="COMMON.NO_S" />}
            />
            <FormControlLabel
              sx={{ fontSize: '14px' }}
              checked={
                formik.values?.maintenance || formik.values?.ismaintenance === 'true' ? true : false
              }
              value={true}
              control={<Radio />}
              label={<Translations text="COMMON.YES" />}
            />
          </RadioGroup>
        </FormControl>
      </Box>

      {(formik.values.ismaintenance === 'true' || formik.values?.maintenance) && (
        <Box mb={4}>
          <WithToolTip
            label={<Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT" />}
            action={setChildValue}
            data={formik.values?.maintenance}
            isDifferent={false}
            name="maintenance"
          />

          <TextField
            size="small"
            fullWidth
            type="number"
            className={`border_0 c_input ${
              item.isDifferent && item?.maintenance !== item?.thirdPartyData?.maintenance
                ? 'diffrence'
                : ''
            }`}
            name="maintenance"
            value={item?.maintenance}
            onChange={formik.handleChange}
          />
        </Box>
      )}
      <Box mb={4}>
        <WithToolTip
          label={<Translations text="HOUSEHOLD.CHILD_ALLOWNACE" />}
          action={setChildValue}
          data={formik.values?.referenceId}
          isDifferent={false}
          name="referenceId"
        />

        <FormControl fullWidth>
          <RadioGroup
            row
            aria-labelledby="demo-row-radio-buttons-group-label"
            className={` ${
              item.isDifferent && item?.referenceId !== item?.thirdPartyData?.referenceId
                ? 'diffrence'
                : ''
            }`}
            name={`referenceId`}
            value={formik.values?.referenceId || false}
            onChange={formik.handleChange}>
            <FormControlLabel
              sx={{ fontSize: '14px' }}
              value={false}
              control={<Radio />}
              label={<Translations text="COMMON.NO_S" />}
            />
            <FormControlLabel
              sx={{ fontSize: '14px' }}
              value={applicantData.households?.['0'].applicants?.firstApplicant?.referenceId}
              control={<Radio />}
              label={<Translations text="APPLICANT1" />}
            />

            <FormControlLabel
              sx={{ fontSize: '14px' }}
              value={applicantData.households?.['0'].applicants?.secondApplicant?.referenceId}
              control={<Radio />}
              label={<Translations text="APPLICANT2" />}
            />
          </RadioGroup>
        </FormControl>
      </Box>
      <Box mt={5} textAlign="right">
        <Button variant="contained" type="submit">
          <Translations text="COMMON.SAVE" />
        </Button>
      </Box>
    </form>
  );
}

export default ChildrenForm;

const WithToolTip = ({ action, data, name, isDifferent, label, index }) => {
  const { applicantData, importData } = useAuth();
  return (
    <>
      {isDifferent ? (
        <Tooltip
          title={
            <Stack direction="row" gap={2} alignItems="center">
              <Typography as="p" color="common.white" variant="label4">
                Unterschied:{' '}
                {name === 'referenceId'
                  ? applicantData?.households?.['0']?.applicants?.firstApplicant?.referenceId ===
                    data
                    ? 'Antragsteller 1'
                    : applicantData?.households?.['0']?.applicants?.secondApplicant?.referenceId ===
                        data
                      ? 'Antragsteller 2'
                      : ''
                  : data}
              </Typography>
              {name === 'ismaintenance' ? (
                <IconButton size="small" onClick={() => action(true, index, name)}>
                  <Icon icon="icon-park-outline:switch" color="#fff" />
                </IconButton>
              ) : (
                <IconButton size="small" onClick={() => action(data, index, name)}>
                  <Icon icon="icon-park-outline:switch" color="#fff" />
                </IconButton>
              )}
            </Stack>
          }
          arrow
          placement="top">
          <Stack direction="row" alignItems={'center'} gap={2}>
            <Typography
              as="label"
              variant="label1"
              mb={1}
              style={{
                color: '#f00'
              }}>
              <Typography as="p" variant="label1" mb={2}>
                {label}
              </Typography>
            </Typography>
            <Icon icon="ic:sharp-info" color="#f00" />
          </Stack>
        </Tooltip>
      ) : (
        <>
          <Typography as="p" variant="label1" mb={2}>
            {label}
          </Typography>
        </>
      )}
    </>
  );
};
