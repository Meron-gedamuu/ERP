import { Alert, Box, IconButton, Typography } from "@mui/material";
import CloseIcon from '@mui/icons-material/Close';
import { sampleDocuments } from "../../Utils/sampleDocuments";

export default function UnresolvedErrorMessage({ errorMessage, setErrorDismissed }: {
    errorMessage: Array<{ code: string, voucherDefinition: string | number }>,
    setErrorDismissed: (value: boolean) => void
}) {
    const previlagedDocumentCodes = sampleDocuments?.map((sample: any) => String(sample?.voucherDef))
    return (
        <Box
            sx={{
                position: 'relative',
                flex: 1,
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
            }}
        >
            <IconButton
                onClick={() => setErrorDismissed(true)}
                sx={{
                    position: 'absolute',
                    top: 0,
                    right: 0,
                }}
            >
                <CloseIcon fontSize="small" color="error" />
            </IconButton>
            <Alert severity="error" sx={{ width: '100%', maxWidth: 480 }}>
                <Typography variant="body2">
                    The following documents need to be issued before creating a sales document
                </Typography>
                <Box
                    component="ul"
                    sx={{
                        m: 0,
                        mt: 0.5,
                        pl: 2,
                    }}
                >
                    {
                        errorMessage.map((doc: { code: string, voucherDefinition: string | number }, index: number) => {
                            const hasPrivilege = previlagedDocumentCodes?.includes(String(doc?.voucherDefinition))
                            return (
                                <li key={doc?.code ?? index}>
                                    <Typography
                                        component="span"
                                        variant="body2"

                                        sx={{
                                            cursor: hasPrivilege ? 'pointer' : 'default',
                                            color: hasPrivilege ? '#2E84CC' : 'inherit',
                                            textDecoration: hasPrivilege ? 'underline' : 'none',
                                        }}
                                    >
                                        {doc?.code}
                                    </Typography>
                                </li>
                            )
                        })
                    }
                </Box>
            </Alert>
        </Box>
    )
}