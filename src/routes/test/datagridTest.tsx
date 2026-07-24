import { useMemo } from 'react';
import CustomDataGrid from "../../components/common/customDatagrid";
import { ColumnDef } from '@tanstack/react-table';
import { Box, Chip, Typography } from '@mui/material';

interface UserData {
    id: number;
    name: string;
    email: string;
    role: string;
    status: 'Active' | 'Inactive' | 'Pending';
    lastLogin: string;
    performance: number;
}

const generateRows = (count: number): UserData[] => {
    const roles = ['Admin', 'Editor', 'Viewer', 'Manager'];
    const statuses = ['Active', 'Inactive', 'Pending'] as const;

    return Array.from({ length: count }, (_, i) => ({
        id: 1000 + i,
        name: `User ${i + 1}`,
        email: `user${i + 1}@example.com`,
        role: roles[Math.floor(Math.random() * roles.length)],
        status: statuses[Math.floor(Math.random() * statuses.length)],
        lastLogin: new Date(Date.now() - Math.floor(Math.random() * 10000000000)).toLocaleDateString(),
        performance: Math.floor(Math.random() * 100),
    }));
};

const DatagridTestPage = () => {
    const data = useMemo(() => generateRows(1000), []);

    const columns = useMemo<ColumnDef<UserData>[]>(() => [
        {
            accessorKey: 'id',
            header: 'ID',
            size: 80,
        },
        {
            accessorKey: 'name',
            header: 'Full Name',
            size: 200,
        },
        {
            accessorKey: 'email',
            header: 'Email Address',
            size: 250,
        },
        {
            accessorKey: 'role',
            header: 'Role',
            size: 150,
        },
        {
            accessorKey: 'status',
            header: 'Status',
            size: 130,
            cell: ({ getValue }) => {
                const status = getValue<string>();
                const color = status === 'Active' ? 'success' : status === 'Pending' ? 'warning' : 'error';
                return <Chip label={status} color={color} size="small" variant="outlined" sx={{ fontWeight: 600 }} />;
            },
        },
        {
            accessorKey: 'performance',
            header: 'Performance',
            size: 150,
            cell: ({ getValue }) => (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ flexGrow: 1, height: 6, bgcolor: 'divider', borderRadius: 1, overflow: 'hidden' }}>
                        <Box sx={{ width: `${getValue<number>()}%`, height: '100%', bgcolor: 'primary.main' }} />
                    </Box>
                    <Typography variant="caption" sx={{ fontWeight: 700 }}>{getValue<number>()}%</Typography>
                </Box>
            ),
        },
        {
            accessorKey: 'lastLogin',
            header: 'Date Created',
            size: 150,
        },
    ], []);

    return (
        <Box sx={{ p: 4, height: '100vh', bgcolor: '#f4f7f9' }}>
            <Typography variant="h4" sx={{ mb: 3, fontWeight: 800, color: '#1a2035', letterSpacing: -1 }}>
                System Audit Log
            </Typography>
            <CustomDataGrid
                title="Management Overview"
                columns={columns}
                data={data}
                exportFileName="system-audit-report"
                onSelectionChange={(selectedIds) => console.log('Selected Row IDs:', selectedIds)}
            />
        </Box>
    );
};

export default DatagridTestPage;