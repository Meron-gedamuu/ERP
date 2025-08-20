import * as XLSX from 'xlsx';

export interface ArticleData {
  articleCode: string;
  articleName: string;
  quantity: number;
}

export function extractArticleData(file: File): Promise<ArticleData[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e: ProgressEvent<FileReader>) => {
      try {
        const data = new Uint8Array(e.target!.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });

        // Assuming the first sheet
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json<any[]>(sheet, { header: 1 });

        const result: ArticleData[] = [];

        // Find the row where headers start
        const headerIndex = json.findIndex(row =>
          row.includes('Article Code') &&
          row.includes('Article Name') &&
          row.includes('Quantity')
        );

        if (headerIndex === -1) return resolve([]);

        // From next row, start extracting data
        for (let i = headerIndex + 1; i < json.length; i++) {
          const row = json[i];

          const articleCode = row[1];
          const articleName = row[2];
          const quantity = row[4];

          if (articleCode && articleName && typeof quantity === 'number') {
            result.push({
              articleCode: String(articleCode).trim(),
              articleName: String(articleName).trim(),
              quantity: Number(quantity),
            });
          }
        }

        resolve(result);
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = (err) => {
      reject(err);
    };

    reader.readAsArrayBuffer(file);
  });
}
