import {
  Box,
  FormLabel,
  Select,
  TextField,
  styled,
  Card,
  Stack,
  Autocomplete,
  Button,
  FormControlLabel,
  Checkbox,
  Switch
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { hexToRGBA } from 'src/@core/utils/hex-to-rgba';
import Tooltip, { tooltipClasses } from '@mui/material/Tooltip';
import { right } from '@popperjs/core';

export const CsFormLabel = styled(FormLabel)(({ theme }) => ({
  color: '#222',
  marginBottom: '5px',
  fontWeight: 500,
  '&.required::after': {
    content: '" *"',
    color: theme.palette.error.main,
    bottom: 0
  }
}));

export const CsTextFieldSM = styled(TextField)(({ theme }) => ({
  borderRadius: '3px',
  backgroundColor: theme.palette.common.white,
  height: '27px',
  fontSize: '12px',
  '& .text_area': {
    height: 'auto !important',
    '& .MuiInputBase-root': {
      height: 'auto !important'
    }
  },
  '& .MuiInputBase-root': {
    borderRadius: '3px',
    height: '27px',
    fontSize: '12px',
    padding: '0px !important',
    paddingRight: '3px !important'
  },
  '& .MuiInputBase-input': {
    padding: '2px  0px 2px 4px'
  }
}));

export const CsTextFieldXS = styled(TextField)(({ theme }) => ({
  borderRadius: '3px',
  backgroundColor: theme.palette.common.white,
  height: '20px',
  width: '100px',
  margin: '0 5px',
  fontSize: '13px',
  '& .text_area': {
    height: 'auto !important',
    '& .MuiInputBase-root': {
      height: 'auto !important'
    }
  },
  '& .MuiInputBase-root': {
    borderRadius: '3px',
    height: '20px',
    width: '100px',
    fontSize: '13px'
  },
  '& .MuiInputBase-input': {
    padding: '4px 8px'
  }
}));

export const CsAutoCompleteSM = styled(Autocomplete)(() => ({
  height: '27px',
  borderRadius: '3px',
  '& .MuiInputBase-sizeSmall': {
    paddingTop: '2px !important'
  },
  '& .MuiInputBase-root': {
    borderRadius: '3px',
    height: '30px'
  }
}));

export const CsTextAreaSM = styled(TextField)(({ theme }) => ({
  borderRadius: '3px',
  backgroundColor: theme.palette.common.white,
  fontSize: '14px',
  '& .MuiInputBase-root': {
    borderRadius: '3px',
    padding: '4px 8px !important',

    fontSize: '14px'
  },
  '& .MuiInputBase-input': {
    padding: '4px 8px !important'
  }
}));

export const CsSelectSM = styled(Select)(({ theme }) => ({
  backgroundColor: theme.palette.common.white,
  height: '27px',
  fontSize: '14px',
  borderRadius: '3px',
  '&.large': {
    height: '55px !important',
    '& .MuiInputBAse-root': {
      height: '55px !important'
    }
  },
  '& .MuiInputBase-root': {
    height: '30px'
  },
  '& .MuiOutlinedInput-input': {
    padding: '2.5px 6px'
  },
  '& .MuiSelect-icon': {
    right: 0
  },
  '& .MuiMenuItem-root': {
    margin: '0rem 0.5rem 0.3rem !important',
    padding: '0rem 0.51rem !important',
    fontSize: '14px'
  }
}));

export const CsFomControlLabel = styled(FormControlLabel)(({}) => ({
  '& .MuiTypography-root': {
    fontSize: '12px'
  }
}));

export const CsTextField = styled(TextField)(() => ({
  height: '40px',
  '& .MuiInputBase-root': {
    height: '40px'
  },
  '& .MuiInputBase-root.Mui-disabled': {
    color: '#222'
  },
  '& .MuiOutlinedInput-input.Mui-disabled': {
    color: '#222',
    '-webkit-text-fill-color': '#222'
  }
}));

export const Cs2TextField = styled(TextField)(() => ({
  height: '50px',
  borderRadius: 0,
  '& .MuiInputBase-root': {
    borderRadius: 0,
    height: '50px'
  }
}));

export const CsAutoComplete = styled(Autocomplete)(() => ({
  height: '50px',
  borderRadius: 0,
  '& .MuiInputBase-root': {
    borderRadius: 0,
    height: '50px'
  }
}));
export const CsTextArea = styled(TextField)(() => ({}));

export const CsSelect = styled(Select)(() => ({
  height: '40px',
  '&.large': {
    height: '55px !important',
    '& .MuiInputBAse-root': {
      height: '55px !important'
    }
  },
  '& .MuiInputBase-root': {
    height: '40px'
  },
  '& .Mui-selected': {
    backgroundColor: 'rgba(26, 131, 203, 0.08) !important'
  },
  '&.j-disabled': {
    '& .MuiOutlinedInput-input.Mui-disabled': {
      '-webkit-text-fill-color': '#222'
    }
  }
}));

export const Cs2Select = styled(Select)(() => ({
  height: '50px',
  borderRadius: 0,
  '& .MuiInputBase-root': {
    height: '50px'
  }
}));

export const CsDatepicker = styled(DatePicker)(() => ({
  height: '40px',
  '& .MuiInputBase-root': {
    height: '40px'
  },
  '& .MuiOutlinedInput-input.Mui-disabled': {
    '-webkit-text-fill-color': '#222'
  }
}));

export const Cs2Datepicker = styled(DatePicker)(() => ({
  height: '50px',
  '& .MuiInputBase-root': {
    height: '50px',
    borderRadius: 0
  }
}));

export const DropBox = styled(Box)(({ theme }) => ({
  height: '40px',
  display: 'flex',
  fleWrap: 'wrap',
  cursor: 'pointer',
  position: 'relative',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '1rem',
  borderRadius: '6px',
  border: '2px dashed rgba(47, 43, 61, 0.16)',
  width: '100%',
  '&.company_logo': {
    height: '100px'
  },
  '& img': {
    width: 'auto',
    height: '35px',
    [theme.breakpoints.down('md')]: {
      height: '30px'
    }
  }
}));

export const Board = styled(Box)(() => ({
  // border: '1px solid #ddd',
  // padding: "0.5rem",
  overflowX: 'auto',
  overflowY: 'hidden',
  marginBottom: '5px',
  paddingBottom: '5px',
  '&::-webkit-scrollbar': {
    height: '3px'
  },
  '&::-webkit-scrollbar-track': {
    background: '#eee'
  },
  '&::-webkit-scrollbar-thumb': {
    background: '#6c757d'
  }
}));

export const StatusHeader = styled(Stack)(() => ({
  border: '1px solif #ddd',
  padding: '10px 0 10px 10px',
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '12px',
  borderTopLeftRadius: 5,
  borderTopRightRadius: 5
}));

export const StatusBoard = styled(Box)(() => ({
  border: '1px solid #ddd',
  height: '78vh',
  // padding: 10,
  paddingRight: 0,
  borderRadius: 5,
  width: '250px',
  display: 'flex',
  flexDirection: 'column',
  flex: '1 0 250px'
}));

export const CardArea = styled(Box)(() => ({
  // marginBottom: '12px',
  overflowX: 'hidden',
  height: '68vh',
  overflowY: 'auto',
  paddingRight: '10px',
  paddingLeft: '10px',
  '&::-webkit-scrollbar': {
    width: '3px'
  },
  '&::-webkit-scrollbar-track': {
    background: '#eee'
  },
  '&::-webkit-scrollbar-thumb': {
    background: '#6c757db5'
  }
}));

export const StyledCard = styled(Card)(() => ({
  width: '100%',
  height: '105px',
  marginBottom: '12px',
  cursor: 'grab',

  '&:hover': {
    borderColor: '#7367F0'
  },
  'user-select': 'none',
  '& .MuiCardHeader-root': {
    padding: '0 12px !important'
  },
  '& .MuiCardContent-root': {
    padding: '12px',
    paddingTop: '0'
  }
}));

export const DashedButton = styled(Button)(({ theme }) => ({
  border: `1px dashed ${theme.palette.primary.main}`,
  color: theme.palette.primary.main,
  background: 'transparent',
  width: '100%',
  textTransform: 'initial',
  height: '50px',
  fontSize: '1rem',
  borderRadius: 0,
  '&:hover': {
    background: hexToRGBA(theme.palette.primary.main, 0.1),
    color: theme.palette.common.black
  }
}));

export const CustomeToolTip = styled(({ className, ...props }) => (
  <Tooltip {...props} arrow classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: theme.palette.background.paper,
    color: theme.palette.text.primary,
    borderRadius: '12px',
    boxShadow: '0px 6px 24px rgba(0, 0, 0, 0.14)',
    padding: theme.spacing(1.5),
    maxWidth: 'none'
  },

  [`& .${tooltipClasses.arrow}`]: {
    color: theme.palette.background.paper
  }
}));

export const StyledBox = styled(Box)(({ theme }) => ({
  '&.rounded': {
    minHeight: '100px',
    width: '100px !important',
    height: '100px !important',
    position: 'relative',
    borderRadius: '50% !important',
    padding: '1rem',
    '& img': {
      borderRadius: '50%',
      padding: '4px'
    }
  },
  '& .li-flex': {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'start',
    justifyContent: 'space-between',
    marginBottom: '8px'
  },
  borderRadius: '5px',
  boxShadow: '0 0 24px #d1d1d1',
  padding: '3rem 1.5rem',
  cursor: 'pointer',
  '&:hover .hover-text': {
    color: `${theme.palette.primary.main}`
  }
}));

export const SmCheckbox = styled(Checkbox)(({ theme }) => ({
  padding: '2px 10px'
}));

export const AntSwitch = styled(Switch)(({ theme }) => ({
  width: 28,
  height: 16,
  padding: 0,
  display: 'flex',
  '&:active': {
    '& .MuiSwitch-thumb': {
      width: 15
    },
    '& .MuiSwitch-switchBase.Mui-checked': {
      transform: 'translateX(9px)'
    }
  },
  '& .MuiSwitch-switchBase': {
    padding: 2,
    '&.Mui-checked': {
      transform: 'translateX(12px)',
      color: '#fff',
      '& + .MuiSwitch-track': {
        opacity: 1,
        backgroundColor: '#1890ff',
        ...theme.applyStyles('dark', {
          backgroundColor: '#177ddc'
        })
      }
    }
  },
  '& .MuiSwitch-thumb': {
    boxShadow: '0 2px 4px 0 rgb(0 35 11 / 20%)',
    width: 12,
    height: 12,
    borderRadius: 6,
    transition: theme.transitions.create(['width'], {
      duration: 200
    })
  },
  '& .MuiSwitch-track': {
    borderRadius: 16 / 2,
    opacity: 1,
    backgroundColor: 'rgba(0,0,0,.25)',
    boxSizing: 'border-box',
    ...theme.applyStyles('dark', {
      backgroundColor: 'rgba(255,255,255,.35)'
    })
  }
}));
