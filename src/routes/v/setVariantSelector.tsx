import { Close } from "@mui/icons-material";
import { Stack, Typography, IconButton, Divider, Paper, Grid, useTheme, Box, Button } from "@mui/material";
import { useEffect, useState } from "react";
import useSmallScreen from "../../Utils/hooks/useSmallScreen";
import toast from "react-hot-toast";
interface SetVariantSelectorProps {
  onClose: () => void;
  variantData: {
    id: number;
    description: string;
    items: {
      id: number;
      code: string;
      name: string;
      uom: string;
      quantity: number;
    }[]
  }[],
  providedSelectedVariants: {
    groupId: string;
    itemCode: string;
    groupDescription: string,
    itemName: string,
    quantity: number
  }[],
  lineItemId: string,
  handleSetVariantItemSelection: (lineItemId: string, variantData: {
    groupId: string;
    itemCode: string;
    quantity: number,
    itemName: string,
    groupDescription: string
  }[]) => void
}

export default function SetVariantSelector(props: SetVariantSelectorProps) {
  const { onClose, lineItemId, variantData, handleSetVariantItemSelection, providedSelectedVariants } = props;
  const theme = useTheme();
  const { smallScreen } = useSmallScreen();
  const [selectedVariants, setSelectedVariants] = useState<{
    groupId: string,
    groupDescription: string,
    itemCode: string,
    itemName: string,
    quantity: number
  }[]>([])
  const handleVariantItemSelection = (groupId: string, itemCode: string, quantity: number, groupDescription: string, itemName: string) => {
    const existingGroup = selectedVariants.find((selectedVariants) => selectedVariants.groupId === groupId)
    if (existingGroup) {
      const existingGroupIndex = selectedVariants.findIndex((selectedVariants) => selectedVariants.groupId === groupId);
      const copy = [...selectedVariants]
      copy.splice(existingGroupIndex, 1, { groupId, itemCode, quantity, groupDescription, itemName })
      setSelectedVariants(copy);
      return;
    }
    setSelectedVariants([...selectedVariants, { groupId, itemCode, quantity, groupDescription, itemName }])
  }
  const checkIfVariantIsSelected = (groupId: string, itemCode: string) => {
    const existingGroup = selectedVariants.find((selectedVariants) => selectedVariants.groupId === groupId)
    if (!existingGroup) {
      return false
    }
    if (existingGroup.itemCode === itemCode) {
      return true
    }
    return false
  }
  const onSave = () => {
    if (selectedVariants.length > 0) {
      if (selectedVariants.length !== variantData.length) {
        const selectedGroupIds = selectedVariants.map((sVar) => sVar?.groupId)
        const unSelectedGroup = variantData.filter(varD => !selectedGroupIds.includes(`${varD.id}`))
        toast.error(`No items in ${unSelectedGroup.map(unselected => unselected.description).join(',')} Selected`);
        return;
      }
      handleSetVariantItemSelection(lineItemId, selectedVariants)
      onClose();
    }
  }
  useEffect(() => {
    if (providedSelectedVariants.length > 0) {
      setSelectedVariants(providedSelectedVariants)
    }
  }, [providedSelectedVariants])
  return (
    <Box sx={{ bgcolor: '#F2F2F2', position: 'relative', overflow: 'hidden', height: 900 }}>
      <Stack spacing={2} sx={{ p: 2 }}>
        <Stack
          direction={'row'}
          alignItems={'center'}
          justifyContent={'space-between'}
        >
          <Typography variant="h6" fontWeight={200}>
            Select Set Variation Items
          </Typography>
          <IconButton
            onClick={onClose}
            size="small"
          >
            <Close color="error" fontSize="small" />
          </IconButton>
        </Stack>
        <Divider />
        <Box
          sx={{
            p: 1,
            height: smallScreen ? 'calc(100vh - 120px)' : 620,
            overflow: 'auto'
          }}

        >
          {
            variantData.map((variant) => (
              <Paper
                key={variant.id}
                variant="outlined"
                sx={{
                  p: 2,
                  mb: 1.5,
                  borderRadius: 2,
                  borderColor: theme.palette.grey[300],
                  backgroundColor: '#ffffff',
                }}
              >
                <Typography textAlign={'center'} color={'primary'} sx={{ fontWeight: 600, mb: 1 }}>
                  {variant.description}
                </Typography>
                <Grid
                  container
                  alignItems={'stretch'}
                  spacing={1.5}
                  sx={{ my: 1, }}
                >
                  {
                    variant.items.map((item) => (
                      <Grid
                        key={item.id}
                        item
                        sm={6}
                        xs={12}
                      >
                        <Paper
                          variant="outlined"
                          sx={{
                            width: '100%',
                            p: 1.5,
                            borderRadius: 2,
                            backgroundColor: checkIfVariantIsSelected(variant.id.toString(), item?.code) ? theme.palette.primary.main : '',
                            color: checkIfVariantIsSelected(variant.id.toString(), item?.code) ? 'white' : '',
                            borderColor: theme.palette.grey[300],
                            transition: 'all 0.15s ease-out',
                            '&:hover': {
                              backgroundColor: checkIfVariantIsSelected(variant.id.toString(), item?.code) ? theme.palette.primary.main : '#F5FAF5',
                              transform: 'scale(1.02)',
                              cursor: 'pointer',
                              borderColor: theme.palette.primary.light,
                            }
                          }}
                          onClick={() => handleVariantItemSelection(variant.id.toString(), item?.code, item?.quantity, variant?.description, item?.name)}
                        >
                          <Grid
                            container
                            spacing={1}
                          >
                            <Grid
                              item
                              xs={6}
                            >
                              <Typography variant="body2">
                                {
                                  `Name: ${item?.name}`
                                }
                              </Typography>
                            </Grid>
                            <Grid
                              item
                              xs={6}
                            >
                              <Typography variant="body2">
                                {
                                  `Code: ${item?.code}`
                                }
                              </Typography>
                            </Grid>
                            <Grid
                              item
                              xs={6}
                            >
                              <Typography variant="body2">
                                {
                                  `Qty: ${item?.quantity}`
                                }
                              </Typography>
                            </Grid>
                            <Grid
                              item
                              xs={6}
                            >
                              <Typography variant="body2">
                                {
                                  `Uom: ${item?.uom}`
                                }
                              </Typography>
                            </Grid>
                          </Grid>
                        </Paper>
                      </Grid>
                    ))
                  }
                </Grid>
              </Paper>
            ))
          }
        </Box>

      </Stack>
      <Paper
        sx={{
          py: 1,
          height: 50,
          width: '100%',
          position: 'absolute',
          bottom: .5
        }}
        variant="outlined"
      >
        <Stack
          sx={{ px: 1, }}
        >
          <Stack
            direction={'row'}
            alignItems={'center'}
            spacing={1}
            alignSelf={'flex-end'}
          >
            <Button
              variant="text"
              onClick={onClose}
              size="small"
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              size="small"
              onClick={onSave}
            >
              Save
            </Button>
          </Stack>
        </Stack>
      </Paper>
    </Box>
  )
}