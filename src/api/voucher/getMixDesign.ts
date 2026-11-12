import axios from '../axios';
import BASE_URL from '../apiConfig';

export interface MixDesignConsumption {
  id: number;
  code: string;
  article: string;
  articleName: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
  uom: string;
  uomDescription: string;
}

export interface MixDesignItem {
  lineitem?: string;
  lineItem?: string;
  article: string;
  portion: number;
  mixTime: number;
  totalCost: number;
  consumptions: MixDesignConsumption[];
}

export interface MixDesignData {
  voucher: string;
  voucherNumber?: string;
  source: string;
  mixDesign: MixDesignItem[];
}

export interface MixDesignResponse {
  status: boolean;
  data: MixDesignData;
}

async function getMixDesign(voucherNumber: string): Promise<MixDesignResponse> {
  try {
    const cleanVoucher = decodeURIComponent(voucherNumber.trim());
    const normalizedBase = BASE_URL.endsWith('/') ? BASE_URL : `${BASE_URL}/`;
    const url = `${normalizedBase}voucher/${encodeURIComponent(cleanVoucher)}/mixDesign`;
    const { data } = await axios.get(url);
    return data;
  } catch (error: any) {
    console.error('getMixDesign error:', error);
    const customErr: any = new Error(
      error?.response?.data?.message || error?.message || 'Failed to fetch mix design data'
    );
    customErr.status = error?.response?.status;
    throw customErr;
  }
}

export default getMixDesign;

