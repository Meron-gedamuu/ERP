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
    console.log('Status:', res.status);
    if (res.status === 200 && Array.isArray(res.body)) {
        console.log('Total lookups:', res.body.length);
        const vehicles = res.body.filter(l => {
            const s = JSON.stringify(l).toLowerCase();
            return s.includes('vehicle') || s.includes('targa') || s.includes('bus') || s.includes('coaster') || s.includes('car');
        });
        console.log('Vehicle matches in lookups:', vehicles);
    }
}

main().catch(console.error);

