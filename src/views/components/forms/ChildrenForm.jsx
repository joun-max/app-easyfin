import React from 'react';
import {
  Typography,
  IconButton,
  Stack,
  Box,
  FormControl,
  RadioGroup,
  FormControlLabel,
  Radio
} from '@mui/material';
import { CsTextFieldSM } from '@/@core/components/styledComponents';
import { Icon } from '@iconify/react';
import { useAuth } from '@/hooks/useAuth';
import { serverDateFormat } from '@/utils/hepler';
import Translations from '@/layouts/components/Translations';
import moment from 'moment';

function ChildrenForm({ item, setChildValue, i, removeChild }) {
  const { applicantData } = useAuth();

  return (
    <>
      <Stack direction="row" alignItems="center" gap={2} mt={0.5} mb={'12px'}>
        <Box flexBasis={'20%'}>
          <Typography as="label" variant="label4" mb={1}>
            <Translations text="HOUSEHOLD.NAME" />
          </Typography>
          <CsTextFieldSM
            type="text"
            className="border_0 c_input w-100"
            name="name"
            value={item.name}
            onChange={(e) => {
              setChildValue(e.target.value, i, 'name');
            }}
            error={Boolean(item?.error?.name)}
            helperText={Boolean(item?.error?.name) && item?.error?.name?.message}
          />
        </Box>
        <Box flexBasis={'13%'}>
          <Typography as="label" variant="label4" mb={1}>
            <Translations text="HOUSEHOLD.DOB" />
          </Typography>
          <CsTextFieldSM
            type="date"
            className="border_0 c_input w-100"
            name="dateOfBirth"
            value={serverDateFormat(item.dateOfBirth)}
            onChange={(e) => {
              setChildValue(e.target.value, i, 'dateOfBirth');
            }}
            inputProps={{
              max: moment().format('YYYY-MM-DD')
            }}
          />
        </Box>
        <Box flexBasis={'15%'}>
          <Typography as="label" variant="label4" mb={1}>
            <Translations text="HOUSEHOLD.CILD_BENIFIT" />
          </Typography>
          <FormControl fullWidth>
            <RadioGroup
              row
              aria-labelledby="demo-row-radio-buttons-group-label"
              name={`childBenefit`}
              value={item?.childBenefit || false}
              onChange={(e) => {
                setChildValue(e.target.value, i, 'childBenefit');
              }}>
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
        <Box flexBasis={'15%'}>
          <Typography as="label" variant="label4" mb={1}>
            <Translations text="HOUSEHOLD.MAINTENAINCE_INCOME" />
          </Typography>
          <FormControl fullWidth>
            <RadioGroup
              row
              aria-labelledby="demo-row-radio-buttons-group-label"
              name={`ismaintenance`}
              value={item.ismaintenance || item.maintenance || false}
              onChange={(e) => {
                setChildValue(e.target.value, i, 'ismaintenance');
              }}>
              <FormControlLabel
                sx={{ fontSize: '14px' }}
                // checked={item.ismaintenance === 'false'  ? true : false}
                value={false}
                defaultChecked
                control={<Radio />}
                label={<Translations text="COMMON.NO_S" />}
              />
              <FormControlLabel
                sx={{ fontSize: '14px' }}
                checked={item.maintenance || item.ismaintenance === 'true' ? true : false}
                value={true}
                control={<Radio />}
                label={<Translations text="COMMON.YES" />}
              />
            </RadioGroup>
          </FormControl>
        </Box>

        {(item.ismaintenance === 'true' || item.maintenance) && (
          <Box flexBasis={'10%'}>
            <Typography as="label" variant="label4" mb={1}>
              <Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT" />
            </Typography>
            <CsTextFieldSM
              type="number"
              className="border_0 c_input"
              name="maintenance"
              value={item.maintenance}
              onChange={(e) => {
                setChildValue(e.target.value, i, 'maintenance');
              }}
            />
          </Box>
        )}
        <Box flex={1} flexBasis={'18%'}>
          <Typography as="label" variant="label4" mb={1}>
            <Translations text="HOUSEHOLD.CHILD_ALLOWNACE" />
          </Typography>
          <FormControl fullWidth>
            <RadioGroup
              row
              aria-labelledby="demo-row-radio-buttons-group-label"
              name={`referenceId`}
              value={item?.referenceId || false}
              onChange={(e) => {
                setChildValue(e.target.value, i, 'referenceId');
              }}>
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

              {applicantData.households?.['0'].applicants?.secondApplicant?.referenceId && (
                <FormControlLabel
                  sx={{ fontSize: '14px' }}
                  value={applicantData.households?.['0'].applicants?.secondApplicant?.referenceId}
                  control={<Radio />}
                  label={<Translations text="APPLICANT2" />}
                />
              )}
            </RadioGroup>
          </FormControl>
        </Box>
        <Box flexBasis={'2%'}>
          <label className="f15w400 label_block">&nbsp;</label>
          <IconButton sx={{ padding: 0 }} onClick={() => removeChild(i)}>
            <Icon icon="carbon:trash-can" width={20} height={20} />
          </IconButton>
        </Box>
      </Stack>
    </>
  );
}

export default ChildrenForm;
