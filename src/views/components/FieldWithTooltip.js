import React from 'react';
import { Box, Typography, Tooltip, Stack, IconButton } from '@mui/material';
import { useRouter } from 'next/router';
import { Icon } from '@iconify/react';
import { isValidDate } from '@/utils/hepler';
import moment from '@/utils/momentWithLocale';

const FieldWithTooltip = ({
  name,
  label,
  serverData,
  thirdPartyData,
  children,
  action,
  maction,
  isDifference = true
}) => {
  let isDateThirdParty = isValidDate(thirdPartyData);
  let isDateServer = isValidDate(serverData);

  const isDifferent =
    thirdPartyData &&
    (isDateServer ? moment(serverData).format('DD/MM/YYYY') : serverData) !==
      (isDateThirdParty ? moment(thirdPartyData).format('DD/MM/YYYY') : thirdPartyData);
  const router = useRouter();
  const { caseid, integrationid } = router.query;

  // Check if both caseid and integrationid exist
  const shouldShowTooltip = caseid && integrationid;
  // if (name === 'hallways[1].size')
  //   return (
  //     <>
  //       {console.log(
  //         'haalalal',
  //         isDateThirdParty ? moment(thirdPartyData).format('DD/MM/YYYY') : thirdPartyData
  //       )}
  //       {console.log('haalalal', shouldShowTooltip, isDifferent, isDifference)}
  //     </>
  //   );
  return (
    <>
      {shouldShowTooltip && isDifferent && isDifference ? (
        <Box
          style={{
            position: 'relative',
            border: '1px solid rgb(255 171 171)',
            borderRadius: '3px',
            padding: '2px',
            boxShadow: 'rgb(255 171 171) 2px 2px 8px 0px'
          }}>
          <Tooltip
            title={
              isDifferent ? (
                <TitleComponent
                  data={thirdPartyData}
                  action={action}
                  maction={maction}
                  name={name}
                />
              ) : (
                ''
              )
            }
            arrow
            placement="top"
            disableHoverListener={!isDifferent}>
            <Stack direction="row" alignItems={'center'} gap={2}>
              {label ? (
                <Typography
                  as="label"
                  variant="label4"
                  mb={1}
                  style={{
                    fontWeight: isDifferent ? 'bold' : 'normal',
                    color: isDifferent ? '#f00' : 'inherit'
                  }}>
                  {label}
                </Typography>
              ) : (
                <Typography
                  as="label"
                  variant="label4"
                  mb={1}
                  style={{
                    fontWeight: isDifferent ? 'bold' : 'normal',
                    color: isDifferent ? '#f00' : 'inherit'
                  }}>
                  &nbsp;
                </Typography>
              )}

              <Icon icon="ic:sharp-info" color="#f00" />
            </Stack>
          </Tooltip>
          {children}
        </Box>
      ) : (
        <>
          {label !== 'real_estate_tax_percentage_null' && (
            <Typography as="label" variant="label4" mb={1}>
              {label ? label : <>&nbsp;</>}
            </Typography>
          )}

          {children}
        </>
      )}
    </>
  );
};

export default FieldWithTooltip;

const TitleComponent = ({ data, action, name, maction }) => {
  return (
    <>
      <Stack direction="row" gap={2} alignItems="center">
        <Typography as="p" color="common.white" variant="label4">
          Unterschied: {data}
        </Typography>
        {(action || maction) && (
          <IconButton size="small" onClick={action ? () => action(name, data) : () => maction()}>
            <Icon icon="icon-park-outline:switch" color="#fff" />
          </IconButton>
        )}
      </Stack>
    </>
  );
};
