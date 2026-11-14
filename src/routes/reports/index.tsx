import { Box, Divider, Grid, Paper, Typography } from "@mui/material";
import Stack from "@mui/material/Stack";
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import FolderIcon from '@mui/icons-material/FolderOutlined'
import { styled } from '@mui/material/styles';
import { useEffect, useRef, } from "react";
import { NavLink, useSearchParams } from "react-router-dom";
import { groupedReport } from "./reportTypeLists";
import useReactRouterQuery from "../../Utils/hooks/useQuery";
import Fab from '@mui/material/Fab';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import useScrollEnd from "../../Utils/hooks/useScrollEnd";
const ReportNav = styled(List)<{ component?: React.ElementType }>({
  '& .MuiListItemButton-root': {
    paddingLeft: 24,
    paddingRight: 24,
  },
  '& .MuiListItem-root': {
    spacing: 1,
  },
  '& .MuiListItemIcon-root': {
    minWidth: 0,
    marginRight: 16,
  },
  '& .MuiSvgIcon-root': {
    fontSize: 20,
  },
});
export default function ReportCenter() {
  const [searchParams, setSearchParams] = useSearchParams();
  const params = new URLSearchParams(searchParams.toString());
  const query = useReactRouterQuery();
  const selected = query.get('reportGroup')
  const addSearchParam = (name: string, value: string) => {
    params.set(name, value);
    setSearchParams(params);
  };
  const reportRefs = useRef<(HTMLDivElement | null)[]>([])
  const hasReachedBottom = useScrollEnd()
  const titleRef = useRef<HTMLDivElement | null>(null)
  const handleArrowUpClick = () => {
    if (titleRef.current) {
      titleRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }
  useEffect(() => {
    reportRefs.current.forEach((reportRef, index) => {
      if (reportRef) {
        if (reportRef.id === selected) {
          reportRef?.scrollIntoView({ behavior: 'smooth' })
          return;
        }
      }
    });
  }, [reportRefs, selected])
  return (
    <Stack
      spacing={1}
      sx={{
        px: 1
      }}
    >
      <Paper
        ref={titleRef}
        sx={{
          p: 1,
          position: 'fixed',
          top: 70,
          width: '95%',
          zIndex: 1000,
        }}
      >
        <Typography
          variant="h5"
          textAlign={'center'}
        >
          Reports Center
        </Typography>
      </Paper>
      <Stack>
        {
          groupedReport.length === 0 ?
            (
              // <Box sx={{ alignSelf: 'center' }}>
              //   <Typography>
              //     There is No Report configured for you!
              //   </Typography>
              // </Box>
              null
            ) :
            (
              <Grid
                container
                columnSpacing={2}
                sx={{
                  position: 'fixed',
                  top: 120,
                  width: '95%',
                }}
              >
                <Grid
                  item
                  xs={12}
                  sm={3}
                >
                  <Card
                    sx={{
                      overflowY: 'auto'
                    }}
                  >
                    <CardContent>
                      <Typography variant="body2">
                        REPORT CATEGORY
                      </Typography>
                      <ReportNav
                        component={'nav'}>
                        {
                          groupedReport?.map((reportType: any) => (
                            <ListItemButton
                              key={reportType.type}
                              selected={reportType.type === selected}
                              onClick={() => {
                                addSearchParam('reportGroup', reportType?.type)
                              }}
                            >
                              <ListItemIcon sx={{ color: 'inherit' }}>
                                <FolderIcon
                                  color={reportType.type === selected ? 'primary' : 'inherit'}
                                />
                              </ListItemIcon>
                              <ListItemText
                                primary={reportType.type}
                                primaryTypographyProps={{ fontSize: 12, fontWeight: reportType.type === selected ? 'medium' : '' }}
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
                  sx={{
                    overflowY: 'auto',
                    height: 'calc(100vh - 108px)',
                  }}
                >
                  <Card>
                    <CardContent>
                      <Stack
                        spacing={1}
                      >
                        <Grid
                          container
                          spacing={1}
                          justifyContent={'space-between'}
                        >
                          <Grid
                            item
                            xs={12}
                            sm={4}
                            sx={{
                              textTransform: 'uppercase'
                            }}
                          >
                            <Typography
                              variant="caption"
                            >
                              Report Name
                            </Typography>
                          </Grid>
                          <Grid
                            item
                            xs={12}
                            sm={4}
                          >
                            <Typography
                              variant="caption"
                              sx={{
                                textTransform: 'uppercase'
                              }}
                            >
                              Type
                            </Typography>
                          </Grid>
                          <Grid
                            item
                            xs={12}
                            sm={4}
                          >
                            <Typography
                              variant="caption"
                              sx={{
                                textTransform: 'uppercase'
                              }}
                            >
                              Created By
                            </Typography>
                          </Grid>
                        </Grid>
                        <Divider />
                        {
                          groupedReport?.map((report: any, index: number) => (
                            <Stack
                              spacing={1}
                              key={index}
                            >
                              <Stack
                                sx={{
                                  display: 'flex',
                                  flexDirection: 'row',
                                  alignItems: 'center',
                                  gap: 2,
                                  background: '#f3f2f1',
                                  p: 1,
                                  borderBottom: '1px solid #dedbdb'
                                }}
                                ref={(el) => (reportRefs.current[index] = el)}
                                id={report?.type}
                              >
                                <Typography
                                  fontWeight={'bold'}
                                  variant="body2"
                                >
                                  {
                                    report?.type
                                  }
                                </Typography>
                                <Box
                                  sx={{
                                    px: .5,
                                    background: 'gray',
                                    borderRadius: '4px',
                                    color: 'white',
                                    fontSize: 12,
                                  }}
                                >
                                  {
                                    report?.reports?.length
                                  }
                                </Box>
                              </Stack>
                              {
                                report?.reports?.map((rep: any) => (
                                  <Grid
                                    container
                                    spacing={1}
                                    columnSpacing={2}
                                    alignItems={'center'}
                                    justifyContent={'space-between'}
                                    sx={{
                                      borderBottom: '1px solid #dedbdb',
                                      py: .5,
                                    }}
                                    key={rep?.reportPath}
                                  >
                                    <Grid
                                      item
                                      xs={12}
                                      sm={4}
                                    >
                                      <NavLink
                                        to={`/reports${rep.reportPath}`}
                                        style={({ isTransitioning }) => {
                                          return {
                                            color: '#0087FE',
                                            textDecoration: 'none',
                                            viewTransitionName: isTransitioning ? "slide" : "",
                                            fontSize: 14,
                                          }
                                        }}
                                      >
                                        {
                                          rep.name
                                        }
                                      </NavLink>
                                    </Grid>
                                    <Grid
                                      item
                                      xs={12}
                                      sm={4}
                                    >
                                      <Typography
                                        variant="body2"
                                      >
                                        {rep?.name}
                                      </Typography>
                                    </Grid>
                                    <Grid
                                      item
                                      xs={12}
                                      sm={4}
                                    >
                                      <Typography
                                        variant="body2"
                                      >
                                        {rep?.createdBy}
                                      </Typography>
                                    </Grid>
                                  </Grid>
                                ))
                              }
                            </Stack>
                          ))
                        }
                        {
                          hasReachedBottom && (
                            <Box
                              sx={{
                                alignSelf: 'flex-end'
                              }}
                            >
                              <Fab
                                color="primary"
                                aria-label="add"
                                size="small"
                                onClick={handleArrowUpClick}
                              >
                                <ArrowUpwardIcon />
                              </Fab>
                            </Box>
                          )
                        }
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            )
        }
      </Stack>
    </Stack>
  )
}