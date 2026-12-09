import { Box, Button, Divider, Grid, IconButton, Stack, TableCell, TableRow, Tooltip, Typography, useTheme } from "@mui/material";
import useReactRouterQuery from "../../../Utils/hooks/useQuery";
import { useQuery } from "@tanstack/react-query";
import getItemDetail from "../../../api/Warehouse/item/getItemDetail";
import { FadingBalls } from "react-cssfx-loading";
import ArrowDropDownOutlinedIcon from '@mui/icons-material/ArrowDropDownOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import CloseIcon from '@mui/icons-material/Close'
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import React from "react";
import { styled } from '@mui/material/styles';
import { tableCellClasses } from '@mui/material/TableCell';
import useSmallScreen from "../../../Utils/hooks/useSmallScreen";
import { useNavigate } from "react-router-dom";
import { randomId } from "@mui/x-data-grid-generator";
import ImageUploader from "../../item/imageUploader";
import RecentTransaction from "../../item/itemRecentTransaction";
import SetItemsDisplay from "./setItemDisplay";
import ProductFormulation from "../../item/productFormulation";
export const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        color: theme.palette.common.black,
        padding: 7,
        // fontSize:'.8rem',
        borderRight: '1px solid #C6C6C6',
        borderLeft: '1px solid #C6C6C6',
        borderTop: '1px solid #C6C6C6',
        fontWeight: 'bold'
    },
    [`&.${tableCellClasses.body}`]: {
        fontSize: 13,
        borderRight: '1px solid #C6C6C6',
        borderLeft: '1px solid #C6C6C6',
    },

}));
export const StyledTableRow = styled(TableRow)(({ theme }) => ({

    '&:last-child td, &:last-child th': {
    },
}));
interface ItemDetailProps {
    handleClose: () => void,
}
interface TabPanelProps {
    children?: React.ReactNode;
    index: number;
    value: number;
}
function CustomTabPanel(props: TabPanelProps) {
    const { children, value, index, ...other } = props;
    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`set-tabpanel-${index}`}
            aria-labelledby={`set-tab-${index}`}
            {...other}
        >
            {value === index && (
                <Box sx={{ pt: 3, pl: 1, }}>
                    {children}
                </Box>
            )}
        </div>
    );
}
function a11yProps(index: number) {
    return {
        id: `set-tab-${index}`,
        'aria-controls': `set-tabpanel-${index}`,
    };
}
export interface ImageType {
    id: string,
    file: File | null,
    preview: string,
    key?: string
}
export default function SetDetails(props: ItemDetailProps) {
    const { handleClose } = props
    const access = JSON.parse(localStorage.getItem('access') as string)
    const hasItemValueAccess = access?.find((acc: any) => acc.description === 'Item Price Tab')
    const { mediumScreen } = useSmallScreen();
    const navigate = useNavigate();
    const query = useReactRouterQuery()
    const itemCode = query.get('selectedItem')!
    const { data: SetDetail, isLoading } = useQuery({
        queryKey: ['set_detail', itemCode],
        queryFn: () => getItemDetail(itemCode),
        enabled: Boolean(itemCode)
    })
    const [value, setValue] = React.useState(0);
    const handleChange = (event: React.SyntheticEvent, newValue: number) => {
        setValue(newValue);
    };
    const [selectedImages, setSelectedImages] = React.useState<ImageType[]>([]);
    const [activeImage, setActiveImage] = React.useState<ImageType | null>(null)
    const openImages = (acceptedImages: File[]) => {
        const newFiles = acceptedImages.map((file) => {
            return {
                file,
                preview: URL.createObjectURL(file),
                id: randomId(),
            };
        });
        setSelectedImages((prevFiles) => [...prevFiles, ...newFiles]);
        setActiveImage(null)
    };
    // remove selected images
    const removeImage = (id: string) => {
        const updatedFiles = [...selectedImages];
        const index = updatedFiles.findIndex((file) => file.id === id);
        updatedFiles.splice(index, 1);
        setSelectedImages(updatedFiles);
    }
    React.useEffect(() => {
        if (Array.isArray(SetDetail?.article_info?.attachment) && SetDetail?.article_info?.attachment.length > 0) {
            setSelectedImages(SetDetail?.article_info?.attachment.map((image: any) => {
                return {
                    id: image?.code,
                    file: null,
                    preview: image?.url,
                    key: image?.key
                }
            }))
        }
    }, [SetDetail])
    return (
        <Box
            sx={{
                width: mediumScreen ? '100vw' : 800,
                minHeight: 'calc(100vh-56px)',
                display: 'flex',
                flexDirection: 'column',
                backgroundColor: '#fff',
                p: 1,
                pl: 2
            }}
        >
            {
                isLoading ? (
                    <Box sx={{ alignSelf: 'center' }}>
                        <FadingBalls
                            color='black'
                        />
                    </Box>
                ) :
                    (
                        <Stack
                            spacing={1}
                        >
                            <Stack
                                direction={'row'}
                                alignItems={'center'}
                                justifyContent={'space-between'}

                            >
                                <Stack
                                    spacing={.5}
                                >
                                    <Typography variant="h6">
                                        {
                                            SetDetail?.article_info?.name
                                        }
                                    </Typography>
                                    <Typography>
                                        {itemCode}
                                    </Typography>
                                </Stack>
                                <Stack
                                    direction={'row'}
                                    alignItems={'center'}
                                    spacing={1}
                                >
                                    <Tooltip
                                        title="Edit"
                                    >
                                        <IconButton
                                            size="small"
                                            onClick={() => {
                                                navigate(`/sets/editSet/${itemCode}`)
                                            }}
                                        >
                                            <EditOutlinedIcon
                                            />
                                        </IconButton>
                                    </Tooltip>
                                    <Divider orientation="vertical" flexItem />
                                    <Button
                                        size="small"
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            background: 'white'
                                        }}
                                        color="inherit"
                                    >
                                        <Typography
                                            variant="body2"
                                            sx={{
                                                flexGrow: 1,
                                            }}

                                        >
                                            More
                                        </Typography>
                                        <ArrowDropDownOutlinedIcon fontSize="small" />
                                    </Button>
                                    <Divider orientation="vertical" flexItem />
                                    <IconButton
                                        size="small"
                                        onClick={handleClose}
                                    >
                                        <CloseIcon
                                        />
                                    </IconButton>
                                </Stack>
                            </Stack>
                            <Box sx={{ width: '100%' }}>
                                <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                                    <Tabs value={value} onChange={handleChange} aria-label="item-detail-tabs">
                                        <Tab label="Overview" {...a11yProps(0)} />
                                        <Tab label="Recent Transactions" {...a11yProps(1)} />
                                        <Tab label="Formulation" {...a11yProps(2)} />
                                        <Tab label="History" {...a11yProps(3)} />
                                    </Tabs>
                                </Box>
                                <CustomTabPanel value={value} index={0}>
                                    <Stack
                                        spacing={1}
                                        sx={{
                                            mx: 1
                                        }}
                                    >
                                        <Grid
                                            container
                                            spacing={2}
                                        >
                                            <Grid
                                                item
                                                xs={12}
                                                sm={5}
                                            >
                                                <Box
                                                    sx={{
                                                        display: 'flex',
                                                        flexDirection: 'column',
                                                        gap: 2,
                                                    }}
                                                >
                                                    <Typography>
                                                        Basic Information
                                                    </Typography>
                                                    <Box>
                                                        <Grid
                                                            container
                                                            spacing={1}
                                                            sx={{ mb: 1.5 }}
                                                        >
                                                            <Grid
                                                                item
                                                                xs={12}
                                                                sm={4}
                                                            >
                                                                <Typography
                                                                    variant="body2"
                                                                    sx={{
                                                                        color: '#6F757C',
                                                                    }}
                                                                >
                                                                    Default Unit
                                                                </Typography>
                                                            </Grid>
                                                            <Grid
                                                                item
                                                                xs={12}
                                                                sm={8}
                                                            >
                                                                <Typography
                                                                    variant="body2"
                                                                >
                                                                    {
                                                                        SetDetail?.article_info?.description
                                                                    }
                                                                </Typography>
                                                            </Grid>
                                                        </Grid>
                                                        <Grid
                                                            container
                                                            spacing={1}
                                                            sx={{ mb: 1.5, }}
                                                        >
                                                            <Grid
                                                                item
                                                                xs={12}
                                                                sm={4}
                                                            >
                                                                <Typography
                                                                    variant="body2"
                                                                    sx={{
                                                                        color: '#6F757C',
                                                                    }}
                                                                >
                                                                    Category
                                                                </Typography>
                                                            </Grid>
                                                            <Grid
                                                                item
                                                                xs={12}
                                                                sm={8}
                                                            >
                                                                <Typography
                                                                    variant="body2"
                                                                >
                                                                    {
                                                                        SetDetail?.article_info?.prefdescription
                                                                    }
                                                                </Typography>
                                                            </Grid>
                                                        </Grid>
                                                        <Grid
                                                            container
                                                            spacing={1}
                                                            sx={{ mb: 1.5, }}
                                                        >
                                                            <Grid
                                                                item
                                                                xs={12}
                                                                sm={4}
                                                            >
                                                                <Typography
                                                                    variant="body2"
                                                                    sx={{
                                                                        color: '#6F757C',
                                                                    }}
                                                                >
                                                                    State
                                                                </Typography>
                                                            </Grid>
                                                            <Grid
                                                                item
                                                                xs={12}
                                                                sm={8}
                                                            >
                                                                <Typography
                                                                    variant="body2"
                                                                >
                                                                    Active,Salable
                                                                </Typography>
                                                            </Grid>
                                                        </Grid>
                                                        <Grid
                                                            container
                                                            spacing={1}
                                                            sx={{ mb: 1.5, }}
                                                        >
                                                            <Grid
                                                                item
                                                                xs={12}
                                                                sm={4}
                                                            >
                                                                <Typography
                                                                    variant="body2"
                                                                    sx={{
                                                                        color: '#6F757C',
                                                                    }}
                                                                >
                                                                    Tax
                                                                </Typography>
                                                            </Grid>
                                                            <Grid
                                                                item
                                                                xs={12}
                                                                sm={8}
                                                            >
                                                                <Typography
                                                                    variant="body2"
                                                                >
                                                                    {
                                                                        SetDetail?.article_info?.taxDescription
                                                                    }
                                                                </Typography>
                                                            </Grid>
                                                        </Grid>
                                                        <Grid
                                                            container
                                                            spacing={1}
                                                            sx={{ mb: 1.5, }}
                                                        >
                                                            <Grid
                                                                item
                                                                xs={12}
                                                                sm={4}
                                                            >
                                                                <Typography
                                                                    variant="body2"
                                                                    sx={{
                                                                        color: '#6F757C',
                                                                    }}
                                                                >

                                                                    Default Price
                                                                </Typography>
                                                            </Grid>
                                                            <Grid
                                                                item
                                                                xs={12}
                                                                sm={8}
                                                            >
                                                                <Typography
                                                                    variant="body2"
                                                                >
                                                                    {
                                                                        (Array.isArray(SetDetail?.value) && SetDetail?.value?.length > 0) ? SetDetail?.value?.at(0)?.priceValue : '-'
                                                                    }
                                                                </Typography>
                                                            </Grid>
                                                        </Grid>
                                                    </Box>
                                                </Box>
                                            </Grid>
                                            <Grid
                                                item
                                                xs={12}
                                                sm={3}
                                            >

                                            </Grid>
                                            <Grid
                                                item
                                                xs={12}
                                                sm={4}
                                            >
                                                <Stack
                                                    spacing={4}
                                                >
                                                    <ImageUploader
                                                        selectedImages={selectedImages}
                                                        openImages={openImages}
                                                        activeImage={activeImage}
                                                        setActiveImage={setActiveImage}
                                                        removeImage={removeImage}
                                                        itemCode={itemCode}
                                                    />
                                                </Stack>
                                            </Grid>
                                        </Grid>
                                        <Grid
                                            container
                                            spacing={1}
                                        >
                                            <Grid
                                                item
                                                xs={12}
                                                sm={8}
                                            >
                                                {
                                                    SetDetail?.package && (
                                                        <SetItemsDisplay
                                                            baseItems={SetDetail?.package?.package_item?.map((pItem: any, index: number) => ({
                                                                id: `${pItem?.code}-${index}`,
                                                                itemCode: pItem?.code,
                                                                itemName: pItem?.name,
                                                                quantity: pItem?.quantity,
                                                                uom: pItem?.uom_description
                                                            }))}
                                                            variantGroups={
                                                                SetDetail?.package?.variation?.map((varItem: any) => ({
                                                                    id: varItem?.id,
                                                                    name: varItem?.description,
                                                                    items: varItem?.items?.map((vI: any, index: number) => ({
                                                                        id: `${vI?.code}-${index}`,
                                                                        itemCode: vI?.code,
                                                                        itemName: vI?.name,
                                                                        quantity: vI?.quantity,
                                                                        uom: vI?.uom_description
                                                                    }))
                                                                }))
                                                            }
                                                        />
                                                    )
                                                }
                                            </Grid>
                                            <Grid
                                                item
                                                xs={12}
                                                sm={4}
                                            >

                                            </Grid>
                                        </Grid>
                                    </Stack>
                                </CustomTabPanel >

                                <CustomTabPanel value={value} index={1}>
                                    <RecentTransaction />
                                </CustomTabPanel>
                                <CustomTabPanel value={value} index={2}>
                                    <ProductFormulation
                                        formulationData={
                                            SetDetail?.formulation?.map((formula: any) => ({
                                                id: formula?.formulationCode,
                                                description: formula?.formulationDescription,
                                                totalCost: formula?.prodctCost,
                                                portion: formula?.portion || 1,
                                                category: { code: formula?.categoryCode, description: formula?.categoryDescription },
                                                parentItem: { ArticleCode: formula?.product || '', ArticleName: formula?.productDescription || '' },
                                                rawMaterials: formula?.items?.map((rawMaterial: any) => (
                                                    {
                                                        id: rawMaterial?.article,
                                                        itemCode: rawMaterial?.article,
                                                        itemName: rawMaterial?.articleName,
                                                        qty: rawMaterial?.quantity,
                                                        unitCost: rawMaterial?.unitCost,
                                                        totalCost: rawMaterial?.unitCost * rawMaterial?.quantity,
                                                        formulationCode: rawMaterial?.code,
                                                        uomCode: rawMaterial?.uom,
                                                        uomDesc: rawMaterial?.uomDescription || '',
                                                    }
                                                ))
                                            }))
                                        }
                                        productName={SetDetail?.article_info?.name}
                                        articleCode={SetDetail?.article_info?.code}
                                        gslType={'3'}
                                    />
                                </CustomTabPanel>
                                <CustomTabPanel value={value} index={3}>
                                    History
                                </CustomTabPanel>
                            </Box >
                        </Stack >
                    )
            }
        </Box >
    )
}