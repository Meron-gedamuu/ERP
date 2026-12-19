import React, { useState, useEffect, useCallback } from 'react';
import {
    Box,
    Grid,
    Paper,
    Typography,
    Button,
    IconButton,
    Tabs,
    Tab,
    Divider,
    Stack,
    TextField,
    Tooltip,
    CircularProgress,
    useTheme,
    Card,
    CardContent,
    Switch,
    FormControlLabel,
    Autocomplete,
    Chip,
    MenuItem,
    Select,
    FormControl,
    InputLabel,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow
} from '@mui/material';
import { useQuery, useQueries, useMutation, useQueryClient } from '@tanstack/react-query';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';

// Icons
import UploadIcon from '@mui/icons-material/Upload';
import DeleteIcon from '@mui/icons-material/Delete';
import ColorLensIcon from '@mui/icons-material/ColorLens';
import PaletteIcon from '@mui/icons-material/Palette';
import SaveIcon from '@mui/icons-material/Save';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import WebIcon from '@mui/icons-material/Web';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';

// APIs
import getBrandingDetails from '../../../api/settings/branding/getBrandingDetails';
import updateBrandingDetails from '../../../api/settings/branding/updateBrandingDetails';
import getActiveDocumentDefinitions from '../../../api/common/getActiveDocumentDefinitions';
import getConfiguration from '../../../api/common/getConfigurationSetting';
import setConfiguraton from '../../../api/configuration/setConfiguration';
import { DOCUMENT_TEMPLATES, extractVoucherDefaultTemplate, resolveDocumentTemplateIndex } from '../../../components/V/preview/templates/registry';
import type { DocumentTemplateId } from '../../../components/V/preview/templates/shared/types';

// Types
interface BrandingData {
    Id?: number;
    primaryColor: string;
    secondaryColor: string;
    textColor: string;
    documentTemplate?: DocumentTemplateId;
    showAddressInfo?: boolean | string;
    mainLogoUrl: string | null;
    documentLogoUrl: string | null;
    headerImageUrl: string | null;
    footerImageUrl: string | null;
    stampUrl: string | null;
}

// Preset Palette Inspirations
const COLOR_PRESETS = [
    {
        name: 'Corporate Green (Theme)',
        primary: '#239B56',
        secondary: '#1E293B',
        text: '#1F2937',
    },
    {
        name: 'Ocean Blue',
        primary: '#1E40AF',
        secondary: '#0F172A',
        text: '#334155',
    },
    {
        name: 'Forest Emerald',
        primary: '#065F46',
        secondary: '#064E3B',
        text: '#1F2937',
    },
    {
        name: 'Royal Purple',
        primary: '#6D28D9',
        secondary: '#1E1B4B',
        text: '#374151',
    },
    {
        name: 'Warm Sunset',
        primary: '#C2410C',
        secondary: '#7C2D12',
        text: '#292524',
    },
    {
        name: 'Dark Obsidian',
        primary: '#0F172A',
        secondary: '#334155',
        text: '#475569',
    }
];

const isValidHex = (hex: string) => {
    return /^#[0-9A-F]{6}$/i.test(hex);
};

// Reusable Image Uploader Dropzone Component
interface ImageDropzoneProps {
    label: string;
    description: string;
    imageUrl: string | null;
    file: File | null;
    onSelectFile: (file: File) => void;
    onClear: () => void;
    previewHeight?: number;
}

function ImageDropzone({
    label,
    description,
    imageUrl,
    file,
    onSelectFile,
    onClear,
    previewHeight = 100
}: ImageDropzoneProps) {
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    useEffect(() => {
        if (file) {
            const url = URL.createObjectURL(file);
            setPreviewUrl(url);
            return () => {
                URL.revokeObjectURL(url);
            };
        } else {
            setPreviewUrl(null);
        }
    }, [file]);

    const activePreview = previewUrl || imageUrl;

    const onDrop = useCallback(
        (acceptedFiles: File[]) => {
            if (acceptedFiles && acceptedFiles.length > 0) {
                onSelectFile(acceptedFiles[0]);
            }
        },
        [onSelectFile]
    );

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'image/*': ['.png', '.gif', '.jpeg', '.jpg', '.svg']
        },
        maxFiles: 1
    });

    return (
        <Paper
            variant="outlined"
            sx={{
                p: 2,
                borderRadius: '12px',
                backgroundColor: isDragActive ? 'rgba(35, 155, 86, 0.05)' : '#FCFCFC',
                borderStyle: isDragActive ? 'solid' : 'dashed',
                borderColor: isDragActive ? '#239B56' : '#E0E0E0',
                transition: 'all 0.2s ease-in-out',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                justifyContent: 'space-between',
                boxShadow: 'none',
                '&:hover': {
                    borderColor: isDragActive ? '#239B56' : '#999999',
                    backgroundColor: isDragActive ? 'rgba(35, 155, 86, 0.05)' : '#F9F9F9',
                }
            }}
        >
            <Box sx={{ mb: 1 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#333' }}>
                    {label}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.2, lineHeight: 1.2 }}>
                    {description}
                </Typography>
            </Box>

            {activePreview ? (
                <Box
                    sx={{
                        position: 'relative',
                        height: previewHeight,
                        width: '100%',
                        border: '1px solid #E5E7EB',
                        borderRadius: '8px',
                        backgroundColor: '#FFFFFF',
                        overflow: 'hidden',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        p: 1,
                        mt: 1
                    }}
                >
                    <img
                        src={activePreview}
                        alt={label}
                        style={{
                            maxWidth: '100%',
                            maxHeight: '100%',
                            objectFit: 'contain'
                        }}
                    />
                    <IconButton
                        size="small"
                        onClick={(e) => {
                            e.stopPropagation();
                            onClear();
                        }}
                        sx={{
                            position: 'absolute',
                            top: 6,
                            right: 6,
                            backgroundColor: 'rgba(255, 255, 255, 0.9)',
                            backdropFilter: 'blur(4px)',
                            border: '1px solid #E0E0E0',
                            color: '#d32f2f',
                            '&:hover': {
                                backgroundColor: '#d32f2f',
                                color: '#FFFFFF'
                            }
                        }}
                    >
                        <DeleteIcon fontSize="small" />
                    </IconButton>
                </Box>
            ) : (
                <Box
                    {...getRootProps()}
                    sx={{
                        flexGrow: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        p: 2.5,
                        mt: 1,
                        cursor: 'pointer',
                        textAlign: 'center',
                        minHeight: previewHeight,
                    }}
                >
                    <input {...getInputProps()} />
                    <UploadIcon sx={{ fontSize: 28, color: '#9CA3AF', mb: 0.5 }} />
                    <Typography variant="caption" sx={{ color: '#4B5563', fontWeight: 500 }}>
                        Click or drag to upload
                    </Typography>
                </Box>
            )}
        </Paper>
    );
}

// Reusable Color Picker Widget
interface ColorPickerFieldProps {
    label: string;
    description: string;
    value: string;
    onChange: (color: string) => void;
}

function ColorPickerField({ label, description, value, onChange }: ColorPickerFieldProps) {
    const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let val = e.target.value;
        if (val && !val.startsWith('#')) {
            val = '#' + val;
        }
        onChange(val);
    };

    return (
        <Box sx={{ mb: 2.5 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', mb: 0.75 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#374151' }}>
                    {label}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', lineHeight: 1.2 }}>
                    {description}
                </Typography>
            </Box>
            <Stack direction="row" spacing={1.5} alignItems="center">
                <Tooltip title={`Select ${label}`}>
                    <Box
                        onClick={() => {
                            document.getElementById(`color-input-${label.replace(/\s+/g, '-')}`)?.click();
                        }}
                        sx={{
                            width: 42,
                            height: 42,
                            borderRadius: '10px',
                            backgroundColor: isValidHex(value) ? value : '#CCCCCC',
                            border: '1.5px solid #D1D5DB',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                            cursor: 'pointer',
                            transition: 'transform 0.15s, box-shadow 0.15s',
                            '&:hover': {
                                transform: 'scale(1.05)',
                                boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
                            }
                        }}
                    />
                </Tooltip>

                <input
                    id={`color-input-${label.replace(/\s+/g, '-')}`}
                    type="color"
                    value={isValidHex(value) ? value : '#000000'}
                    onChange={(e) => onChange(e.target.value)}
                    style={{ display: 'none' }}
                />

                <TextField
                    size="small"
                    value={value}
                    onChange={handleTextChange}
                    error={!isValidHex(value)}
                    helperText={!isValidHex(value) ? 'Enter valid HEX (e.g. #FF5733)' : ''}
                    FormHelperTextProps={{ sx: { margin: 0, mt: 0.25 } }}
                    sx={{ width: 150 }}
                    inputProps={{ maxLength: 7 }}
                />
            </Stack>
        </Box>
    );
}

// MAIN COMPONENT
export default function Branding() {
    const queryClient = useQueryClient();
    const theme = useTheme();
    const userLoggedIn = localStorage.getItem('code')
    // Fetch details
    const { data: brandingDetails, isLoading: isQueryLoading } = useQuery<BrandingData | null>({
        queryKey: ['get_branding_detail'],
        queryFn: () => getBrandingDetails(),
        enabled: Boolean(userLoggedIn),
    });

    const { data: voucherDefinitionsData = [], isLoading: isDocDefsLoading } = useQuery({
        queryKey: ['voucherDefinitions'],
        queryFn: () => getActiveDocumentDefinitions(),
        staleTime: Infinity,
        enabled: Boolean(userLoggedIn),
    });

    const documentTypeOptions = React.useMemo(() => {
        if (!Array.isArray(voucherDefinitionsData)) return [];
        return voucherDefinitionsData
            .flatMap((group: any) =>
                (group?.voucherDefinitions || []).map((vDef: any) => ({
                    code: String(vDef?.code ?? ''),
                    name: String(vDef?.name ?? ''),
                    group: String(group?.description ?? 'Documents'),
                }))
            )
            .filter((item: any) => item.code && item.name);
    }, [voucherDefinitionsData]);

    const docTemplateQueries = useQueries({
        queries: documentTypeOptions.map((doc: any) => ({
            queryKey: ['default_template_config', doc.code],
            queryFn: () => getConfiguration({ reference: String(doc.code), attribute: 'default_template' }),
            enabled: Boolean(userLoggedIn) && Boolean(doc.code),
        })),
    });

    const isDocTemplateConfigLoading = docTemplateQueries.some((q) => q.isLoading);

    const savedDocumentTemplates = React.useMemo(() => {
        return documentTypeOptions
            .map((doc: any, idx: number) => {
                const rawValue = extractVoucherDefaultTemplate(docTemplateQueries[idx]?.data, doc.code);
                const tplIndex = resolveDocumentTemplateIndex(rawValue);
                const matchedTemplate = tplIndex >= 0 ? DOCUMENT_TEMPLATES[tplIndex] : null;
                return {
                    docCode: doc.code,
                    docName: doc.name,
                    docGroup: doc.group,
                    templateId: matchedTemplate?.id || '',
                    templateName: matchedTemplate?.name || String(rawValue || ''),
                };
            })
            .filter((item: any) => item.docCode && item.templateId);
    }, [documentTypeOptions, docTemplateQueries]);

    const [selectedDocType, setSelectedDocType] = useState<{ code: string; name: string; group: string } | null>(null);
    const [selectedDocTemplateId, setSelectedDocTemplateId] = useState<DocumentTemplateId | ''>('');

    const savedValueForSelectedDoc = selectedDocType
        ? (savedDocumentTemplates.find((item: any) => item.docCode === selectedDocType.code)?.templateId || '')
        : '';

    useEffect(() => {
        if (!selectedDocType) {
            setSelectedDocTemplateId('');
            return;
        }
        setSelectedDocTemplateId(savedValueForSelectedDoc as DocumentTemplateId | '');
    }, [selectedDocType?.code, savedValueForSelectedDoc]);

    const saveDocTemplateMutation = useMutation({
        mutationFn: setConfiguraton,
        onSuccess: (_data, variables) => {
            toast.success('Document template assignment saved');
            const updatedRef = variables?.[0]?.reference;
            if (updatedRef) {
                queryClient.invalidateQueries({ queryKey: ['default_template_config', String(updatedRef)] });
            }
        },
        onError: (error: any) => {
            toast.error(error?.message || 'Failed to save document template assignment');
        },
    });

    const handleSaveDocTemplate = () => {
        if (!selectedDocType || !selectedDocTemplateId) {
            toast.error('Please select both a document type and a template');
            return;
        }
        saveDocTemplateMutation.mutate([
            {
                reference: String(selectedDocType.code),
                remark: `Document template assignment for ${selectedDocType.name}`,
                branch: '',
                attributeDefinition: 'default_template',
                currentValue: selectedDocTemplateId,
            },
        ]);
    };

    const handleResetDocTemplate = (docCode: string, docName: string) => {
        saveDocTemplateMutation.mutate([
            {
                reference: String(docCode),
                remark: `Reset document template assignment for ${docName}`,
                branch: '',
                attributeDefinition: 'default_template',
                currentValue: '',
            },
        ]);
    };

    // Form States
    const [primaryColor, setPrimaryColor] = useState('#239B56');
    const [secondaryColor, setSecondaryColor] = useState('#1e293b');
    const [textColor, setTextColor] = useState('#1f2937');
    const [documentTemplate, setDocumentTemplate] = useState<DocumentTemplateId>('default');
    const [showAddressInfo, setShowAddressInfo] = useState<boolean>(true);

    const [mainLogoUrl, setMainLogoUrl] = useState<string | null>(null);
    const [documentLogoUrl, setDocumentLogoUrl] = useState<string | null>(null);
    const [headerImageUrl, setHeaderImageUrl] = useState<string | null>(null);
    const [footerImageUrl, setFooterImageUrl] = useState<string | null>(null);
    const [stampUrl, setStampUrl] = useState<string | null>(null);

    const [mainLogoFile, setMainLogoFile] = useState<File | null>(null);
    const [documentLogoFile, setDocumentLogoFile] = useState<File | null>(null);
    const [headerImageFile, setHeaderImageFile] = useState<File | null>(null);
    const [footerImageFile, setFooterImageFile] = useState<File | null>(null);
    const [stampFile, setStampFile] = useState<File | null>(null);
    const [previewTab, setPreviewTab] = useState(0);

    // Sync state with query data
    useEffect(() => {
        if (brandingDetails) {
            setPrimaryColor(brandingDetails.primaryColor || '#239B56');
            setSecondaryColor(brandingDetails.secondaryColor || '#1e293b');
            setTextColor(brandingDetails.textColor || '#1f2937');
            setDocumentTemplate(brandingDetails.documentTemplate || 'default');
            setShowAddressInfo(brandingDetails.showAddressInfo !== false && brandingDetails.showAddressInfo !== 'false');

            setMainLogoUrl(brandingDetails.mainLogoUrl);
            setDocumentLogoUrl(brandingDetails.documentLogoUrl);
            setHeaderImageUrl(brandingDetails.headerImageUrl);
            setFooterImageUrl(brandingDetails.footerImageUrl);
            setStampUrl(brandingDetails.stampUrl);

            setMainLogoFile(null);
            setDocumentLogoFile(null);
            setHeaderImageFile(null);
            setFooterImageFile(null);
            setStampFile(null);
        }
    }, [brandingDetails]);

    // Handle Reset
    const handleReset = () => {
        if (brandingDetails) {
            setPrimaryColor(brandingDetails.primaryColor || '#239B56');
            setSecondaryColor(brandingDetails.secondaryColor || '#1e293b');
            setTextColor(brandingDetails.textColor || '#1f2937');
            setDocumentTemplate(brandingDetails.documentTemplate || 'default');
            setShowAddressInfo(brandingDetails.showAddressInfo !== false && brandingDetails.showAddressInfo !== 'false');
            setMainLogoUrl(brandingDetails.mainLogoUrl);
            setDocumentLogoUrl(brandingDetails.documentLogoUrl);
            setHeaderImageUrl(brandingDetails.headerImageUrl);
            setFooterImageUrl(brandingDetails.footerImageUrl);
            setStampUrl(brandingDetails.stampUrl);
        } else {
            setPrimaryColor('#239B56');
            setSecondaryColor('#1e293b');
            setTextColor('#1f2937');
            setDocumentTemplate('default');
            setShowAddressInfo(true);
            setMainLogoUrl(null);
            setDocumentLogoUrl(null);
            setHeaderImageUrl(null);
            setFooterImageUrl(null);
            setStampUrl(null);
        }
        setMainLogoFile(null);
        setDocumentLogoFile(null);
        setHeaderImageFile(null);
        setFooterImageFile(null);
        setStampFile(null);
        toast.success('Configuration reset to saved settings');
    };

    // Apply Preset Theme
    const handleApplyPreset = (preset: typeof COLOR_PRESETS[0]) => {
        setPrimaryColor(preset.primary);
        setSecondaryColor(preset.secondary);
        setTextColor(preset.text);
        toast.success(`Applied '${preset.name}' color combination`);
    };

    // Mutation
    const mutation = useMutation({
        mutationFn: updateBrandingDetails,
        onSuccess: () => {
            toast.success('Branding details saved successfully');
            queryClient.invalidateQueries({ queryKey: ['get_branding_detail'] });
        },
        onError: (error: any) => {
            toast.error(error.message || 'Failed to save branding details');
        }
    });

    const handleSave = () => {
        if (!isValidHex(primaryColor) || !isValidHex(secondaryColor) || !isValidHex(textColor)) {
            toast.error('Please correct hex color validation errors before saving');
            return;
        }

        const formData = new FormData();
        formData.append('primaryColor', primaryColor);
        formData.append('secondaryColor', secondaryColor);
        formData.append('textColor', textColor);
        formData.append('documentTemplate', documentTemplate);
        formData.append('showAddressInfo', String(showAddressInfo));

        // Files
        if (mainLogoFile) formData.append('mainLogo', mainLogoFile);
        if (documentLogoFile) formData.append('documentLogo', documentLogoFile);
        if (headerImageFile) formData.append('headerImage', headerImageFile);
        if (footerImageFile) formData.append('footerImage', footerImageFile);
        if (stampFile) formData.append('stamp', stampFile);

        // Fallbacks for URLs if not modified or deleted
        formData.append('mainLogoUrl', mainLogoUrl || '');
        formData.append('documentLogoUrl', documentLogoUrl || '');
        formData.append('headerImageUrl', headerImageUrl || '');
        formData.append('footerImageUrl', footerImageUrl || '');
        formData.append('stampUrl', stampUrl || '');
        mutation.mutate(formData);
    };

    // Determine current active preview URLs
    const activeMainLogo = mainLogoFile ? URL.createObjectURL(mainLogoFile) : mainLogoUrl;
    const activeDocLogo = documentLogoFile ? URL.createObjectURL(documentLogoFile) : documentLogoUrl;
    const activeHeaderImg = headerImageFile ? URL.createObjectURL(headerImageFile) : headerImageUrl;
    const activeFooterImg = footerImageFile ? URL.createObjectURL(footerImageFile) : footerImageUrl;
    const activeStamp = stampFile ? URL.createObjectURL(stampFile) : stampUrl;

    if (isQueryLoading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh', gap: 2 }}>
                <CircularProgress color="primary" />
                <Typography variant="body1">Loading Branding Settings...</Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ p: 3, maxWidth: 1400, margin: '0 auto' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box>
                    <Typography variant="h5" sx={{ fontWeight: 700, color: '#111827' }}>
                        Organization Branding & Customization
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#4B5563', mt: 0.5 }}>
                        Maintain consistent identity across the client dashboard portal and printable customer records.
                    </Typography>
                </Box>

                <Stack direction="row" spacing={1.5}>
                    <Button
                        variant="outlined"
                        color="inherit"
                        startIcon={<RestartAltIcon />}
                        onClick={handleReset}
                        disabled={mutation.isPending}
                        sx={{ border: '1.5px solid #D1D5DB', textTransform: 'none', borderRadius: '8px' }}
                    >
                        Reset Changes
                    </Button>
                    <Button
                        variant="contained"
                        color="primary"
                        startIcon={mutation.isPending ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
                        onClick={handleSave}
                        disabled={mutation.isPending}
                        sx={{ textTransform: 'none', borderRadius: '8px', px: 3 }}
                    >
                        Save Settings
                    </Button>
                </Stack>
            </Box>

            <Divider sx={{ mb: 4 }} />

            <Grid container spacing={4} sx={{ overflowY: 'auto', height: 'calc(100vh - 200px)' }}>
                {/* CONFIGURATOR COLUMN */}
                <Grid item xs={12} md={7} lg={6.5}>
                    <Stack spacing={4}>
                        {/* COLOR SECTION */}
                        <Card variant="outlined" sx={{ borderRadius: '12px', borderColor: '#E5E7EB', overflow: 'visible' }}>
                            <CardContent sx={{ p: 3 }}>
                                <Typography variant="h6" sx={{ fontWeight: 650, color: '#1F2937', display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                    <ColorLensIcon color="primary" />
                                    Brand Colors
                                </Typography>

                                <Grid container spacing={3}>
                                    <Grid item xs={12} sm={4}>
                                        <ColorPickerField
                                            label="Primary Color"
                                            description="Navbar header, primary buttons and key highlights."
                                            value={primaryColor}
                                            onChange={setPrimaryColor}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={4}>
                                        <ColorPickerField
                                            label="Button Text Color"
                                            description="Button text color."
                                            value={secondaryColor}
                                            onChange={setSecondaryColor}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={4}>
                                        <ColorPickerField
                                            label="Text Color"
                                            description="Corporate headings, standard text, and metadata details."
                                            value={textColor}
                                            onChange={setTextColor}
                                        />
                                    </Grid>
                                </Grid>

                                {/* <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid #F3F4F6' }}>
                                    <Typography variant="caption" sx={{ fontWeight: 600, color: '#4B5563', display: 'flex', alignItems: 'center', gap: 0.5, mb: 1.5 }}>
                                        <AutoAwesomeIcon sx={{ fontSize: '0.9rem', color: '#F59E0B' }} />
                                        Quick Preset Palettes
                                    </Typography>
                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                        {COLOR_PRESETS.map((preset) => (
                                            <Tooltip key={preset.name} title={`Apply: ${preset.primary}, ${preset.secondary}, ${preset.text}`}>
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    color="inherit"
                                                    onClick={() => handleApplyPreset(preset)}
                                                    sx={{
                                                        textTransform: 'none',
                                                        fontSize: '0.75rem',
                                                        borderRadius: '6px',
                                                        borderColor: '#E5E7EB',
                                                        py: 0.5,
                                                        px: 1,
                                                        display: 'flex',
                                                        gap: 0.75,
                                                        alignItems: 'center'
                                                    }}
                                                >
                                                    <Box sx={{ display: 'flex', gap: 0.25 }}>
                                                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: preset.primary }} />
                                                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: preset.secondary }} />
                                                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: preset.text }} />
                                                    </Box>
                                                    {preset.name}
                                                </Button>
                                            </Tooltip>
                                        ))}
                                    </Box>
                                </Box> */}
                            </CardContent>
                        </Card>

                        {/* BRAND IMAGES SECTION */}
                        <Card variant="outlined" sx={{ borderRadius: '12px', borderColor: '#E5E7EB' }}>
                            <CardContent sx={{ p: 3 }}>
                                <Typography variant="h6" sx={{ fontWeight: 650, color: '#1F2937', display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                                    <PaletteIcon color="primary" />
                                    Identity & Document Images
                                </Typography>

                                <Grid container spacing={3}>
                                    <Grid item xs={12} sm={6}>
                                        <ImageDropzone
                                            label="Main Logo"
                                            description="Displayed on the main web portal navigation bar. Prefer horizontal layouts."
                                            imageUrl={mainLogoUrl}
                                            file={mainLogoFile}
                                            onSelectFile={setMainLogoFile}
                                            onClear={() => {
                                                setMainLogoFile(null);
                                                setMainLogoUrl(null);
                                            }}
                                            previewHeight={80}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <ImageDropzone
                                            label="Document Logo"
                                            description="Renders inside PDF document sheets and customer receipts. Prefer square layout."
                                            imageUrl={documentLogoUrl}
                                            file={documentLogoFile}
                                            onSelectFile={setDocumentLogoFile}
                                            onClear={() => {
                                                setDocumentLogoFile(null);
                                                setDocumentLogoUrl(null);
                                            }}
                                            previewHeight={80}
                                        />
                                    </Grid>
                                    <Grid item xs={12}>
                                        <ImageDropzone
                                            label="Header Image (Banner)"
                                            description="Wide header banner printed at the very top of official corporate sheets."
                                            imageUrl={headerImageUrl}
                                            file={headerImageFile}
                                            onSelectFile={setHeaderImageFile}
                                            onClear={() => {
                                                setHeaderImageFile(null);
                                                setHeaderImageUrl(null);
                                            }}
                                            previewHeight={80}
                                        />
                                    </Grid>
                                    <Grid item xs={12}>
                                        <ImageDropzone
                                            label="Footer Image (Banner)"
                                            description="Wide footer banner printed at the very bottom edge of corporate sheets."
                                            imageUrl={footerImageUrl}
                                            file={footerImageFile}
                                            onSelectFile={setFooterImageFile}
                                            onClear={() => {
                                                setFooterImageFile(null);
                                                setFooterImageUrl(null);
                                            }}
                                            previewHeight={85}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <ImageDropzone
                                            label="Authorized Stamp"
                                            description="Corporate ink seal/stamp overlayed digitally in signature sections (transparent PNG recommended)."
                                            imageUrl={stampUrl}
                                            file={stampFile}
                                            onSelectFile={setStampFile}
                                            onClear={() => {
                                                setStampFile(null);
                                                setStampUrl(null);
                                            }}
                                            previewHeight={90}
                                        />
                                    </Grid>
                                </Grid>
                            </CardContent>
                        </Card>

                        {/* DOCUMENT TEMPLATE SECTION */}
                        <Card variant="outlined" sx={{ borderRadius: '12px', borderColor: '#E5E7EB' }}>
                            <CardContent sx={{ p: 3 }}>
                                <Typography variant="h6" sx={{ fontWeight: 650, color: '#1F2937', display: 'flex', alignItems: 'center', gap: 1, mb: 0.75 }}>
                                    <ReceiptLongIcon color="primary" />
                                    Document Template
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                    Choose the default layout applied to document previews and exported PDFs across your organization.
                                </Typography>

                                <Box
                                    sx={{
                                        mb: 2.5,
                                        px: 1.75,
                                        py: 1.25,
                                        borderRadius: '10px',
                                        border: '1px solid #E5E7EB',
                                        backgroundColor: '#F9FAFB',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        gap: 2,
                                    }}
                                >
                                    <Box>
                                        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#111827' }}>
                                            Show Company Address Details
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            Display Website, Woreda, E-mail, Specific Location, Phone, and House No. below the header across all templates.
                                        </Typography>
                                    </Box>
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                checked={showAddressInfo}
                                                onChange={(e) => setShowAddressInfo(e.target.checked)}
                                                color="primary"
                                            />
                                        }
                                        label={showAddressInfo ? 'On' : 'Off'}
                                        labelPlacement="start"
                                        sx={{ m: 0, flexShrink: 0 }}
                                    />
                                </Box>

                                <Grid container spacing={1.5}>
                                    {DOCUMENT_TEMPLATES.map((tpl) => {
                                        const isSelected = documentTemplate === tpl.id;
                                        return (
                                            <Grid item xs={12} sm={6} key={tpl.id}>
                                                <Box
                                                    onClick={() => setDocumentTemplate(tpl.id)}
                                                    sx={{
                                                        p: 1.75,
                                                        height: '100%',
                                                        borderRadius: '10px',
                                                        cursor: 'pointer',
                                                        border: isSelected ? `2px solid ${primaryColor}` : '1px solid #E5E7EB',
                                                        backgroundColor: isSelected ? `${primaryColor}0D` : '#FFFFFF',
                                                        transition: 'all 0.15s ease',
                                                        '&:hover': {
                                                            borderColor: primaryColor,
                                                        },
                                                    }}
                                                >
                                                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
                                                        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#111827' }}>
                                                            {tpl.name}
                                                        </Typography>
                                                        {isSelected && (
                                                            <Box
                                                                sx={{
                                                                    px: 0.85,
                                                                    py: 0.2,
                                                                    borderRadius: '999px',
                                                                    backgroundColor: primaryColor,
                                                                    color: '#FFFFFF',
                                                                    fontSize: 10,
                                                                    fontWeight: 700,
                                                                }}
                                                            >
                                                                Active
                                                            </Box>
                                                        )}
                                                    </Stack>
                                                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.4 }}>
                                                        {tpl.description}
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                        );
                                    })}
                                </Grid>
                            </CardContent>
                        </Card>

                        {/* DOCUMENT-SPECIFIC TEMPLATE SETTINGS SECTION */}
                        <Card variant="outlined" sx={{ borderRadius: '12px', borderColor: '#E5E7EB', overflow: 'visible' }}>
                            <CardContent sx={{ p: 3 }}>
                                <Typography variant="h6" sx={{ fontWeight: 650, color: '#1F2937', display: 'flex', alignItems: 'center', gap: 1, mb: 0.75 }}>
                                    <ReceiptLongIcon color="primary" />
                                    Document Template Settings
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                                    Assign a specific template per document type across your company. Documents without an assignment use the organization default template.
                                </Typography>

                                <Grid container spacing={2} alignItems="flex-start">
                                    <Grid item xs={12} sm={6}>
                                        <Autocomplete
                                            size="small"
                                            options={documentTypeOptions}
                                            loading={isDocDefsLoading}
                                            groupBy={(option) => option.group}
                                            getOptionLabel={(option) => option.name}
                                            isOptionEqualToValue={(option, value) => option.code === value.code}
                                            value={selectedDocType}
                                            onChange={(_, newValue) => setSelectedDocType(newValue)}
                                            renderInput={(params) => (
                                                <TextField
                                                    {...params}
                                                    label="Document Type"
                                                    placeholder="Select a document type..."
                                                />
                                            )}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <FormControl fullWidth size="small" disabled={!selectedDocType}>
                                            <InputLabel id="doc-specific-template-label">Assigned Template</InputLabel>
                                            <Select
                                                labelId="doc-specific-template-label"
                                                value={selectedDocTemplateId}
                                                label="Assigned Template"
                                                onChange={(e) => setSelectedDocTemplateId(e.target.value as DocumentTemplateId)}
                                            >
                                                {DOCUMENT_TEMPLATES.map((tpl) => (
                                                    <MenuItem key={tpl.id} value={tpl.id}>
                                                        {tpl.name}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </Grid>
                                </Grid>

                                <Stack direction="row" spacing={1.5} justifyContent="flex-end" sx={{ mt: 2 }}>
                                    {selectedDocType && savedDocumentTemplates.some((item: any) => item.docCode === selectedDocType.code) && (
                                        <Button
                                            size="small"
                                            variant="outlined"
                                            color="inherit"
                                            disabled={saveDocTemplateMutation.isPending}
                                            onClick={() => handleResetDocTemplate(selectedDocType.code, selectedDocType.name)}
                                            sx={{ textTransform: 'none', borderRadius: '8px' }}
                                        >
                                            Use Default
                                        </Button>
                                    )}
                                    <Button
                                        size="small"
                                        variant="contained"
                                        color="primary"
                                        disabled={!selectedDocType || !selectedDocTemplateId || saveDocTemplateMutation.isPending}
                                        startIcon={saveDocTemplateMutation.isPending ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
                                        onClick={handleSaveDocTemplate}
                                        sx={{ textTransform: 'none', borderRadius: '8px', px: 2.5 }}
                                    >
                                        Save Assignment
                                    </Button>
                                </Stack>

                                <Divider sx={{ my: 2.5 }} />

                                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#111827', mb: 1.5 }}>
                                    Configured Document Templates
                                </Typography>

                                {isDocTemplateConfigLoading ? (
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 2 }}>
                                        <CircularProgress size={18} />
                                        <Typography variant="caption" color="text.secondary">
                                            Loading saved template assignments...
                                        </Typography>
                                    </Box>
                                ) : savedDocumentTemplates.length === 0 ? (
                                    <Typography variant="caption" color="text.secondary">
                                        No document-specific template assignments configured yet.
                                    </Typography>
                                ) : (
                                    <TableContainer sx={{ border: '1px solid #E5E7EB', borderRadius: '8px' }}>
                                        <Table size="small">
                                            <TableHead>
                                                <TableRow sx={{ bgcolor: '#F9FAFB' }}>
                                                    <TableCell sx={{ fontWeight: 700, fontSize: 12 }}>Document Type</TableCell>
                                                    <TableCell sx={{ fontWeight: 700, fontSize: 12 }}>Assigned Template</TableCell>
                                                    <TableCell align="right" sx={{ fontWeight: 700, fontSize: 12 }}>Actions</TableCell>
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {savedDocumentTemplates.map((row: any) => (
                                                    <TableRow
                                                        key={row.docCode}
                                                        hover
                                                        sx={{ cursor: 'pointer' }}
                                                        onClick={() => {
                                                            const matched = documentTypeOptions.find((d: any) => d.code === row.docCode);
                                                            setSelectedDocType(
                                                                matched || { code: row.docCode, name: row.docName, group: row.docGroup || 'Documents' }
                                                            );
                                                            setSelectedDocTemplateId(row.templateId as DocumentTemplateId);
                                                        }}
                                                    >
                                                        <TableCell sx={{ fontSize: 12.5 }}>
                                                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                                {row.docName}
                                                            </Typography>
                                                        </TableCell>
                                                        <TableCell sx={{ fontSize: 12.5 }}>
                                                            <Chip label={row.templateName} size="small" color="primary" variant="outlined" />
                                                        </TableCell>
                                                        <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                                                            <IconButton
                                                                size="small"
                                                                color="error"
                                                                disabled={saveDocTemplateMutation.isPending}
                                                                onClick={() => handleResetDocTemplate(row.docCode, row.docName)}
                                                            >
                                                                <DeleteIcon fontSize="small" />
                                                            </IconButton>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                )}
                            </CardContent>
                        </Card>
                    </Stack>
                </Grid>

                {/* LIVE PREVIEW COLUMN */}
                <Grid item xs={12} md={5} lg={5.5}>
                    <Box sx={{ position: 'sticky', top: 24 }}>
                        <Card variant="outlined" sx={{ borderRadius: '12px', borderColor: '#E5E7EB', overflow: 'hidden' }}>
                            <Box sx={{ borderBottom: '1px solid #E5E7EB', px: 2, pt: 1, backgroundColor: '#F9FAFB' }}>
                                <Tabs
                                    value={previewTab}
                                    onChange={(_, val) => setPreviewTab(val)}
                                    textColor="primary"
                                    indicatorColor="primary"
                                >
                                    <Tab
                                        label="Portal Mockup"
                                        icon={<WebIcon sx={{ fontSize: '1.1rem' }} />}
                                        iconPosition="start"
                                        sx={{ textTransform: 'none', fontWeight: 600, minHeight: 48 }}
                                    />
                                    <Tab
                                        label="Document Template"
                                        icon={<ReceiptLongIcon sx={{ fontSize: '1.1rem' }} />}
                                        iconPosition="start"
                                        sx={{ textTransform: 'none', fontWeight: 600, minHeight: 48 }}
                                    />
                                </Tabs>
                            </Box>

                            {/* WEB PORTAL PREVIEW */}
                            {previewTab === 0 && (
                                <Box sx={{ p: 2.5, backgroundColor: '#F3F4F6', minHeight: 450 }}>
                                    {/* Mock Browser Frame */}
                                    <Paper elevation={3} sx={{ borderRadius: '8px', overflow: 'hidden', border: '1px solid #E5E7EB' }}>
                                        {/* Browser Header dots */}
                                        <Box sx={{ backgroundColor: '#E5E7EB', py: 1, px: 2, display: 'flex', gap: 0.75, alignItems: 'center' }}>
                                            <Box sx={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#EF4444' }} />
                                            <Box sx={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#F59E0B' }} />
                                            <Box sx={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#10B981' }} />
                                            <Box sx={{ flexGrow: 1, mx: 4, backgroundColor: '#FFFFFF', borderRadius: '4px', height: 18, display: 'flex', alignItems: 'center', px: 1 }}>
                                                <Typography variant="caption" sx={{ fontSize: 9, color: '#9CA3AF' }}>portal.4loopstock.com/dashboard</Typography>
                                            </Box>
                                        </Box>

                                        {/* Web Application Frame */}
                                        <Box sx={{ display: 'flex', flexDirection: 'column', height: 380, backgroundColor: '#F8FAFC' }}>
                                            {/* Navbar */}
                                            <Box sx={{ height: 48, backgroundColor: '#FFFFFF', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', px: 2, justifyContent: 'space-between' }}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    {activeMainLogo ? (
                                                        <img src={activeMainLogo} alt="Logo" style={{ height: 24, objectFit: 'contain' }} />
                                                    ) : (
                                                        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: primaryColor }}>
                                                            Your Company
                                                        </Typography>
                                                    )}
                                                </Box>
                                                <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                                                    <Box sx={{ width: 22, height: 22, borderRadius: '50%', backgroundColor: '#E2E8F0' }} />
                                                    <Box sx={{ width: 12, height: 12, backgroundColor: primaryColor, borderRadius: '3px' }} />
                                                </Box>
                                            </Box>

                                            {/* Body */}
                                            <Box sx={{ display: 'flex', flexGrow: 1 }}>
                                                {/* Sidebar */}
                                                <Box sx={{ width: 100, backgroundColor: secondaryColor, p: 1.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                                    <Box sx={{ height: 6, width: '80%', backgroundColor: '#FFFFFF', opacity: 0.25, borderRadius: '3px' }} />
                                                    <Box sx={{ height: 6, width: '60%', backgroundColor: '#FFFFFF', opacity: 0.15, borderRadius: '3px' }} />
                                                    <Box sx={{ height: 6, width: '70%', backgroundColor: '#FFFFFF', opacity: 0.15, borderRadius: '3px' }} />
                                                    <Box sx={{ height: 6, width: '50%', backgroundColor: '#FFFFFF', opacity: 0.15, borderRadius: '3px' }} />
                                                </Box>

                                                {/* Content */}
                                                <Box sx={{ flexGrow: 1, p: 2, overflow: 'hidden' }}>
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                                        <Typography sx={{ fontSize: 13, fontWeight: 700, color: textColor }}>Dashboard</Typography>
                                                        <Button
                                                            size="small"
                                                            sx={{
                                                                backgroundColor: primaryColor,
                                                                '&:hover': { backgroundColor: primaryColor },
                                                                fontSize: 9,
                                                                py: 0.25,
                                                                px: 1,
                                                                borderRadius: '4px',
                                                                color: '#FFFFFF'
                                                            }}
                                                        >
                                                            New Invoice
                                                        </Button>
                                                    </Box>

                                                    <Grid container spacing={1.5} sx={{ mb: 2 }}>
                                                        <Grid item xs={6}>
                                                            <Paper sx={{ p: 1.5, borderRadius: '6px', border: '1px solid #E2E8F0' }}>
                                                                <Typography variant="caption" sx={{ color: '#64748B', display: 'block', fontSize: 9 }}>Stock Balance</Typography>
                                                                <Typography sx={{ fontSize: 14, fontWeight: 700, color: textColor, mt: 0.25 }}>$14,250.00</Typography>
                                                            </Paper>
                                                        </Grid>
                                                        <Grid item xs={6}>
                                                            <Paper sx={{ p: 1.5, borderRadius: '6px', border: '1px solid #E2E8F0' }}>
                                                                <Typography variant="caption" sx={{ color: '#64748B', display: 'block', fontSize: 9 }}>Suppliers</Typography>
                                                                <Typography sx={{ fontSize: 14, fontWeight: 700, color: textColor, mt: 0.25 }}>42 Units</Typography>
                                                            </Paper>
                                                        </Grid>
                                                    </Grid>

                                                    <Paper sx={{ p: 1.5, borderRadius: '6px', border: '1px solid #E2E8F0' }}>
                                                        <Typography sx={{ fontSize: 10, fontWeight: 650, color: textColor, mb: 1 }}>Recent Activities</Typography>
                                                        <Stack spacing={0.75}>
                                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                                <Box sx={{ width: '40%', height: 5, backgroundColor: '#E2E8F0', borderRadius: '3px' }} />
                                                                <Box sx={{ width: 14, height: 5, backgroundColor: primaryColor, opacity: 0.8, borderRadius: '3px' }} />
                                                            </Box>
                                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                                <Box sx={{ width: '55%', height: 5, backgroundColor: '#E2E8F0', borderRadius: '3px' }} />
                                                                <Box sx={{ width: 14, height: 5, backgroundColor: primaryColor, opacity: 0.8, borderRadius: '3px' }} />
                                                            </Box>
                                                        </Stack>
                                                    </Paper>
                                                </Box>
                                            </Box>
                                        </Box>
                                    </Paper>
                                </Box>
                            )}

                            {/* PRINT DOCUMENT PREVIEW */}
                            {previewTab === 1 && (
                                <Box sx={{ p: 2.5, backgroundColor: '#E5E7EB', minHeight: 450, display: 'flex', justifyContent: 'center' }}>
                                    {/* Simulated Paper A4 sheet */}
                                    <Paper
                                        elevation={3}
                                        sx={{
                                            width: '100%',
                                            maxWidth: 420,
                                            minHeight: 520,
                                            backgroundColor: '#FFFFFF',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            position: 'relative',
                                            overflow: 'hidden',
                                            pb: activeFooterImg ? 6 : 4
                                        }}
                                    >
                                        {/* Header Banner Image */}
                                        {activeHeaderImg ? (
                                            <Box
                                                component="img"
                                                src={activeHeaderImg}
                                                alt="Header Banner"
                                                sx={{ width: '100%', height: 50, objectFit: 'cover' }}
                                            />
                                        ) : (
                                            <Box sx={{ width: '100%', height: 8, backgroundColor: primaryColor }} />
                                        )}

                                        <Box sx={{ p: 2.5, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                                            {/* Logo & Company Metadata row */}
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                                                {activeDocLogo ? (
                                                    <Box
                                                        component="img"
                                                        src={activeDocLogo}
                                                        alt="Document Logo"
                                                        sx={{ height: 36, maxWidth: 100, objectFit: 'contain' }}
                                                    />
                                                ) : (
                                                    <Box sx={{ width: 36, height: 36, border: '1px dashed #CCC', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '4px' }}>
                                                        <Typography sx={{ fontSize: 7, color: '#999' }}>Logo</Typography>
                                                    </Box>
                                                )}

                                                <Box sx={{ textAlign: 'right' }}>
                                                    <Typography sx={{ fontSize: 9, fontWeight: 700, color: textColor }}>Your Company plc.</Typography>
                                                    <Typography sx={{ fontSize: 7, color: '#64748B', lineHeight: 1.3 }}>
                                                        Megenagna City Square Mall<br />
                                                        info@4loop.tech | +251927784322
                                                    </Typography>
                                                </Box>
                                            </Box>

                                            <Divider sx={{ borderColor: primaryColor, borderWidth: 1, mb: 1.5 }} />

                                            {/* Invoice details */}
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                                <Box>
                                                    <Typography sx={{ fontSize: 7, color: '#64748B' }}>BILL TO:</Typography>
                                                    <Typography sx={{ fontSize: 8, fontWeight: 700, color: textColor }}>Acme Enterprise LLC</Typography>
                                                    <Typography sx={{ fontSize: 7, color: '#64748B' }}>120 Pine Street, NY</Typography>
                                                </Box>
                                                <Box sx={{ textAlign: 'right' }}>
                                                    <Typography sx={{ fontSize: 10, fontWeight: 800, color: primaryColor }}>INVOICE</Typography>
                                                    <Typography sx={{ fontSize: 7, color: '#64748B' }}>INV-2026-9042</Typography>
                                                    <Typography sx={{ fontSize: 7, color: '#64748B' }}>Date: July 30, 2026</Typography>
                                                </Box>
                                            </Box>

                                            {/* Mock Table */}
                                            <Box sx={{ borderRadius: '4px', overflow: 'hidden', border: '1px solid #E2E8F0', mb: 2 }}>
                                                {/* Table Header */}
                                                <Box sx={{ backgroundColor: primaryColor, p: 0.5, display: 'flex', justifyContent: 'space-between' }}>
                                                    <Typography sx={{ fontSize: 7, fontWeight: 700, color: '#FFFFFF', width: '60%', pl: 0.5 }}>Description</Typography>
                                                    <Typography sx={{ fontSize: 7, fontWeight: 700, color: '#FFFFFF', width: '15%', textAlign: 'center' }}>Qty</Typography>
                                                    <Typography sx={{ fontSize: 7, fontWeight: 700, color: '#FFFFFF', width: '25%', textAlign: 'right', pr: 0.5 }}>Total</Typography>
                                                </Box>

                                                {/* Table Rows */}
                                                <Box sx={{ p: 0.5, borderBottom: '1px solid #F1F5F9', display: 'flex', justifyContent: 'space-between' }}>
                                                    <Typography sx={{ fontSize: 7, color: textColor, width: '60%', pl: 0.5 }}>Hardware Supply & Licensing</Typography>
                                                    <Typography sx={{ fontSize: 7, color: textColor, width: '15%', textAlign: 'center' }}>12</Typography>
                                                    <Typography sx={{ fontSize: 7, color: textColor, width: '25%', textAlign: 'right', pr: 0.5 }}>$1,440.00</Typography>
                                                </Box>
                                                <Box sx={{ p: 0.5, display: 'flex', justifyContent: 'space-between' }}>
                                                    <Typography sx={{ fontSize: 7, color: textColor, width: '60%', pl: 0.5 }}>Cloud Analytics Node Setups</Typography>
                                                    <Typography sx={{ fontSize: 7, color: textColor, width: '15%', textAlign: 'center' }}>2</Typography>
                                                    <Typography sx={{ fontSize: 7, color: textColor, width: '25%', textAlign: 'right', pr: 0.5 }}>$660.00</Typography>
                                                </Box>
                                            </Box>

                                            {/* Table totals */}
                                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 3 }}>
                                                <Box sx={{ width: 140, display: 'flex', flexDirection: 'column', gap: 0.25 }}>
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                        <Typography sx={{ fontSize: 7, color: '#64748B' }}>Subtotal:</Typography>
                                                        <Typography sx={{ fontSize: 7, color: textColor }}>$2,100.00</Typography>
                                                    </Box>
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                        <Typography sx={{ fontSize: 7, color: '#64748B' }}>Tax (15%):</Typography>
                                                        <Typography sx={{ fontSize: 7, color: textColor }}>$315.00</Typography>
                                                    </Box>
                                                    <Divider sx={{ my: 0.25 }} />
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                        <Typography sx={{ fontSize: 8, fontWeight: 700, color: primaryColor }}>Grand Total:</Typography>
                                                        <Typography sx={{ fontSize: 8, fontWeight: 800, color: primaryColor }}>$2,415.00</Typography>
                                                    </Box>
                                                </Box>
                                            </Box>

                                            {/* Stamp and Signature Area */}
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mt: 'auto', pt: 2 }}>
                                                <Box sx={{ maxWidth: '60%' }}>
                                                    <Typography sx={{ fontSize: 6, color: '#94A3B8' }}>* This is a computer generated document and does not require manual ink signatures.</Typography>
                                                </Box>

                                                <Box sx={{ position: 'relative', width: 100, height: 40, borderBottom: '1px solid #CBD5E1', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center' }}>
                                                    <Typography sx={{ fontSize: 6, color: '#94A3B8', mb: 0.25 }}>Authorized Signature</Typography>
                                                    {activeStamp && (
                                                        <Box
                                                            component="img"
                                                            src={activeStamp}
                                                            alt="Authorization Stamp"
                                                            sx={{
                                                                position: 'absolute',
                                                                top: -24,
                                                                left: 10,
                                                                width: 48,
                                                                height: 48,
                                                                objectFit: 'contain',
                                                                transform: 'rotate(-10deg)',
                                                                opacity: 0.8,
                                                                pointerEvents: 'none'
                                                            }}
                                                        />
                                                    )}
                                                </Box>
                                            </Box>
                                        </Box>

                                        {/* Footer Banner Image */}
                                        {activeFooterImg && (
                                            <Box
                                                component="img"
                                                src={activeFooterImg}
                                                alt="Footer Banner"
                                                sx={{ width: '100%', height: 32, objectFit: 'cover', position: 'absolute', bottom: 0, left: 0 }}
                                            />
                                        )}
                                    </Paper>
                                </Box>
                            )}
                        </Card>
                    </Box>
                </Grid>
            </Grid>
        </Box>
    );
}
