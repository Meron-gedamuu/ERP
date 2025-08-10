export interface Waiter {
  id: string;
  name: string;
  employeeCode: string;
  phone?: string;
  email?: string;
  isActive: boolean;
  assignedTables?: string[];
}

export const demoWaiters: Waiter[] = [
  {
    id: '1',
    name: 'John Smith',
    employeeCode: 'W001',
    phone: '+1234567890',
    email: 'john.smith@restaurant.com',
    isActive: true,
    assignedTables: ['T1', 'T2', 'T3']
  },
  {
    id: '2',
    name: 'Sarah Johnson',
    employeeCode: 'W002',
    phone: '+1234567891',
    email: 'sarah.johnson@restaurant.com',
    isActive: true,
    assignedTables: ['T4', 'T5']
  },
  {
    id: '3',
    name: 'Mike Davis',
    employeeCode: 'W003',
    phone: '+1234567892',
    email: 'mike.davis@restaurant.com',
    isActive: false,
    assignedTables: []
  },
  {
    id: '4',
    name: 'Lisa Wilson',
    employeeCode: 'W004',
    phone: '+1234567893',
    email: 'lisa.wilson@restaurant.com',
    isActive: true,
    assignedTables: ['T6', 'T7', 'T8']
  }
];

export interface Table {
  id: string;
  name: string;
  capacity: number;
  status: 'available' | 'occupied' | 'reserved' | 'cleaning';
  assignedWaiter?: string;
  waiterName?: string;
  location?: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export const demoTables: Table[] = [
  {
    id: '1',
    name: 'Table 1',
    capacity: 4,
    status: 'available',
    assignedWaiter: '1',
    waiterName: 'John Smith',
    location: 'Main Floor',
    description: 'Window table with city view',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '2',
    name: 'Table 2',
    capacity: 6,
    status: 'occupied',
    assignedWaiter: '2',
    waiterName: 'Sarah Johnson',
    location: 'Main Floor',
    description: 'Corner table',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '3',
    name: 'Table 3',
    capacity: 2,
    status: 'reserved',
    assignedWaiter: '1',
    waiterName: 'John Smith',
    location: 'Patio',
    description: 'Outdoor seating',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '4',
    name: 'Table 4',
    capacity: 8,
    status: 'cleaning',
    assignedWaiter: '4',
    waiterName: 'Lisa Wilson',
    location: 'Private Room',
    description: 'Private dining area',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  }
];
