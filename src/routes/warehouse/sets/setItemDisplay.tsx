import {
    Stack,
    Box,
    Typography,
    Paper,
    Chip,
    Divider,
    Card,
    CardContent,
    Grid
} from "@mui/material";
import InventoryIcon from '@mui/icons-material/Inventory';
import CategoryIcon from '@mui/icons-material/Category';
interface IVariantGroups {
        id: string;
        name: string;
        items: {
            id: string;
            itemCode: string;
            itemName: string;
            quantity: number;
            uom: string;
        }[];
    }
    
interface IBaseItems {
    id: string;
    itemCode: string;
    itemName: string;
    quantity: number;
    uom: string;
}
interface SetItemDisplayProps {
    baseItems:IBaseItems[]
    variantGroups:IVariantGroups[]
}

export default function SetItemsDisplay(props:SetItemDisplayProps) {
    const {baseItems,variantGroups} = props
    return (
        <Stack spacing={3}>
            {/* Base Items Section */}
            <Paper
                elevation={0}
                sx={{
                    border: '1px solid #E0E0E0',
                    borderRadius: 2,
                    overflow: 'hidden'
                }}
            >
                <Box
                    sx={{
                        px: 2,
                        py: 1.5,
                        bgcolor: '#F5F5F5',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1
                    }}
                >
                    <InventoryIcon sx={{ fontSize: 20, color: '#666' }} />
                    <Typography
                        variant="subtitle2"
                        sx={{ fontWeight: 600, color: '#333' }}
                    >
                        Base Items
                    </Typography>
                    <Chip
                        label={baseItems.length}
                        size="small"
                        sx={{
                            ml: 'auto',
                            height: 22,
                            bgcolor: '#1976d2',
                            color: 'white',
                            fontWeight: 500,
                            fontSize: '0.75rem'
                        }}
                    />
                </Box>
                <Divider />
                <Box sx={{ p: 2 }}>
                    <Stack spacing={1.5}>
                        {baseItems.map((item) => (
                            <Card
                                key={item.id}
                                variant="outlined"
                                sx={{
                                    bgcolor: '#FAFAFA',
                                    borderColor: '#E0E0E0',
                                    transition: 'all 0.2s',
                                    '&:hover': {
                                        bgcolor: '#F5F5F5',
                                        borderColor: '#1976d2',
                                        transform: 'translateY(-2px)',
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
                                    }
                                }}
                            >
                                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                                    <Grid container spacing={2} alignItems="center">
                                        <Grid item xs={12} sm={3}>
                                            <Typography
                                                variant="caption"
                                                sx={{ color: '#666', display: 'block', mb: 0.5 }}
                                            >
                                                Item Code
                                            </Typography>
                                            <Chip
                                                label={item.itemCode}
                                                size="small"
                                                variant="outlined"
                                                sx={{
                                                    fontFamily: 'monospace',
                                                    fontWeight: 500
                                                }}
                                            />
                                        </Grid>
                                        <Grid item xs={12} sm={5}>
                                            <Typography
                                                variant="caption"
                                                sx={{ color: '#666', display: 'block', mb: 0.5 }}
                                            >
                                                Item Name
                                            </Typography>
                                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                                {item.itemName}
                                            </Typography>
                                        </Grid>
                                        <Grid item xs={6} sm={2}>
                                            <Typography
                                                variant="caption"
                                                sx={{ color: '#666', display: 'block', mb: 0.5 }}
                                            >
                                                Quantity
                                            </Typography>
                                            <Typography
                                                variant="body2"
                                                sx={{
                                                    fontWeight: 600,
                                                    color: '#1976d2'
                                                }}
                                            >
                                                {item.quantity}
                                            </Typography>
                                        </Grid>
                                        <Grid item xs={6} sm={2}>
                                            <Typography
                                                variant="caption"
                                                sx={{ color: '#666', display: 'block', mb: 0.5 }}
                                            >
                                                UOM
                                            </Typography>
                                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                                {item.uom}
                                            </Typography>
                                        </Grid>
                                    </Grid>
                                </CardContent>
                            </Card>
                        ))}
                    </Stack>
                </Box>
            </Paper>

            {/* Variant Groups Section */}
            <Paper
                elevation={0}
                sx={{
                    border: '1px solid #E0E0E0',
                    borderRadius: 2,
                    overflow: 'hidden'
                }}
            >
                <Box
                    sx={{
                        px: 2,
                        py: 1.5,
                        bgcolor: '#F5F5F5',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1
                    }}
                >
                    <CategoryIcon sx={{ fontSize: 20, color: '#666' }} />
                    <Typography
                        variant="subtitle2"
                        sx={{ fontWeight: 600, color: '#333' }}
                    >
                        Variant Groups
                    </Typography>
                    <Chip
                        label={variantGroups.length}
                        size="small"
                        sx={{
                            ml: 'auto',
                            height: 22,
                            bgcolor: '#2e7d32',
                            color: 'white',
                            fontWeight: 500,
                            fontSize: '0.75rem'
                        }}
                    />
                </Box>
                <Divider />
                <Box sx={{ p: 2 }}>
                    <Stack spacing={2}>
                        {variantGroups.map((group) => (
                            <Paper
                                key={group.id}
                                variant="outlined"
                                sx={{
                                    borderRadius: 2,
                                    borderColor: '#E0E0E0',
                                    overflow: 'hidden'
                                }}
                            >
                                <Box
                                    sx={{
                                        px: 2,
                                        py: 1.5,
                                        bgcolor: '#FAFAFA',
                                        borderBottom: '1px solid #E0E0E0'
                                    }}
                                >
                                    <Stack direction="row" alignItems="center" spacing={1}>
                                        <Typography
                                            variant="body2"
                                            sx={{ fontWeight: 600, color: '#333' }}
                                        >
                                            {group.name}
                                        </Typography>
                                        <Chip
                                            label={`${group.items.length} items`}
                                            size="small"
                                            sx={{
                                                height: 20,
                                                fontSize: '0.7rem',
                                                bgcolor: '#2e7d32',
                                                color: 'white'
                                            }}
                                        />
                                    </Stack>
                                </Box>
                                <Box sx={{ p: 2 }}>
                                    <Stack spacing={1.5}>
                                        {group.items.map((item) => (
                                            <Card
                                                key={item.id}
                                                variant="outlined"
                                                sx={{
                                                    bgcolor: '#FAFAFA',
                                                    borderColor: '#E0E0E0',
                                                    transition: 'all 0.2s',
                                                    '&:hover': {
                                                        bgcolor: '#F5F5F5',
                                                        borderColor: '#2e7d32',
                                                        transform: 'translateY(-2px)',
                                                        boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
                                                    }
                                                }}
                                            >
                                                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                                                    <Grid container spacing={2} alignItems="center">
                                                        <Grid item xs={12} sm={3}>
                                                            <Typography
                                                                variant="caption"
                                                                sx={{ color: '#666', display: 'block', mb: 0.5 }}
                                                            >
                                                                Item Code
                                                            </Typography>
                                                            <Chip
                                                                label={item.itemCode}
                                                                size="small"
                                                                variant="outlined"
                                                                sx={{
                                                                    fontFamily: 'monospace',
                                                                    fontWeight: 500
                                                                }}
                                                            />
                                                        </Grid>
                                                        <Grid item xs={12} sm={5}>
                                                            <Typography
                                                                variant="caption"
                                                                sx={{ color: '#666', display: 'block', mb: 0.5 }}
                                                            >
                                                                Item Name
                                                            </Typography>
                                                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                                                {item.itemName}
                                                            </Typography>
                                                        </Grid>
                                                        <Grid item xs={6} sm={2}>
                                                            <Typography
                                                                variant="caption"
                                                                sx={{ color: '#666', display: 'block', mb: 0.5 }}
                                                            >
                                                                Quantity
                                                            </Typography>
                                                            <Typography
                                                                variant="body2"
                                                                sx={{
                                                                    fontWeight: 600,
                                                                    color: '#2e7d32'
                                                                }}
                                                            >
                                                                {item.quantity}
                                                            </Typography>
                                                        </Grid>
                                                        <Grid item xs={6} sm={2}>
                                                            <Typography
                                                                variant="caption"
                                                                sx={{ color: '#666', display: 'block', mb: 0.5 }}
                                                            >
                                                                UOM
                                                            </Typography>
                                                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                                                {item.uom}
                                                            </Typography>
                                                        </Grid>
                                                    </Grid>
                                                </CardContent>
                                            </Card>
                                        ))}
                                    </Stack>
                                </Box>
                            </Paper>
                        ))}
                    </Stack>
                </Box>
            </Paper>
        </Stack>
    );
}