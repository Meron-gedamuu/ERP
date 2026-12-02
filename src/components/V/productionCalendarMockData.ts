import dayjs from 'dayjs';

/**
 * Isolated data contract for the Document Center -> Production calendar view.
 * Replace `MOCK_PRODUCTION_CALENDAR_ITEMS` with the new API response mapper when ready.
 */
export interface ProductionCalendarItem {
  id: string | number;
  name?: string;
  productName?: string;
  quantity: number;
  startTime: string;
  endTime: string;
  machineName?: string;
  customerName?: string;
  status: 'pending' | 'in_progress' | 'completed' | string;
  color?: string;
}

const today = dayjs();

export const MOCK_PRODUCTION_CALENDAR_ITEMS: ProductionCalendarItem[] = [
  {
    id: 'mock-prod-1',
    productName: 'Red',
    quantity: 1,
    startTime: today.startOf('day').add(1, 'hour').format('YYYY-MM-DD HH:mm:ss'),
    endTime: today.startOf('day').add(10, 'hour').add(25, 'minute').format('YYYY-MM-DD HH:mm:ss'),
    machineName: 'Line A - Extruder 1',
    customerName: 'Internal Stock',
    status: 'pending',
    color: '#d32f2f',
  },
  {
    id: 'mock-prod-2',
    productName: 'Blue',
    quantity: 10,
    startTime: today.add(1, 'day').startOf('day').add(2, 'hour').format('YYYY-MM-DD HH:mm:ss'),
    endTime: today.add(1, 'day').startOf('day').add(8, 'hour').format('YYYY-MM-DD HH:mm:ss'),
    machineName: 'Line B - Mixer 2',
    customerName: 'Addis Packaging',
    status: 'in_progress',
    color: '#0288d1',
  },
  {
    id: 'mock-prod-3',
    productName: 'Green',
    quantity: 25,
    startTime: today.subtract(1, 'day').startOf('day').add(3, 'hour').format('YYYY-MM-DD HH:mm:ss'),
    endTime: today.subtract(1, 'day').startOf('day').add(9, 'hour').add(30, 'minute').format('YYYY-MM-DD HH:mm:ss'),
    machineName: 'Line A - Extruder 2',
    customerName: 'Ethio Plast',
    status: 'completed',
    color: '#2e7d32',
  },
  {
    id: 'mock-prod-4',
    productName: 'Yellow',
    quantity: 5,
    startTime: today.add(2, 'day').startOf('day').add(4, 'hour').format('YYYY-MM-DD HH:mm:ss'),
    endTime: today.add(2, 'day').startOf('day').add(11, 'hour').format('YYYY-MM-DD HH:mm:ss'),
    machineName: 'Line C - Cutter 1',
    customerName: 'Abay Distributors',
    status: 'in_progress',
    color: '#ed6c02',
  },
];
