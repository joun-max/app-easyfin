import {
    Box,
    FormLabel,
    Select,
    TextField,
    styled,
    Switch,
    Card,
    Stack,
    Autocomplete,
    Button
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { auto } from '@popperjs/core';
import { hexToRGBA } from "src/@core/utils/hex-to-rgba";


export const CsFormLabel = styled(FormLabel)(({ theme }) => ({
    color: '#222',
    marginBottom: '5px',
    '&.required::after': {
        content: '" *"',
        color: theme.palette.error.main,
        bottom: 0,
    },
}));

export const CsTextField = styled(TextField)(({ theme }) => ({
    height: '40px',
    '& .MuiInputBase-root': {
        height: '40px',
    },
}));

export const Cs2TextField = styled(TextField)(({ theme }) => ({
    height: '50px',
    borderRadius:0,
    '& .MuiInputBase-root': {
        borderRadius:0,
        height: '50px',
    },
}));

export const CsAutoComplete = styled(Autocomplete)(({ theme }) => ({
    height: '50px',
    borderRadius:0,
    '& .MuiInputBase-root': {
        borderRadius:0,
        height: '50px',
    },
}));
export const CsTextArea = styled(TextField)(({ theme }) => ({}));

export const CsSelect = styled(Select)(({ theme }) => ({
    height: '40px',
    "&.large":{
        height:"55px !important",
        "& .MuiInputBAse-root":{
            height:"55px !important"
        }
    },
    '& .MuiInputBase-root': {
        height: '40px',
    },
}));

export const Cs2Select = styled(Select)(({ theme }) => ({
    height: '50px',
    borderRadius:0,
    '& .MuiInputBase-root': {
        height: '50px',
    },
}));

export const CsDatepicker = styled(DatePicker)(({ theme }) => ({
    height: '40px',
    '& .MuiInputBase-root': {
        height: '40px',
    },
}));

export const Cs2Datepicker = styled(DatePicker)(({ theme }) => ({
    height: '50px',
    '& .MuiInputBase-root': {
        height: '50px',
        borderRadius:0
    },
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
        height: '100px',
    },
    '& img': {
        width: 'auto',
        height: '35px',
        [theme.breakpoints.down('md')]: {
            height: '30px',
        },
    },
}));

export const Board = styled(Box)(({ theme }) => ({
    // border: '1px solid #ddd',
    // padding: "0.5rem",
    overflowX : "auto",
    overflowY:"hidden",
    marginBottom:"5px",
    paddingBottom:"5px",
    "&::-webkit-scrollbar":{
        height:"3px"
    },
    "&::-webkit-scrollbar-track":{
        background:"#eee"
    },
    "&::-webkit-scrollbar-thumb":{
        background:"#6c757d"
    },
}));

export const StatusHeader = styled(Stack)(({ theme }) => ({
    border: '1px solif #ddd',
    padding: '0 0 0 10px',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px',
}));

export const StatusBoard = styled(Box)(({ theme }) => ({
    border: '1px solid #ddd',
    height: '78vh',
    padding: 10,
    paddingRight: 0,
    borderRadius: 5,
    width: '250px',
    display:"flex",
    flexDirection:"column",
    flex : '1 0 250px'
}));

export const CardArea = styled(Box)(({ theme }) => ({
    // marginBottom: '12px',
    overflowX: 'hidden',
    height: '68vh',
    overflowY: 'auto',
    paddingRight: '10px',
    "&::-webkit-scrollbar":{
        width:"3px"
    },
    "&::-webkit-scrollbar-track":{
        background:"#eee"
    },
    "&::-webkit-scrollbar-thumb":{
        background:"#6c757db5"
    },
}));

export const StyledCard = styled(Card)(({ theme }) => ({
    width: '100%',
    height: '105px',
    marginBottom: '12px',
    cursor: 'grab',
    
    "&:hover":{
        borderColor:"#7367F0"
    },
    'user-select': 'none',
    '& .MuiCardHeader-root': {
        padding: '0 12px !important',
    },
    '& .MuiCardContent-root': {
        padding: '12px',
        paddingTop: '0',
    },
}));

export const DashedButton = styled(Button)(({theme})=>({
    border:`1px dashed ${theme.palette.primary.main}`,
    color:theme.palette.primary.main,
    background:'transparent',
    width:"100%",
    textTransform:"initial",
    height:"50px",
    fontSize:"1rem",
    borderRadius:0,
    "&:hover":{
        background: hexToRGBA(theme.palette.primary.main,0.1),
        color:theme.palette.common.black
    }
}))
