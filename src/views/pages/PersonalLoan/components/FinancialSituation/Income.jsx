import { Stack, Box, Typography, IconButton } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import Translations from '@/layouts/components/Translations';
const incomeItems = [
  {
    name: 'secondaryActivityIncome',
    label: <Translations text="EASYCREDIT.SIDE_INCOME" />,
    initialState: {
      activityStartDate: '',
      monthlyAmount: '',
      belongsToApplicant: ''
    }
  },
  {
    name: 'permanentAdditionalPensions',
    label: <Translations text="EASYCREDIT.PERMANENT_PENSION" />,
    initialState: {
      monthlyAmount: '',
      belongsToApplicant: ''
    }
  },
  {
    name: 'spousalMaintenance',
    label: <Translations text="EASYCREDIT.SPOUSAL_SUPPORT" />,
    initialState: {
      monthlyAmount: '',
      belongsToApplicant: ''
    }
  },
  {
    name: 'OtherIncomeSchema',
    label: <Translations text="EASYCREDIT.OTHER_INCOME" />,
    initialState: {
      monthlyAmount: '',
      belongsToApplicant: ''
    }
  }
];

//  'Income from secondary employment',
//‘Permanent supplementary pension’,
//‘Spousal support’,
//'Other income'

export default function IncomeAddList({ handleClick }) {
  return (
    <Box
      sx={{
        padding: 2,
        borderRadius: 1,
        width: '100%',
        maxWidth: 500
      }}>
      <Stack spacing={2}>
        {incomeItems.map((item) => (
          <Stack
            key={item?.name}
            direction="row"
            alignItems="center"
            spacing={2}
            sx={{
              cursor: 'pointer',
              color: 'primary.main',
              padding: '4px',
              border: '1px solid',
              borderColor: 'transparent',
              borderRadius: 1,
              '&:hover': {
                border: '1px solid',
                borderColor: 'primary.main'
              }
            }}
            onClick={() => handleClick(item)}>
            <IconButton
              size="small"
              sx={{
                color: 'primary.main',
                padding: 0
              }}>
              <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M18 12.998h-5v5a1 1 0 0 1-2 0v-5H6a1 1 0 0 1 0-2h5v-5a1 1 0 0 1 2 0v5h5a1 1 0 0 1 0 2"></path>
              </svg>
            </IconButton>

            <Typography variant="body1" color="primary.main">
              {item?.label}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Box>
  );
}
