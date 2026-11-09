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
    console.log('Testing voucher/headerReferenceConsignee?voucherDefinition=136 ...');
    const res = await get('voucher/headerReferenceConsignee?voucherDefinition=136');
    console.log('Status:', res.status);
    console.log('Type of body:', typeof res.body, Array.isArray(res.body) ? 'Array' : 'Object');
    if (res.body) {
        console.log('Body length / keys:', Array.isArray(res.body) ? res.body.length : Object.keys(res.body));
        console.log('First 2 items / content:', JSON.stringify(res.body, null, 2).slice(0, 1500));
    }
}

main().catch(console.error);

