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
    const res = await get('voucher/headerReferenceConsignee?voucherDefinition=136');
    if (res.status === 200 && Array.isArray(res.body)) {
        console.log('Group count:', res.body.length);
        for (const g of res.body) {
            console.log(`Group: gslName="${g.gslName}", consigneeCount=${g.consignee ? g.consignee.length : 0}`);
            if (g.consignee && g.consignee.length > 0) {
                console.log('  First item:', g.consignee[0]);
                const vehMatches = g.consignee.filter(c => {
                    const s = JSON.stringify(c).toLowerCase();
                    return s.includes('car') || s.includes('veh') || s.includes('bus') || s.includes('toyota') || s.includes('targa');
                });
                console.log('  Vehicle matches in this group:', vehMatches.length);
                if (vehMatches.length > 0) {
                    console.log('  Veh sample:', vehMatches.slice(0, 3));
                }
            }
        }
    }
}

main().catch(console.error);

