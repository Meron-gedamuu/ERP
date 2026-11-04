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
    const res = await get('organization/lookup');
    if (res.status === 200 && Array.isArray(res.body)) {
        const types = new Set(res.body.map(l => l.type));
        console.log('All lookup types containing vehicle/car/trans/transport/driver:');
        for (const t of types) {
            const s = String(t).toLowerCase();
            if (s.includes('veh') || s.includes('car') || s.includes('trans') || s.includes('driv')) {
                console.log('  -', t);
            }
        }
    }
}

main().catch(console.error);

