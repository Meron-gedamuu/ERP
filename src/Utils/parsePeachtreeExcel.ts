import * as XLSX from 'xlsx';

/**
 * Interface representing the structure of your Excel data
 */
export interface PeachtreeRecord {
    'Invoice Date': string;
    'VAN': string;
    'SKU Code': string;
    'SKU Name': string;
    'Total No. of PCs': number;
    'Net Amount': number;
    'Destination': string;
}

export interface Template2Record {
    'Document No': string;
    'Customer Name': string;
    'TIN': string;
    'Bank Account ID'?: string;
    'FS Invoice No': string;
    'MRC No': string;
    'Sales Date': string;
    'Item Description': string;
    'Quantity': number;
    'Sales Unit Price': number;
    'Total Before Tax': number;
    'Total Tax': number;
    'Grand Total': number;
}

/**
 * Parses an Excel File object from an input field and returns typed data.
 * @param file The File object from the browser
 */
export const parsePeachtreeExcel = <T = any>(file: File): Promise<T[]> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = e.target?.result;

                // Read the binary data
                // cellDates: true converts Excel serial dates to JS Date objects
                const workbook = XLSX.read(data, { type: 'binary', cellDates: true });

                // Target the first sheet
                const firstSheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[firstSheetName];
                // Convert to JSON
                const jsonData = XLSX.utils.sheet_to_json<T>(worksheet, { raw: false });

                resolve(jsonData);
            } catch (error) {
                reject(new Error("Failed to parse Excel file: " + error));
            }
        };

        reader.onerror = (error) => reject(error);

        // Read the file as a binary string
        reader.readAsBinaryString(file);
    });
};