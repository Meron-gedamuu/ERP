import { Close } from "@mui/icons-material";
import { Box, Stack, Typography, IconButton, Divider, Paper, Grid, useTheme } from "@mui/material";
import useSmallScreen from "../../Utils/hooks/useSmallScreen";
import { useQuery } from "@tanstack/react-query";
import getItemDetailForDocument from "../../api/Warehouse/item/getItemDetailForDocument";
import { useEffect, useState } from "react";
import { randomId } from "@mui/x-data-grid-generator";
import { SetBaseItem, SetVariant } from "./documentPrepareForm";
import { ISelectedItems } from "./bulkItems";
interface LineitemSubstitutesProps {
    onClose: () => void;
    handleSubstituteSelection: (rowId: string, ...rowDetails: {
        [key: string]: any;
    }[]) => void
    lineitemId: string,
    substituteData: {
        id: string,
        code: string,
        name: string,
    }[],
    documentDef: string,
    existingQty: string,
    enableUomConversion: boolean,
    valueIsTaxInclusive: boolean,
    valueType: string,
    selectedItemCode?: string,
    updateSelectedItem?: (id: string, row: ISelectedItems) => void
}
export default function LineItemSubstitutes(props: LineitemSubstitutesProps) {
    const { smallScreen } = useSmallScreen();
    const { onClose, substituteData, lineitemId, handleSubstituteSelection, documentDef, existingQty, enableUomConversion, valueIsTaxInclusive, valueType, updateSelectedItem, selectedItemCode } = props;
    const [selectedSubstituteItem, setSelectedSubstituteItem] = useState<string>('');
    const theme = useTheme();
    const { data: selectedSubstituteItemDetail, isLoading: selectedSubstituteItemDetailLoading, isSuccess } = useQuery({
        queryKey: ['substitute_item_details', selectedSubstituteItem],
        queryFn: () => getItemDetailForDocument({
            itemCodes: selectedSubstituteItem,
            documentDef: documentDef,
        }),
        enabled: Boolean(selectedSubstituteItem)
    })
    useEffect(() => {
        if (isSuccess) {
            if (Array.isArray(selectedSubstituteItemDetail) && selectedSubstituteItemDetail.length > 0) {
                const subData = selectedSubstituteItemDetail[0];
                const articleType = subData?.article_info?.gslType
                const set = subData?.article_info?.package
                let setBaseItems: SetBaseItem[] = [];
                let setVariantItems: SetVariant[] = []
                if (Array.isArray(set?.package_item) && set?.package_item?.length > 0) {
                    setBaseItems = set?.package_item?.map((pItem: any) => ({
                        code: pItem?.code,
                        name: pItem?.name,
                        quantity: pItem?.quantity,
                    }))
                }
                if (Array.isArray(set?.variation) && set?.variation?.length > 0) {
                    setVariantItems = set?.variation?.map((v: any) => (
                        {
                            id: v?.id,
                            description: v?.description,
                            items: v?.items?.map((vItem: any) => ({
                                id: randomId(),
                                code: vItem?.code,
                                name: vItem?.name,
                                uom: vItem?.uomDescription,
                                quantity: vItem?.quantity
                            }))
                        }
                    ))
                }
                const itemDetail = subData
                const substitutes = itemDetail?.article_info?.replacement
                let itemSubs: any[] = []
                if (Array.isArray(substitutes) && substitutes?.length > 0) {
                    itemSubs = substitutes?.map((sub: any) => ({
                        code: sub?.code,
                        name: sub?.name,
                        id: randomId(),
                    }))
                }
                const code = itemDetail?.article_info?.code
                const name = itemDetail?.article_info?.name
                const category = itemDetail?.article_info?.prefdescription
                const conversionFactor = (enableUomConversion && itemDetail?.conversion_definition?.at(0)?.toQty) ? itemDetail?.conversion_definition?.at(0)?.toQty : 1
                const itemValue = (itemDetail?.article_info?.value * conversionFactor) || 0
                const itemTaxValue = Number(itemDetail?.article_info?.tax?.at(0)?.taxAmount)
                const itemTaxDescription = itemDetail?.article_info?.tax?.at(0)?.taxDescription
                const itemTaxId = itemDetail?.article_info?.tax?.at(0)?.taxCode
                const calculatedUnitPrice = valueIsTaxInclusive ? (Number(itemValue) / (1 + itemTaxValue / 100)) || 0 : Number(itemValue) || 0
                const totalAmount = valueType === 'NotApplicable' ? 0 : valueIsTaxInclusive ? ((Number(itemValue)) / (1 + (itemTaxValue! / 100))) * Number(existingQty) : Number(itemValue) * Number(existingQty)
                const taxAmount = valueType === 'NotApplicable' ? 0 :
                    valueIsTaxInclusive ?
                        ((Number(itemValue)) / (1 + (itemTaxValue / 100)) * (itemTaxValue / 100)) * Number(existingQty)
                        :
                        ((itemTaxValue / 100) * (Number(itemValue))) * Number(existingQty)
                const itemImage = itemDetail?.article_info?.attachment?.map((attachment: any) => ({ url: attachment.url, key: attachment.key }))
                const defaultItemUomCode = itemDetail?.article_info?.uom || ''
                const defaultItemUomDescription = itemDetail?.article_info?.description
                const defaultUomDetail = {
                    description: defaultItemUomDescription,
                    value: defaultItemUomCode,
                    conversionFactor: 1,
                }
                const conversionUomsDetail = itemDetail?.conversion_definition?.map((conv: any) => (
                    {
                        description: conv?.description,
                        value: conv?.fromUOM,
                        conversionFactor: conv?.toQty,
                    }
                ))
                const itemUoms = [...conversionUomsDetail, defaultUomDetail]
                const conversionUomCodes1 = itemDetail?.conversion_definition?.map((conversion: any) => conversion.fromUOM) || []
                const conversionUomCodes = enableUomConversion ? [...conversionUomCodes1, defaultItemUomCode] : []
                const defaultUomCode = enableUomConversion ? conversionUomCodes?.at(0) || '' : defaultItemUomCode
                const defaultUomDescription = enableUomConversion && itemDetail?.conversion_definition?.at(0)?.description ? itemDetail?.conversion_definition?.at(0)?.description : defaultItemUomDescription
                handleSubstituteSelection(
                    lineitemId,
                    { name: 'itemCode', value: code },
                    { name: 'description', value: name },
                    { name: 'itemCategory', value: category },
                    { name: 'unitAmnt', value: itemValue },
                    { name: 'unitPrice', value: calculatedUnitPrice },
                    { name: 'totalAmount', value: totalAmount },
                    { name: 'taxAmount', value: taxAmount },
                    { name: 'imageUrl', value: itemImage ? itemImage : [] },
                    { name: 'defaultUomCode', value: defaultUomCode },
                    { name: 'conversionUomCodes', value: conversionUomCodes ? conversionUomCodes : [] },
                    { name: 'uomDesc', value: defaultUomDescription },
                    { name: 'uomCode', value: defaultUomCode },
                    { name: 'taxId', value: itemTaxId },
                    { name: 'taxDescription', value: itemTaxDescription },
                    { name: 'taxValue', value: itemTaxValue },
                    { name: 'conversionFactor', value: conversionFactor },
                    { name: 'uoms', value: itemUoms },
                    { name: 'articleType', value: articleType },
                    { name: 'defaultValue', value: itemDetail?.article_info?.value },
                    { name: 'setInfo', value: { baseItems: setBaseItems, variantItems: setVariantItems } },
                    { name: 'itemSubs', value: itemSubs }

                )
                if (updateSelectedItem && selectedItemCode) {
                    updateSelectedItem(selectedItemCode, {
                        ArticleCode: code,
                        ArticleName: name,
                        preferenceDesc: category,
                        defaultPriceValue: calculatedUnitPrice,
                        qty: Number(existingQty),
                        taxTypeCode: itemTaxId,
                        taxTypeDesc: itemTaxDescription,
                        taxTypeValue: itemTaxValue,
                        uomCode: defaultUomCode,
                        uomDesc: defaultUomDescription,
                        itemSubs,
                    })
                }
            }
            setSelectedSubstituteItem('');
            onClose();
        }
    }, [isSuccess])
    return (
        <Box sx={{ bgcolor: '#F2F2F2', position: 'relative', overflow: 'hidden', height: 900 }}>
            <Stack spacing={2} sx={{ p: 2 }}>
                <Stack
                    direction={'row'}
                    alignItems={'center'}
                    justifyContent={'space-between'}
                >
                    <Typography variant="h6" fontWeight={200}>
                        Select Substitute Items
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
                        substituteData.map((item) => (
                            <Paper
                                key={item.id}
                                variant="outlined"
                                sx={{
                                    p: 2,
                                    mb: 1.5,
                                    borderRadius: 2,
                                    borderColor: theme.palette.grey[300],
                                    backgroundColor: '#ffffff',
                                    pointerEvents: selectedSubstituteItemDetailLoading ? 'none' : 'auto',
                                    opacity: selectedSubstituteItemDetailLoading && selectedSubstituteItem !== item.code ? 0.5 : 1
                                }}
                                onClick={() => {
                                    if (selectedSubstituteItemDetailLoading) {
                                        return;
                                    }
                                    setSelectedSubstituteItem(item.code);
                                }}
                            >
                                <Grid
                                    container
                                    alignItems={'stretch'}
                                    spacing={1.5}
                                    sx={{ my: 1, }}
                                >
                                    <Grid
                                        item
                                        sm={12}
                                        xs={12}
                                    >
                                        <Paper
                                            variant="outlined"
                                            sx={{
                                                width: '100%',
                                                p: 1.5,
                                                borderRadius: 2,
                                                borderColor: theme.palette.grey[300],
                                                transition: 'all 0.15s ease-out',
                                                borderWidth: 1,
                                                '&:hover': {
                                                    transform: 'scale(1.02)',
                                                    cursor: 'pointer',
                                                    borderColor: theme.palette.primary.light,
                                                },
                                                ...(selectedSubstituteItemDetailLoading && selectedSubstituteItem === item.code && {
                                                    borderColor: theme.palette.primary.main,
                                                    borderWidth: 2,
                                                    boxShadow: `0 0 8px ${theme.palette.primary.light}`,
                                                    animation: 'pulse 1.5s infinite',
                                                    '@keyframes pulse': {
                                                        '0%': {
                                                            borderColor: theme.palette.primary.main,
                                                            boxShadow: `0 0 8px ${theme.palette.primary.light}`
                                                        },
                                                        '50%': {
                                                            borderColor: theme.palette.grey[400],
                                                            boxShadow: 'none'
                                                        },
                                                        '100%': {
                                                            borderColor: theme.palette.primary.main,
                                                            boxShadow: `0 0 8px ${theme.palette.primary.light}`
                                                        },
                                                    }
                                                })
                                            }}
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
                                            </Grid>
                                        </Paper>
                                    </Grid>
                                </Grid>
                            </Paper>
                        ))
                    }
                </Box>

            </Stack >
        </Box >
    )
}