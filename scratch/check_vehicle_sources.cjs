const https = require('https');

function get(path) {
    return new Promise((resolve) => {
        const req = https.get(`https://morqorios-api.4loop.tech/api/${path}`, { rejectUnauthorized: false }, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    resolve({ status: res.statusCode, body: JSON.parse(data) });
                } catch (e) {
                    resolve({ status: res.statusCode, body: data });
                }
            });
        });
        req.on('error', err => resolve({ status: 'ERROR', error: err.message }));
    });
}

async function main() {
    const endpoints = [
        'voucher/headerReferenceConsignee?voucherDefinition=342',
        'voucher/headerReferenceConsignee?voucherDefinition=343',
        'organization/company/?type=LKUP000000490', // from underOverReport (stores/vans)
        'lookup/active',
        'lookup',
        'vehicle',
        'transport/vehicle',
        'consignee?type=VEHICLE',
        'consignee?type=vehicle',
        'consignee?type=driver',
        'organization/company/?type=VEHICLE',
        'organization/company/?type=vehicle'
    ];

    for (const ep of endpoints) {
        const res = await get(ep);
        console.log(`[${res.status}] ${ep}`);
        if (res.status === 200) {
            const isArr = Array.isArray(res.body);
            console.log('   IsArray:', isArr, 'Length:', isArr ? res.body.length : (res.body ? Object.keys(res.body) : 0));
            if (isArr && res.body.length > 0) {
                console.log('   Sample:', JSON.stringify(res.body[0]).slice(0, 200));
            }
        }
    }
}

main().catch(console.error);

