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
    console.log('Fetching detail=true&vehicleCode=ART-VEH-001 ...');
    const res = await get('voucher/report/person/payment?detail=true&vehicleCode=ART-VEH-001');
    console.log('Summary:', res.body.summary);
    const data = res.body.data;
    console.log('Data length:', data.length);
    console.log('Item 0:', data[0]);
    console.log('Item 1 (first student):', {
        studentCode: data[1].studentCode,
        fullName: data[1].fullName,
        studentClass: data[1].studentClass,
        studentSection: data[1].studentSection,
        vehicleCode: data[1].vehicleCode,
        vehicleName: data[1].vehicleName,
        vehicleTarga: data[1].vehicleTarga,
        monthlyPrice: data[1].monthlyPrice,
        totalExpected: data[1].totalExpected,
        totalPaid: data[1].totalPaid,
        totalLeft: data[1].totalLeft
    });
    console.log('Payment info sample:');
    for (const p of data[1].paymentInfo) {
        if (p.paidAmount > 0 || p.commissioned || (p.transactions && p.transactions.length > 0)) {
            console.log('Month:', p.payment, {
                expectedAmount: p.expectedAmount,
                paidAmount: p.paidAmount,
                commissioned: p.commissioned,
                commissionAmount: p.commissionAmount,
                transactions: p.transactions
            });
        }
    }
}

main().catch(console.error);

