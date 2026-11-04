const https = require('https');

const candidates = [
    'voucher/report/vehicle/commission',
    'voucher/report/vehicle/commission?detail=true',
    'voucher/report/vehicleCommission',
    'voucher/report/vehicleCommission?detail=true',
    'voucher/report/vehicle-commission',
    'voucher/report/vehicle-commission?detail=true',
    'voucher/report/vehicle/payment',
    'voucher/report/vehicle/payment?detail=true',
    'voucher/report/vehicle',
    'voucher/report/vehicle?detail=true',
    'voucher/report/commission',
    'voucher/report/commission?detail=true',
    'voucher/report/commission/vehicle',
    'voucher/report/commission/vehicle?detail=true',
    'voucher/report/person/commission',
    'voucher/report/person/commission?detail=true',
    'voucher/report/person/payment?isCommission=true',
    'voucher/report/person/payment?commission=true',
    'voucher/report/person/payment?type=commission',
    'voucher/report/person/payment?voucherDefinition=342',
    'voucher/report/person/payment?voucherDefinition=343',
    'voucher/report/person/payment?documentDefinition=342',
    'voucher/report/person/payment?detail=true&voucherDefinition=342',
    'voucher/report/vehicleCommissionReport',
    'voucher/report/transportCommission',
    'voucher/report/transport/commission',
    'voucher/report/driver/commission',
    'voucher/report/vehicleSummary',
    'voucher/report/vehicleDetail',
    'voucher/report/vehicle/detail',
    'voucher/report/vehicle/overview',
    'voucher/report/vehicleStock',
    'vehicle/commission',
    'vehicle/report',
    'transport/commission',
    'transport/report'
];

async function checkUrl(path) {
    const url = `https://morqorios-api.4loop.tech/api/${path}`;
    return new Promise((resolve) => {
        const req = https.get(url, { timeout: 8000, rejectUnauthorized: false }, (res) => {
            let data = '';
            res.on('data', chunk => {
                if (data.length < 2000) data += chunk;
            });
            res.on('end', () => {
                resolve({ path, status: res.statusCode, dataSnippet: data.slice(0, 300) });
            });
        });
        req.on('error', (err) => {
            resolve({ path, status: 'ERROR', error: err.message, code: err.code });
        });
        req.on('timeout', () => {
            req.destroy();
            resolve({ path, status: 'TIMEOUT' });
        });
    });
}

async function main() {
    console.log('Testing candidate endpoints against https://morqorios-api.4loop.tech/api/ ...');
    for (const path of candidates) {
        const res = await checkUrl(path);
        if (res.status === 200 || res.status === 304 || (typeof res.status === 'number' && res.status < 400)) {
            console.log(`[SUCCESS] ${res.status}: ${res.path}`);
            console.log(`  Snippet: ${res.dataSnippet}\n`);
        } else if (res.status === 'ERROR') {
            console.log(`[ERROR] ${res.path}: ${res.error} (${res.code})`);
        } else if (res.status !== 404) {
            console.log(`[HTTP ${res.status}]: ${res.path}`);
            console.log(`  Snippet: ${res.dataSnippet}\n`);
        } else {
            // 404
            // console.log(`[404]: ${res.path}`);
        }
    }
    console.log('Done probe.');
}

main().catch(console.error);
