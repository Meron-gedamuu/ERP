import { Box, Button, Grid, List, ListItemButton, ListItemText, Paper, Stack, Typography } from "@mui/material";
import CloseIcon from '@mui/icons-material/Close'
import { useNavigate } from "react-router-dom";
import settingElements from "../../Utils/settingElements";
import { useQuery } from "@tanstack/react-query";
import getActiveVoucherDefinitions from "../../api/common/getActiveVoucherDefinitions";
import { useEffect, useMemo, useState } from "react";
export default function Index() {
  const navigate = useNavigate();
  const { data: voucherDefinitions } = useQuery({
    queryKey: ['voucherDefinitions'],
    queryFn: () => getActiveVoucherDefinitions()
  })
  const [documentSettings, setDocumentSettings] = useState<{
    description: string;
    children: {
      label: string;
      path: string;
      code?: string;
    }[];
  }[]>([])
  useEffect(() => {
    if (Array.isArray(voucherDefinitions)) {
      const settings = voucherDefinitions.map((voucherDefinition: any) => {
        return {
          description: voucherDefinition?.description,
          children: voucherDefinition?.voucherDefinitions?.map((vDef: any) => (
            {
              label: vDef?.name,
              path: `documents/${vDef?.code}`,
              code: vDef?.code
            }
          ))
        }
      })
      setDocumentSettings(settings)
    }
  }, [voucherDefinitions])
  const allSettings = [...settingElements, ...documentSettings]
  return (
    <>
      <Stack
        sx={{
          p: 1,
          backgroundColor: 'white',
          height: 80,
        }}
        spacing={1}
      >
        <div />
        <Stack
          direction={'row'}
          alignItems={'center'}
          justifyContent={'space-between'}
          flexWrap={'wrap'}
        >
          <h3>
            All Settings
          </h3>
          <Button
            size="small"
            variant="outlined"
            color="inherit"
            endIcon={<CloseIcon fontSize="small" color="error" />}
            onClick={() => navigate(-1)}
          >
            Close Settings
          </Button>
        </Stack>
      </Stack>
      <Box
        sx={{
          m: 2,
        }}
      >
        <Grid
          container
          spacing={2}
        >
          {
            allSettings?.map((setting) => (
              <Grid
                item
                xs={12}
                sm={3}
              >
                <Paper
                  sx={{
                    height: 350,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1,
                    p: 1,
                    overflow: 'auto'
                  }}
                >
                  <Typography
                    variant="h6"
                  >
                    {
                      setting?.description
                    }
                  </Typography>
                  <List
                    sx={{
                      marginLeft: 2,
                    }}
                  >
                    {
                      setting?.children?.map((s) => (
                        <ListItemButton
                          key={s?.label}
                          onClick={() => navigate(`/settings/${setting?.description}/${s?.path}`)}
                        >
                          <ListItemText
                            primary={s?.label}
                            primaryTypographyProps={{
                              fontSize: 14,
                            }}
                          />
                        </ListItemButton>
                      ))
                    }
                  </List>
                </Paper>
              </Grid>
            ))
          }
        </Grid>
      </Box>
    </>
  )
}