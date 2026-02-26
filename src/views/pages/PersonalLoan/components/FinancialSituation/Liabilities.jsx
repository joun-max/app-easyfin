import { Stack, Box, Typography, IconButton } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import Translations from '@/layouts/components/Translations';
const liablityItems = [
  {
    name: 'installmentLoans',
    label: <Translations text="EASYCREDIT.INSTALLMENT_LOAN" />,
    initialState: {
      monthlyRate: '',
      finalPayment: '',
      lastPaymentDate: Date,
      remainingDebt: '',
      originalLoanAmount: '',
      firstPaymentDate: '',
      redeem: '',
      iban: '',
      bic: '',
      bankName: '',
      belongsToApplicant: '',
      creditor: ''
    }
  },
  {
    name: 'overdrafts',
    label: <Translations text="EASYCREDIT.OVERDRAFT" />,
    initialState: {
      interestRate: '',
      utilizedAmount: '',
      creditLimit: '',
      redeem: '',
      iban: '',
      bic: '',
      bankName: '',
      belongsToApplicant: '',
      creditor: ''
    }
  },
  {
    name: 'creditCards',
    label: <Translations text="EASYCREDIT.CREDIT_CARD" />,
    initialState: {
      monthlyRate: '',
      interestRate: '',
      utilizedAmount: '',
      creditLimit: '',
      redeem: '',
      iban: '',
      bic: '',
      bankName: '',
      belongsToApplicant: '',
      creditor: ''
    }
  },
  {
    name: 'leasings',
    label: <Translations text="EASYCREDIT.PRIVATE_LEASING" />,
    initialState: {
      monthlyRate: '',
      belongsToApplicant: '',
      creditor: '',
      finalPayment: '',
      lastPaymentDate: ''
    }
  },
  {
    name: 'otherLiabilities',
    label: <Translations text="EASYCREDIT.OTHER_LIABILITIES" />,
    initialState: {
      monthlyRate: '',
      finalPayment: '',
      lastPaymentDate: Date,
      remainingDebt: '',
      originalLoanAmount: '',
      firstPaymentDate: '',
      redeem: '',
      iban: '',
      bic: '',
      bankName: '',
      belongsToApplicant: '',
      creditor: ''
    }
  }
];

export default function LiabilitiesAddList({ handleClick }) {
  return (
    <Box
      sx={{
        padding: 2,
        borderRadius: 1,
        width: '100%'
      }}>
      <Stack direction={'row'} alignItems={'center'} spacing={4}>
        {liablityItems.map((item) => (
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
