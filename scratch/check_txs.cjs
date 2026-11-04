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
    const res = await get('voucher/report/person/payment?detail=true&vehicleCode=ART-VEH-001');
    const stu = res.body.data[0];
    console.log('Student:', stu.studentCode, stu.fullName);
    console.log('Vehicle:', stu.vehicleCode, stu.vehicleName, stu.vehicleTarga);
    for (const p of stu.paymentInfo) {
        if (p.transactions && p.transactions.length > 0) {
            console.log('--- Month:', p.payment, '---');
            console.log('commissioned:', p.commissioned, 'commissionAmount:', p.commissionAmount);
            console.log('Transactions:', JSON.stringify(p.transactions, null, 2));
        }
    }
}

main().catch(console.error);

