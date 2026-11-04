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
    const res = await get('organization/company');
    if (res.status === 200 && Array.isArray(res.body)) {
        console.log('Total company/org items:', res.body.length);
        const types = new Set(res.body.map(x => x.type));
        console.log('Unique types:', Array.from(types));
        const v = res.body.filter(x => {
            const s = JSON.stringify(x).toLowerCase();
            return s.includes('car') || s.includes('veh') || s.includes('bus') || s.includes('toyota') || s.includes('art-veh');
        });
        console.log('Matching vehicles in organization/company:', v);
    } else {
        console.log('Status:', res.status, typeof res.body);
    }
}

main().catch(console.error);

