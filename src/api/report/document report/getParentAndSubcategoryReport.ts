import axios from '../../axios';
import BASE_URL from '../../apiConfig';

export interface CategoryReportQueryParams {
    startDate?: string;
    endDate?: string;
    category?: string;
    voucherDefinition?: string | number;
    parentCategory?: string;
    item?: string;
}

export interface ApiCategoryItem {
    Category: string;
    SubCategory: string;
    Quantity: number;
    AverageAmount: number;
    TotalAmount: number;
    code?: string;
    voucherCode?: string;
    voucherDefinition?: string | number;
    issuedDate?: string;
}

export interface ApiCategoryTotal {
    Category: string;
    SubCategory: string;
    Quantity: number;
    AverageAmount: number;
    TotalAmount: number;
}

export interface ApiCategoryGroup {
    Category: string;
    items: ApiCategoryItem[];
    total: ApiCategoryTotal;
}

export interface CategoryApiResponse {
    GrandTotal: number;
    Categories: ApiCategoryGroup[];
}

async function getParentAndSubcategoryReport(queryData: CategoryReportQueryParams = {}) {
    const { startDate, endDate, category, voucherDefinition, parentCategory, item } = queryData || {};

    const vDef = voucherDefinition || '106';
    let url = `${BASE_URL}voucher/report/categorizedAndSummarizedByArticle/?voucherDefinition=${vDef}`;

    if (startDate && endDate) {
        url = `${url}&startDateTime=${encodeURIComponent(startDate)}&endDateTime=${encodeURIComponent(endDate)}`;
    } else if (startDate && !endDate) {
        url = `${url}&startDateTime=${encodeURIComponent(startDate)}&endDateTime=${encodeURIComponent(startDate)}`;
    }
    if (category) url = `${url}&artChildCategory=${encodeURIComponent(category)}`;
    if (parentCategory) url = `${url}&artParentCategory=${encodeURIComponent(parentCategory)}`;
    if (item) url = `${url}&articleCode=${encodeURIComponent(item)}`;

    try {
        const { data } = await axios.get(url);
        return data;
    } catch (error: unknown) {
        const errObj = error as { response?: { status?: number; data?: { message?: string } }; message?: string };
        // Fallback to summeryByCategory if categorizedAndSummarizedByArticle returns 404
        if (errObj?.response?.status === 404) {
            try {
                const fallbackUrl = url.replace('categorizedAndSummarizedByArticle', 'summeryByCategory');
                const { data } = await axios.get(fallbackUrl);
                return data;
            } catch (fallbackError: unknown) {
                console.error('Fallback error:', fallbackError);
            }
        }
        console.error('Error fetching parent & subcategory summary report:', error);
        throw new Error(errObj?.response?.data?.message || errObj?.message || 'Error fetching category report');
    }
}

export default getParentAndSubcategoryReport;

