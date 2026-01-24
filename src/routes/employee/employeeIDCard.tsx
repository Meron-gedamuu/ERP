import * as React from 'react';
import { Box, Typography, Avatar, Stack, Paper, Divider } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { Business, Badge, Groups, Fingerprint, Phone, Email } from '@mui/icons-material';
import { BranchContext } from '../../components/context/branchContext';

interface EmployeeIDCardProps {
    employee: any;
}

export const EmployeeIDCard = React.forwardRef<HTMLDivElement, EmployeeIDCardProps>(({ employee }, ref) => {
    const theme = useTheme();
    const { companyDetail } = React.useContext(BranchContext);

    if (!employee) return null;

    const bioId = employee?.identification?.find((id: any) => id?.typeDescription === 'Biometric Id')?.idNumber || '-';
    const phoneNumber = '-';
    const email = '-';

    return (
        <div ref={ref} style={{ padding: '20px', display: 'flex', justifyContent: 'center' }}>
            <Paper
                elevation={3}
                sx={{
                    width: '2.125in',
                    height: '4in',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    border: `1px solid ${theme.palette.divider}`,
                    position: 'relative',
                    bgcolor: 'white',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                }}
            >
                {/* Header Background */}
                <Box
                    sx={{
                        height: '20%',
                        background: `linear-gradient(45deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        p: 1
                    }}
                >
                    <Typography variant="caption" sx={{ fontWeight: 800, letterSpacing: 1.5, textTransform: 'uppercase', fontSize: '0.6rem' }}>
                        {
                            companyDetail?.name
                        }
                    </Typography>

                </Box>

                {/* Photo Container */}
                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', pt: 2, px: 2 }}>
                    <Avatar
                        src={employee.profileImage || ''}
                        sx={{
                            width: 65,
                            height: 65,
                            bgcolor: theme.palette.primary.main + '22',
                            color: theme.palette.primary.main,
                            border: `3px solid white`,
                            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                            fontSize: '1.5rem',
                            fontWeight: 700,
                            mb: 1
                        }}
                    >
                        {employee.firstName ? employee.firstName[0].toUpperCase() : 'E'}
                    </Avatar>

                    <Typography
                        variant="body1"
                        sx={{
                            fontWeight: 800,
                            textAlign: 'center',
                            color: theme.palette.text.primary,
                            lineHeight: 1.2,
                            mb: 0.5,
                            fontSize: '0.9rem'
                        }}
                    >
                        {employee.firstName} {employee.middleName} {employee.lastName}
                    </Typography>

                    <Typography
                        variant="caption"
                        sx={{
                            fontWeight: 700,
                            color: theme.palette.primary.main,
                            textTransform: 'uppercase',
                            fontSize: '0.65rem',
                            mb: 1.5
                        }}
                    >
                        {employee.roleDescription || 'Employee'}
                    </Typography>

                    <Divider sx={{ width: '100%', mb: 2 }} />

                    <Stack spacing={1} sx={{ width: '100%' }}>
                        {[
                            { icon: <Badge sx={{ fontSize: '0.8rem' }} />, label: 'EMPLOYEE ID', value: employee.personcode },
                            { icon: <Fingerprint sx={{ fontSize: '0.8rem' }} />, label: 'BIOMETRIC ID', value: bioId },
                            { icon: <Groups sx={{ fontSize: '0.8rem' }} />, label: 'DEPARTMENT', value: employee.department?.description },
                            { icon: <Business sx={{ fontSize: '0.8rem' }} />, label: 'BRANCH', value: employee?.organizationunitdefinition?.[0]?.branchdesc },
                            { icon: <Phone sx={{ fontSize: '0.8rem' }} />, label: 'PHONE NUMBER', value: phoneNumber },
                            { icon: <Email sx={{ fontSize: '0.8rem' }} />, label: 'EMAIL ADDRESS', value: email },
                        ].map((item, index) => (
                            <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                <Box sx={{ color: theme.palette.text.secondary, display: 'flex' }}>
                                    {item.icon}
                                </Box>
                                <Box sx={{ flex: 1, minWidth: 0 }}>
                                    <Typography variant="caption" sx={{ display: 'block', fontSize: '0.45rem', color: 'text.secondary', lineHeight: 1, fontWeight: 700, letterSpacing: 0.5 }}>
                                        {item.label}
                                    </Typography>
                                    <Typography variant="caption" sx={{ fontWeight: 800, fontSize: '0.6rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block', color: theme.palette.text.primary }}>
                                        {item.value || '-'}
                                    </Typography>
                                </Box>
                            </Box>
                        ))}
                    </Stack>
                </Box>

                {/* Footer Bar */}
                <Box
                    sx={{
                        height: '5%',
                        bgcolor: theme.palette.primary.main,
                        width: '100%'
                    }}
                />
            </Paper>
        </div>
    );
});

EmployeeIDCard.displayName = 'EmployeeIDCard';
