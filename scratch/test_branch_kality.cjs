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
    console.log('Testing branch=OUD100007836 ...');
    const res = await get('voucher/headerReferenceConsignee?voucherDefinition=136&branch=OUD100007836');
    console.log('Status:', res.status);
    if (Array.isArray(res.body)) {
        for (const g of res.body) {
            console.log('Group:', g.gslName, 'consignee count:', g.consignee ? g.consignee.length : 0);
            if (g.consignee && g.consignee.length > 0) {
                console.log('First 3 consignees:', g.consignee.slice(0, 3));
            }
        }
    } else {
        console.log('Body:', res.body);
    }
}

main().catch(console.error);

