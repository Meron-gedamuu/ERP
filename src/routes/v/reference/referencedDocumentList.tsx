import { Box, IconButton, Checkbox, Stack, Typography, useTheme, TableContainer, Table, TableHead, TableRow, TableCell, TableBody, Collapse, Tooltip } from "@mui/material";
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import getLineItemReferenceHistory from "../../../api/document/getLineItemReferenceHistory";
import isSubset from "../../../Utils/isSubset";
import { randomId } from "@mui/x-data-grid-generator";
interface Props {
    documentList: any,
    checkIfItemIsSelected: (lineiItemCode: string) => boolean
    removeFromSelected: (code: string) => void
    handleLineitemSelection: (item: any) => void
    referingDocumentCode: number,
    onAllSelection: (lineitems: any) => void
    onAllRemove: (lineitems: any) => void
    selectedItems: any[],
    resetLineItems?: boolean
    isEdit: boolean,
    getReferedLineitemDetail?: (code: string) => any
    enableAttachment: boolean
    handleAttachmentOpen?: (documentCode: string, documentDef: string) => void,
    gslName?: string,
}
export default function ReferencedDocumentList(props: Props) {
    const {
        documentList,
        checkIfItemIsSelected,
        removeFromSelected,
        handleLineitemSelection,
        referingDocumentCode,
        onAllSelection,
        selectedItems,
        onAllRemove,
        resetLineItems,
        isEdit,
        getReferedLineitemDetail,
        enableAttachment,
        handleAttachmentOpen,
        gslName
    } = props
    const theme = useTheme();
    const [hovered, setHovered] = useState({
        hovered: false,
        id: '',
    })
    const [lineitemsForReferene, setLineItemsForReference] = useState<{
        document: string,
        lineitems: any[]
    }[]>([])
    const [selectedDocument, setSelectedDocument] = useState('')
    const removeFromRefredLineItems = (documentCode: string) => {
        const stateCopy = [...lineitemsForReferene]
        const indexToRemove = lineitemsForReferene?.findIndex(rlt => rlt?.document === documentCode)
        if (indexToRemove !== -1) {
            stateCopy.splice(indexToRemove, 1)
            setLineItemsForReference(stateCopy)
        }
    }
    // to open/close collapses
    const [selectedDocumentsHistory, setSelectedDocumentsHistory] = useState<string[]>([])
    const { data, isFetching } = useQuery({
        queryKey: ['referenced_lineitems', selectedDocument],
        queryFn: () => getLineItemReferenceHistory(selectedDocument, `${referingDocumentCode}`, isEdit),
        enabled: Boolean(selectedDocument),
        refetchOnWindowFocus: false
    })
    const handleAllSelection = (documentCode: string, documentDef: string) => {
        const lineItems = lineitemsForReferene?.find((rlt) => rlt?.document === documentCode)?.lineitems
        const selectedLineItemCodes = selectedItems?.map((selected: any) => selected?.code)
        // filter items if they are already selected
        const filteredLineItems = lineItems?.filter((selected: any) => !selectedLineItemCodes?.includes(selected?.code)).filter((s: any) => s?.has_access)
        if (filteredLineItems) {
            onAllSelection(filteredLineItems?.map((lineItem: any) => (
                {
                    ...lineItem,
                    documentDef,
                    Qty: getReferedLineitemDetail && getReferedLineitemDetail(lineItem?.code)?.Qty ? getReferedLineitemDetail(lineItem?.code)?.Qty : lineItem?.qtyDue,
                    id: randomId(),
                    unitAmt: (getReferedLineitemDetail && getReferedLineitemDetail(lineItem?.code)) ? getReferedLineitemDetail(lineItem?.code)?.unitAmnt : lineItem?.unitAmt || 0,
                    referringLineitemCode: (getReferedLineitemDetail && getReferedLineitemDetail(lineItem?.code)) ? getReferedLineitemDetail(lineItem?.code)?.referringLineitemCode : undefined,
                    totalAmount: (getReferedLineitemDetail && getReferedLineitemDetail(lineItem?.code)) ? getReferedLineitemDetail(lineItem?.code)?.totalAmount : 0,
                    taxAmount: (getReferedLineitemDetail && getReferedLineitemDetail(lineItem?.code)) ? getReferedLineitemDetail(lineItem?.code)?.taxAmount : 0,
                    taxableAmount: (getReferedLineitemDetail && getReferedLineitemDetail(lineItem?.code)) ? getReferedLineitemDetail(lineItem?.code)?.taxableAmount : 0,
                    unitPrice: (getReferedLineitemDetail && getReferedLineitemDetail(lineItem?.code)) ? getReferedLineitemDetail(lineItem?.code)?.unitPrice : 0,
                }
            )))
        }
    }
    // function to check if all lineitems under a document are selected
    const checkIfAllIsSelected = (documentCode: string) => {
        const lineItems = lineitemsForReferene?.find((rlt) => rlt?.document === documentCode)?.lineitems
        if (lineItems) {
            const lineItemCodes = lineItems?.map((selected: any) => selected?.code)
            const selectedLineItemCodes = selectedItems?.map((selected: any) => selected?.code)
            return isSubset(lineItemCodes, selectedLineItemCodes)
        }
        return false
    }
    const handleRemoveAll = (documentCode: string) => {
        const lineItems = lineitemsForReferene?.find((rlt) => rlt?.document === documentCode)?.lineitems
        const lineItemCodes = lineItems?.map((selected: any) => selected?.code)
        // filter items if they are already selected
        const filteredLineItems = selectedItems?.filter((selected: any) => !lineItemCodes?.includes(selected?.code))
        if (filteredLineItems) {
            onAllRemove(filteredLineItems)
        }

    }
    useEffect(() => {
        if (Array.isArray(data) && data?.length > 0) {
            const documentCodeArray = data?.map((d: any) => d?.voucher)
            const documentCode = Array.from(new Set(documentCodeArray))[0]
            const stateCopy = [...lineitemsForReferene]
            // check if there is lineitem data by that document code already
            const existingIndex = stateCopy.findIndex((copy) => copy?.document === documentCode)
            if (existingIndex !== -1) {
                stateCopy.splice(existingIndex, 1, { document: documentCode, lineitems: data })
                setLineItemsForReference(stateCopy)
                return;
            }
            setLineItemsForReference([...lineitemsForReferene, {
                document: documentCode,
                lineitems: data
            }])
        }
    }, [data])
    useEffect(() => {
        if (resetLineItems) {
            setLineItemsForReference([])
        }
    }, [resetLineItems])
    return (
        <>
            <Stack >
                {
                    documentList?.map((document: any) => (
                        <Stack
                            key={document?.code}
                        >
                            <Box
                                key={document?.code}
                                onMouseEnter={() => {
                                    setHovered({
                                        hovered: true,
                                        id: document?.code
                                    })
                                }}
                                onMouseLeave={() => {
                                    setHovered({
                                        hovered: false,
                                        id: ''
                                    })
                                }}
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    mt: 2,
                                    border: '1px solid white',
                                    p: 1,
                                    backgroundColor: '#f1f4f9',
                                    color: '#5E6161',
                                    '&:hover': {
                                        color: '#4382ff'
                                    }
                                }}
                            >
                                <Stack>
                                    {
                                        enableAttachment ? (
                                            <Typography
                                                variant="body1"
                                                sx={{
                                                    cursor: 'pointer',
                                                    textDecoration: 'underline'
                                                }}
                                                onClick={(e) => {
                                                    if (handleAttachmentOpen) {
                                                        handleAttachmentOpen(document?.code, document?.voucherDefinition)
                                                    }
                                                }}
                                            >
                                                {document?.code}
                                            </Typography>
                                        ) :
                                            (
                                                <Typography
                                                    variant="body1">
                                                    {document?.code}
                                                </Typography>
                                            )
                                    }
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Typography variant="body2">
                                            Date: {new Date(document?.IssuedDate).toDateString()}
                                        </Typography>
                                        <Typography variant="body2">
                                            User: {document?.userName}
                                        </Typography>
                                        <Typography variant="body2">
                                            {gslName || 'Consignee'} : {document?.Name}
                                        </Typography>
                                    </Box>
                                </Stack>
                                <IconButton
                                    sx={{
                                        visibility: (hovered.hovered && (hovered.id === document?.code)) ? 'visible' : 'hidden'
                                    }}
                                    onClick={() => {
                                        if (selectedDocument === document?.code) {
                                            setSelectedDocument('')
                                            setSelectedDocumentsHistory(selectedDocumentsHistory?.filter(sd => sd !== document?.code))
                                            removeFromRefredLineItems(document?.code)
                                            return;
                                        }
                                        setSelectedDocument(document?.code)
                                        setSelectedDocumentsHistory([...selectedDocumentsHistory, document?.code])
                                    }}
                                >
                                    <KeyboardArrowDownIcon />
                                </IconButton>

                            </Box>
                            {
                                selectedDocumentsHistory?.includes(document?.code) && (
                                    <Collapse in={selectedDocumentsHistory?.includes(document?.code)}>
                                        <Stack
                                            spacing={1}
                                            sx={{ p: .5, }}
                                        >
                                            {
                                                isFetching ? (
                                                    <Typography variant="caption">
                                                        Loading...
                                                    </Typography>
                                                ) :
                                                    (
                                                        <TableContainer>
                                                            <Table size='small'>
                                                                <TableHead>
                                                                    <TableRow>
                                                                        <TableCell>
                                                                            Item
                                                                        </TableCell>
                                                                        <TableCell>
                                                                            Qty
                                                                        </TableCell>
                                                                        <TableCell>
                                                                            Remaining Qty
                                                                        </TableCell>
                                                                        <TableCell>
                                                                            Consumed Qty
                                                                        </TableCell>
                                                                        <TableCell>
                                                                            <Tooltip
                                                                                title="Select all"
                                                                            >
                                                                                <Checkbox
                                                                                    size="small"
                                                                                    onClick={() => {
                                                                                        if (checkIfAllIsSelected(document?.code)) {
                                                                                            handleRemoveAll(document?.code)
                                                                                            return;
                                                                                        }
                                                                                        handleAllSelection(document?.code, document?.voucherDefinition)
                                                                                    }}
                                                                                    checked={checkIfAllIsSelected(document?.code)}
                                                                                />
                                                                            </Tooltip>
                                                                        </TableCell>
                                                                    </TableRow>
                                                                </TableHead>
                                                                <TableBody>
                                                                    {
                                                                        lineitemsForReferene?.find((rl) => rl.document === document?.code)
                                                                            ?.lineitems
                                                                            ?.filter((referedItem: any) => referedItem?.qtyDue > 0 || isEdit)
                                                                            ?.map((lineItem: any) => (
                                                                                <TableRow
                                                                                    key={lineItem?.code}
                                                                                >
                                                                                    <TableCell
                                                                                        sx={{
                                                                                            color: checkIfItemIsSelected(lineItem?.code) ? theme.palette.primary.main : ''

                                                                                        }}
                                                                                    >
                                                                                        {
                                                                                            lineItem.name
                                                                                        }
                                                                                    </TableCell>
                                                                                    <TableCell
                                                                                        sx={{
                                                                                            color: checkIfItemIsSelected(lineItem?.code) ? theme.palette.primary.main : ''

                                                                                        }}
                                                                                    >
                                                                                        {
                                                                                            Number(lineItem.quantity)
                                                                                        }
                                                                                    </TableCell>
                                                                                    <TableCell
                                                                                        sx={{
                                                                                            color: checkIfItemIsSelected(lineItem?.code) ? theme.palette.primary.main : ''

                                                                                        }}
                                                                                    >
                                                                                        {
                                                                                            lineItem.qtyDue
                                                                                        }
                                                                                    </TableCell>
                                                                                    <TableCell
                                                                                        sx={{
                                                                                            color: checkIfItemIsSelected(lineItem?.code) ? theme.palette.primary.main : ''

                                                                                        }}
                                                                                    >
                                                                                        {
                                                                                            lineItem.qtyConsumed
                                                                                        }
                                                                                    </TableCell>
                                                                                    <TableCell>
                                                                                        <Checkbox
                                                                                            size="small"
                                                                                            onClick={(e) => {
                                                                                                if (checkIfItemIsSelected(lineItem?.code)) {
                                                                                                    removeFromSelected(lineItem?.code)
                                                                                                    return;
                                                                                                }
                                                                                                handleLineitemSelection(
                                                                                                    {
                                                                                                        ...lineItem,
                                                                                                        Qty: (getReferedLineitemDetail && getReferedLineitemDetail(lineItem?.code)) ? getReferedLineitemDetail(lineItem?.code)?.Qty : lineItem?.qtyDue,
                                                                                                        id: randomId(),
                                                                                                        qtyDue: (getReferedLineitemDetail && getReferedLineitemDetail(lineItem?.code)) ? Number(lineItem?.qtyDue) + Number(getReferedLineitemDetail(lineItem?.code)?.Qty) : lineItem?.qtyDue, documentDef: document?.voucherDefinition,
                                                                                                        unitAmt: (getReferedLineitemDetail && getReferedLineitemDetail(lineItem?.code)) ? getReferedLineitemDetail(lineItem?.code)?.unitAmnt : lineItem?.unitAmt,
                                                                                                        referringLineitemCode: (getReferedLineitemDetail && getReferedLineitemDetail(lineItem?.code)) ? getReferedLineitemDetail(lineItem?.code)?.referringLineitemCode : undefined,
                                                                                                        totalAmount: (getReferedLineitemDetail && getReferedLineitemDetail(lineItem?.code)) ? getReferedLineitemDetail(lineItem?.code)?.totalAmount : lineItem?.totalAmount,
                                                                                                        taxAmount: (getReferedLineitemDetail && getReferedLineitemDetail(lineItem?.code)) ? getReferedLineitemDetail(lineItem?.code)?.taxAmount : lineItem?.taxAmount,
                                                                                                        taxableAmount: (getReferedLineitemDetail && getReferedLineitemDetail(lineItem?.code)) ? getReferedLineitemDetail(lineItem?.code)?.taxableAmount : lineItem?.totalAmount,
                                                                                                        unitPrice: (getReferedLineitemDetail && getReferedLineitemDetail(lineItem?.code)) ? getReferedLineitemDetail(lineItem?.code)?.unitPrice : lineItem?.unitAmt,
                                                                                                    }
                                                                                                )
                                                                                            }}
                                                                                            checked={checkIfItemIsSelected(lineItem?.code)}
                                                                                            disabled={!lineItem?.has_access}
                                                                                        />
                                                                                    </TableCell>
                                                                                </TableRow>
                                                                            ))
                                                                    }
                                                                </TableBody>
                                                            </Table>
                                                        </TableContainer>
                                                    )
                                            }
                                            {/* <IconButton 
                   size="small"
                   onClick={()=>{
                      setSelectedDocument('')
                      setSelectedDocumentsHistory(selectedDocumentsHistory?.filter(sd=>sd!==document?.code))
                      removeFromRefredLineItems(document?.code)
                   }}
                   sx={{alignSelf:'flex-end'}}>
                       <KeyboardArrowUpIcon fontSize="small"/>
                   </IconButton> */}
                                        </Stack>
                                    </Collapse>
                                )
                            }
                        </Stack>
                    ))
                }
            </Stack>

        </>
    )
}