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
    const res = await get('voucherDefinition');
    const all = res.body.flatMap(g => g.voucherDefinitions || [g]);
    console.log(all.map(d => `${d.code}: ${d.name} (${d.abbreviation || d.abbriviation})`));
}

main().catch(console.error);

