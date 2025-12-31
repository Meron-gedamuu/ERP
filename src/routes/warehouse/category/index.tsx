import { Box, Stack, Tab, Tabs } from "@mui/material";
import * as React from 'react'
import { Button, Paper, Typography } from '@mui/material'
import AddIcon from '@mui/icons-material/Add';
import Drawer from '@mui/material/Drawer'
import CategoryForm from './categoryForm';
import 'ka-table/style.css';
import { TabPanelProps } from "../../device/DeviceManagement";
import CategoryList from "./categoryLIst";
import App from "./categoryAccessMap";
function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`device-tabpanel-${index}`}
      aria-labelledby={`device-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 0, }}>{children}</Box>}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `device-tab-${index}`,
    'aria-controls': `device-tabpanel-${index}`,
  };
}
export default function Category(props: { reference: number }) {
  const { reference } = props
  const [openDrawer, setOpenDrawer] = React.useState(false)
  const [categoryToEdit, setCategoryToEdit] = React.useState<any>(null)

  const handleNewStoreModalOpen = () => {
    setCategoryToEdit(null)
    setOpenDrawer(true)
  }

  const handleNewCategoryModalClose = () => {
    setOpenDrawer(false)
    setCategoryToEdit(null)
  }

  const handleEditCategory = (category: any) => {
    setCategoryToEdit(category)
    setOpenDrawer(true)
  }

  const [tabValue, setTabValue] = React.useState(0);
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  }
  return (
    <>
      <Stack
        spacing={1}
        sx={{
          p: 1,
        }}
      >
        <Paper
          sx={{
            p: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <Typography>
            {
              reference === 1 ? 'Item Category' : 'Product Category'
            }
          </Typography>
          <Stack direction='row' spacing={1}>
            {
              tabValue === 0 && (
                <Button
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: .5,
                  }}
                  size='small'
                  onClick={handleNewStoreModalOpen}
                >
                  <AddIcon fontSize='small' />
                  <Typography
                    variant='body2'
                  >
                    New
                  </Typography>
                </Button>
              )
            }
          </Stack>
        </Paper>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange} aria-label="basic tabs example">
            <Tab label="List" {...a11yProps(0)} />
            <Tab label="Category Access Mapping" {...a11yProps(1)} />
          </Tabs>
        </Box>
        <CustomTabPanel value={tabValue} index={0}>
          <CategoryList reference={reference} onEditCategory={handleEditCategory} />
        </CustomTabPanel>
        <CustomTabPanel value={tabValue} index={1}>
          <App />
        </CustomTabPanel>
      </Stack>
      {
        openDrawer && (
          <Drawer
            open={openDrawer}
            anchor='right'
            onClose={() => setOpenDrawer(false)}
          >
            <CategoryForm
              closeForm={handleNewCategoryModalClose}
              reference={reference}
              categoryToEdit={categoryToEdit}
            />
          </Drawer>
        )
      }
    </>
  )
}