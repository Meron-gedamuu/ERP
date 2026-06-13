const orgnSettngs = [
    {
        description: "Organization",
        children: [
            {
                label: 'Profile',
                path: 'profile'
            },
            {
                label: 'Branches',
                path: 'branches',
            },
            {
                label: 'Warehouses',
                path: 'warehouse'
            },
            {
                label: 'Branding',
                path: 'branding'
            }
        ]
    },
]
const otherSettings = [
    {
        description: "Item",
        children: [
            {
                label: 'Item',
                path: 'item',
                code: 1,
            },
            {
                label: 'Product',
                path: 'product',
                code: 2,
            }
        ]
    },
    {
        description: 'Consignee',
        children: [
            {
                label: "Customer",
                path: 'customer',
                code: 6,
            },
            {
                label: "Supplier",
                path: 'customer',
                code: 7,
            }
        ]
    },
    {
        description: 'Users & Roles',
        children: [
            {
                label: "Users",
                path: 'users'
            },
            {
                label: "Roles",
                path: 'roles'
            }
        ]
    }
]

const settingElements = orgnSettngs.concat(otherSettings)
export default settingElements