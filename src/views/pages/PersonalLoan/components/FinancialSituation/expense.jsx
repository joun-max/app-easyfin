import { Stack, Box, Typography, IconButton } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import Translations from '@/layouts/components/Translations';
const expenceItems = [
  {
    name: 'rentExpenses',
    label: <Translations text="EASYCREDIT.RENT_EXPENSES" />,
    initialState: {
      monthlyAmount: '',
      belongsToApplicant: ''
    }
  },
  {
    name: 'maintenanceObligations',
    label: <Translations text="EASYCREDIT.MAINTENANCE_OBLIGATION" />,
    initialState: {
      monthlyAmount: '',
      belongsToApplicant: ''
    }
  },
  {
    name: 'privateHealthInsurances',
    label: <Translations text="EASYCREDIT.PRIVATE_HEALTH_INSURANCE" />,
    initialState: {
      monthlyAmount: '',
      belongsToApplicant: ''
    }
  },
  {
    name: 'otherExpenses',
    label: <Translations text="EASYCREDIT.OTHER_EXPENSES" />,
    initialState: {
      monthlyAmount: '',
      belongsToApplicant: ''
    }
  }
];

const assetItems = [
  {
    name: 'lifeInsurances',
    label: <Translations text="EASYCREDIT.LIFE_INSURANCE" />,
    initialState: {
      belongsToApplicant: '',
      monthlyPremium: ''
    }
  },
  {
    name: 'homeSavingsContracts',
    label: <Translations text="EASYCREDIT.HOME_SAVINGS_CONTRACT" />,
    initialState: {
      belongsToApplicant: '',
      monthlySavingsContribution: ''
    }
  }
];

export default function ExpenseAddList({ handleAssetClick, handleExpenceClick }) {
  return (
    <Box
      sx={{
        padding: 2,
        borderRadius: 1,
        width: '100%',
        maxWidth: 500
      }}>
      <Stack spacing={2}>
        {expenceItems.map((item) => (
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
            onClick={() => handleExpenceClick(item)}>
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
        {assetItems.map((item) => (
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
            onClick={() => handleAssetClick(item)}>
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
