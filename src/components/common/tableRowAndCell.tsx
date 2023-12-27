import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import TableRow from "@mui/material/TableRow";
import { styled } from '@mui/material/styles';
export const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
      backgroundColor: theme.palette.action.hover,
      color: theme.palette.common.black,
    },
    [`&.${tableCellClasses.body}`]: {
      fontSize: 13,
    },
  }));
  export const StyledTableRow = styled(TableRow)(({ theme }) => ({
    // hide last border
    '&:last-child td, &:last-child th': {
      border: 0,
      fontWeight:theme.typography.fontWeightBold
    },
  }));
  export const NotBoldRow = styled(TableRow)(({ theme }) => ({
    // hide last border
    '&:last-child td, &:last-child th': {
      // border: 0,
    },
  }));