const https = require('https');

function get(path) {
    return new Promise((resolve) => {
        const req = https.get(`https://morqorios-api.4loop.tech/api/${path}`, { rejectUnauthorized: false }, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    resolve({ path, status: res.statusCode, body: JSON.parse(data) });
                } catch (e) {
                    resolve({ path, status: res.statusCode, body: data });
                }
            });
        });
        req.on('error', err => resolve({ path, status: 'ERROR', error: err.message }));
    });
}

async function main() {
    const urls = [
        'voucher/headerReferenceConsignee?voucherDefinition=136',
        'voucher/headerReferenceConsignee?voucherDefinition=136&gslType=35',
        'voucher/headerReferenceConsignee?voucherDefinition=136&requiredGslCode=RGs000000130',
        'voucher/headerReferenceConsignee?voucherDefinition=136&type=Student',
        'voucher/headerReferenceConsignee?voucherDefinition=136&branch=ALL',
        'voucher/headerReferenceConsignee?voucherDefinition=136&branch=1',
        'voucher/headerReferenceConsignee?voucherDefinition=136&branch=0',
        'voucher/headerReferenceConsignee?voucherDefinition=136&branch=main',
        'consignee',
        'consignee/consigneesForDocumentBrowser',
        'consignee/consignees',
        'organization/company/?type=LKUP000000490',
        'organization/company/?type=LKUP000000508'
    ];

    for (const u of urls) {
        const res = await get(u);
        const isArr = Array.isArray(res.body);
        console.log(`[${res.status}] ${u} -> isArr:${isArr}, length:${isArr ? res.body.length : (res.body ? Object.keys(res.body).length : 0)}`);
        if (isArr && res.body.length > 0) {
            console.log('   Sample:', JSON.stringify(res.body[0]).slice(0, 150));
        }
    }
}

main().catch(console.error);

