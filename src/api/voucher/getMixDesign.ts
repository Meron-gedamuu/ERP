import axios from '../axios';
import BASE_URL from '../apiConfig';
import { IRawMaterialsRow } from '../../routes/item/formulation/formulationForm';

export interface MixDesignConsumption {
    article?: string;
    name?: string;
    uom?: string;
    uomDescription?: string;
    quantity?: number;
    unitCost?: number;
    totalCost?: number;
    [key: string]: unknown;
}

export interface MixDesignResponse {
    code?: string;
    recipeCode?: string;
    recipeDescription?: string;
    productCode?: string;
    productName?: string;
    cost?: number;
    totalCost?: number;
    portion?: number;
    plantName?: string;
    mixTime?: string | number | null;
    consumptions?: MixDesignConsumption[];
    rawMaterials?: IRawMaterialsRow[];
    [key: string]: unknown;
}

export interface GetMixDesignParams {
    recipeCode?: string;
    productCode?: string;
    plantId?: number | string;
    [key: string]: unknown;
}

/**
 * Returns mock/fallback mix design data structured identically to the actual API response.
 */
export function getMockMixDesign(params: GetMixDesignParams): MixDesignResponse {
    const recipeDesc = params.recipeCode || 'C-25_Lemi_OPC_Mix-Design_V1';
    return {
        code: params.recipeCode || 'Fde000000072',
        recipeCode: params.recipeCode || 'Fde000000072',
        recipeDescription: recipeDesc,
        productCode: params.productCode || 'DEC0007',
        productName: 'C25 - Lemi OPC - Concrete including Batching, Mixing & Transporting',
        cost: 0,
        totalCost: 0,
        portion: 1,
        consumptions: [
            {
                article: 'MAT-001',
                name: 'Portland Cement (OPC 42.5N)',
                uom: 'KG',
                uomDescription: 'Kilogram',
                quantity: 360,
                unitCost: 12.5,
                totalCost: 4500,
            },
            {
                article: 'MAT-002',
                name: 'Fine Aggregate (Sand - 0-4mm)',
                uom: 'KG',
                uomDescription: 'Kilogram',
                quantity: 780,
                unitCost: 1.8,
                totalCost: 1404,
            },
            {
                article: 'MAT-003',
                name: 'Coarse Aggregate (Gravel - 10-20mm)',
                uom: 'KG',
                uomDescription: 'Kilogram',
                quantity: 1050,
                unitCost: 2.1,
                totalCost: 2205,
            },
            {
                article: 'MAT-004',
                name: 'Water',
                uom: 'L',
                uomDescription: 'Liter',
                quantity: 185,
                unitCost: 0.1,
                totalCost: 18.5,
            },
            {
                article: 'MAT-005',
                name: 'Water Reducing Admixture',
                uom: 'L',
                uomDescription: 'Liter',
                quantity: 3.2,
                unitCost: 45.0,
                totalCost: 144,
            },
        ],
    };
}

/**
 * Fetches Mix Design details by recipe code, product code, or plant id.
 * Uses the API endpoint when available and falls back to structured mock data.
 */
export async function getMixDesign(params: GetMixDesignParams = {}): Promise<MixDesignResponse> {
    const { recipeCode, productCode, plantId } = params;
    let url = `${BASE_URL}voucher/mix-design?`;
    if (recipeCode) url += `&recipeCode=${encodeURIComponent(recipeCode)}`;
    if (productCode) url += `&productCode=${encodeURIComponent(productCode)}`;
    if (plantId) url += `&plantId=${encodeURIComponent(String(plantId))}`;

    try {
        const { data } = await axios.get(url);
        if (data && (Array.isArray(data.consumptions) || Array.isArray(data.rawMaterials) || data.recipeDescription)) {
            return data;
        }
        return getMockMixDesign(params);
    } catch {
        // Fallback to structured mock data for frontend preview
        return getMockMixDesign(params);
    }
}

export default getMixDesign;

