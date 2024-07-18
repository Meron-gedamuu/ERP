import { Grid, Table, TableBody, TableContainer, TableHead, TableRow, Typography } from "@mui/material";
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import Stack from "@mui/material/Stack";
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import { groupedDocuments } from "../../Utils/sampleDocuments";
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import FolderIcon from '@mui/icons-material/FolderOutlined'
import { styled} from '@mui/material/styles';
import { useState } from "react";
import { NavLink } from "react-router-dom";
import reportTypes from "./reportTypeLists";
const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor:'#EAEDED',
    color: theme.palette.common.black,
    textTransform:'uppercase'
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: 14,
  },
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  // hide last border
  '&:last-child td, &:last-child th': {
    border: 0,
  },
}));

const ReportNav = styled(List)<{ component?: React.ElementType }>({
    '& .MuiListItemButton-root': {
      paddingLeft: 24,
      paddingRight: 24,
    },
    '& .MuiListItem-root':{
        spacing:1,
    },
    '& .MuiListItemIcon-root': {
      minWidth: 0,
      marginRight: 16,
    },
    '& .MuiSvgIcon-root': {
      fontSize: 20,
    },
  });
export default function ReportCenter(){
    const [selected,setSelected] = useState('')
    return (
        <Stack
        spacing={1}
        sx={{
          px:1
        }}
        >
        <Typography
        variant="h5"
        textAlign={'center'}
        sx={{
            mt:2,
            // position: 'fixed',
            // top: 60,
            // width: '100%',
            // zIndex: 1000,
            // padding: '10px 4px',
        }}
        >
            Reports Center
        </Typography>
        <Grid
        container
        columnSpacing={2}
        >
        <Grid
        item
        xs={12}
        sm={3}
        >
        <Card
       sx={{
        overflowY:'auto'
       }}
        >
        <CardContent>
        <Typography variant="body2">
        REPORT CATEGORY
        </Typography>
        <ReportNav 
        component={'nav'}>
          {
            groupedDocuments?.map((m:any)=>(
                <ListItemButton
                key={m.moduleDescription}
                sx={{ py:1,}}
                selected={m.moduleDescription === selected}
                onClick={()=>{
                    setSelected(m.moduleDescription)
                }}
              >
                <ListItemIcon sx={{ color: 'inherit' }}>
                  <FolderIcon 
                  color={m.moduleDescription === selected ? 'primary' : 'inherit'}
                  />
                </ListItemIcon>
                <ListItemText
                  primary={m.moduleDescription}
                  primaryTypographyProps={{ fontSize: 14, fontWeight: m.moduleDescription === selected ? 'medium' : ''}}
                />
              </ListItemButton>

            ))
          }
          </ReportNav>
        </CardContent>
        </Card>

        </Grid>
        <Grid
        item
        xs={12}
        sm={9}
        >
          <Card>
            <CardContent>
                <TableContainer 
                sx={{
                  maxHeight:450
                }}
                >
                  <Table
                  stickyHeader
                  >
                    <TableHead>
                      <TableRow>
                        <StyledTableCell>
                          Report Name
                        </StyledTableCell>
                        <StyledTableCell>
                          Type 
                        </StyledTableCell>
                        <StyledTableCell>
                          Created By
                        </StyledTableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                     {
                      reportTypes?.map((reportType)=>(
                        <StyledTableRow>
                        <TableCell>
                          <NavLink
                          to={reportType.reportPath}
                          style={({isTransitioning})=>{
                            return {
                              color:'#0087FE',
                              textDecoration:'none',
                              viewTransitionName: isTransitioning ? "slide" : "",
                            }
                          }}
                          >
                          {
                            reportType.name
                          }
                          </NavLink>
                        </TableCell>
                        <TableCell>
                          {
                            reportType?.type
                          }
                        </TableCell>
                        <TableCell>
                          {
                            reportType?.createdBy
                          }
                        </TableCell>
                      </StyledTableRow>
                      ))
                     }
                    </TableBody>
                  </Table>
                </TableContainer>
            </CardContent>
          </Card>
        </Grid>
        </Grid>
        </Stack>
    )
}