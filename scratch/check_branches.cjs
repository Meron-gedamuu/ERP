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
    const branches = await get('organization/branch');
    console.log('Branches:', branches.body);
    if (Array.isArray(branches.body)) {
        for (const b of branches.body) {
            const res = await get(`voucher/headerReferenceConsignee?voucherDefinition=136&branch=${b.code || b.id}`);
            console.log(`Branch ${b.code || b.id}: group count =`, Array.isArray(res.body) ? res.body.length : res.body);
        }
    }
}

main().catch(console.error);

