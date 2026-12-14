import axios from '../../axios';
import BASE_URL from '../../apiConfig';

export interface SalesChannelReconciliationArgs {
  startDate?: string;
  endDate?: string;
  branch?: string;
}

async function getSalesChannelReconciliation(args: SalesChannelReconciliationArgs) {
  const { startDate, endDate, branch } = args;
  const params = new URLSearchParams();
  if (startDate) {
    params.set('startDate', startDate);
    params.set('endDate', endDate || startDate);
  } else if (endDate) {
    params.set('endDate', endDate);
  }
  if (branch) {
    params.set('branch', branch);
  }

  const url = `${BASE_URL}voucher/report/salesChannelReconciliation?${params.toString()}`;
  try {
    const { data } = await axios.get(url);
    return data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error?.message || 'Failed to load sales channel reconciliation report');
  }
}

export default getSalesChannelReconciliation;
