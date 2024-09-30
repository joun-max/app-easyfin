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
  Tooltip
} from '@mui/material';
import { CsTextFieldSM } from '@/@core/components/styledComponents';
import { Icon } from '@iconify/react';
import { useAuth } from '@/hooks/useAuth';
import { serverDateFormat } from '@/utils/hepler';
import Translations from '@/layouts/components/Translations';
import moment from 'moment';

function ChildrenForm({ item, setChildValue, i, removeChild }) {
  const { applicantData, importData } = useAuth();

  return (
    <>
      <Stack
        direction="row"
        alignItems="center"
        gap={2}
        mt={0.5}
        mb={'12px'}
        className={item.isNew ? 'diffrence' : ''}>
        <Box flexBasis={'20%'}>
          <WithToolTip
            label={<Translations text="HOUSEHOLD.NAME" />}
            action={setChildValue}
            data={item?.thirdPartyData?.name}
            isDifferent={item.isDifferent && item?.name !== item?.thirdPartyData?.name}
            name="name"
            index={i}
          />

          <CsTextFieldSM
            type="text"
            className={`border_0 c_input w-100 ${
              item.isDifferent && item?.name !== item?.thirdPartyData?.name ? 'diffrence' : ''
            }`}
            name="name"
            value={item?.name}
            onChange={(e) => {
              setChildValue(e.target.value, i, 'name');
            }}
            error={Boolean(item?.error?.name)}
            helperText={Boolean(item?.error?.name) && item?.error?.name?.message}
          />
        </Box>
        <Box flexBasis={'13%'}>
          <WithToolTip
            label={<Translations text="HOUSEHOLD.DOB" />}
            action={setChildValue}
            data={item?.thirdPartyData?.dateOfBirth}
            isDifferent={
              item.isDifferent && item?.dateOfBirth !== item?.thirdPartyData?.dateOfBirth
            }
            name="dateOfBirth"
            index={i}
          />

          <CsTextFieldSM
            type="date"
            className={`border_0 c_input w-100 ${
              item.isDifferent && item?.dateOfBirth !== item?.thirdPartyData?.dateOfBirth
                ? 'diffrence'
                : ''
            }`}
            name="dateOfBirth"
            value={serverDateFormat(item?.dateOfBirth)}
            onChange={(e) => {
              setChildValue(e.target.value, i, 'dateOfBirth');
            }}
            inputProps={{
              max: moment().format('YYYY-MM-DD')
            }}
          />
        </Box>
        <Box flexBasis={'15%'}>
          <WithToolTip
            label={<Translations text="HOUSEHOLD.CILD_BENIFIT" />}
            action={setChildValue}
            data={item?.thirdPartyData?.childBenefit}
            isDifferent={
              item.isDifferent && item?.childBenefit !== item?.thirdPartyData?.childBenefit
            }
            name="childBenefit"
            index={i}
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
          <WithToolTip
            label={<Translations text="HOUSEHOLD.MAINTENAINCE_INCOME" />}
            action={setChildValue}
            data={item?.thirdPartyData?.maintenance}
            isDifferent={
              item.isDifferent && item?.maintenance !== item?.thirdPartyData?.maintenance
            }
            name="ismaintenance"
            index={i}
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
              value={item?.ismaintenance || item?.maintenance || false}
              onChange={(e) => {
                setChildValue(e.target.value, i, 'ismaintenance');
              }}>
              <FormControlLabel
                sx={{ fontSize: '14px' }}
                // checked={item.ismaintenance === false ? true : false}
                value={false}
                defaultChecked
                control={<Radio />}
                label={<Translations text="COMMON.NO_S" />}
              />
              <FormControlLabel
                sx={{ fontSize: '14px' }}
                checked={item?.maintenance || item?.ismaintenance === 'true' ? true : false}
                value={true}
                control={<Radio />}
                label={<Translations text="COMMON.YES" />}
              />
            </RadioGroup>
          </FormControl>
        </Box>

        {(item.ismaintenance === 'true' || item?.maintenance) && (
          <Box flexBasis={'10%'}>
            <WithToolTip
              label={<Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT" />}
              action={setChildValue}
              data={item?.thirdPartyData?.maintenance}
              isDifferent={
                item.isDifferent && item?.maintenance !== item?.thirdPartyData?.maintenance
              }
              name="maintenance"
              index={i}
            />
            <Typography as="label" variant="label4" mb={1}>
              <Translations text="HOUSEHOLD.FORM_FIELDS.AMOUNT" />
            </Typography>
            <CsTextFieldSM
              type="number"
              className={`border_0 c_input ${
                item.isDifferent && item?.maintenance !== item?.thirdPartyData?.maintenance
                  ? 'diffrence'
                  : ''
              }`}
              name="maintenance"
              value={item?.maintenance}
              onChange={(e) => {
                setChildValue(e.target.value, i, 'maintenance');
              }}
            />
          </Box>
        )}
        <Box flex={1} flexBasis={'18%'}>
          <WithToolTip
            label={<Translations text="HOUSEHOLD.CHILD_ALLOWNACE" />}
            action={setChildValue}
            data={item?.thirdPartyData?.referenceId}
            isDifferent={
              item.isDifferent && item?.referenceId !== item?.thirdPartyData?.referenceId
            }
            name="referenceId"
            index={i}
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
              variant="label4"
              mb={1}
              style={{
                color: '#f00'
              }}>
              <Typography as="label" variant="label4" mb={1}>
                {label}
              </Typography>
            </Typography>
            <Icon icon="ic:sharp-info" color="#f00" />
          </Stack>
        </Tooltip>
      ) : (
        <>
          <Typography as="label" variant="label4" mb={1}>
            {label}
          </Typography>
        </>
      )}
    </>
  );
};
