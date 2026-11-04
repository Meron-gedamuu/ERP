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
    const res = await get('voucher/report/person/payment?detail=true&vehicleCode=ART-VEH-001&month=Meskerem');
    console.log('Summary with month=Meskerem:', res.body.summary);
    if (res.body.data && res.body.data.length > 0) {
        console.log('Record 0 months:', res.body.data[0].paymentInfo.map(p => `${p.payment}: exp=${p.expectedAmount}, paid=${p.paidAmount}, comm=${p.commissionAmount}`));
    }
}

main().catch(console.error);

