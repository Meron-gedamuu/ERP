const https = require('https');

function getVehicleCommissionReport(params = {}) {
    const {
        vehicleCode,
        month,
        period,
        startDate,
        endDate,
        detail = true,
        paymentStatus
    } = params;

    let url = `https://morqorios-api.4loop.tech/api/voucher/report/person/payment?detail=${Boolean(detail)}`;

    if (month && month !== 'ALL') {
        const m = String(month).trim();
        url += `&month=${encodeURIComponent(m)}&period=${encodeURIComponent(m)}`;
    } else if (period && period !== 'ALL') {
        const p = String(period).trim();
        url += `&month=${encodeURIComponent(p)}&period=${encodeURIComponent(p)}`;
    }

    if (startDate) {
        url += `&startDate=${encodeURIComponent(startDate)}`;
    }
    if (endDate) {
        url += `&endDate=${encodeURIComponent(endDate)}`;
    }

    if (vehicleCode && String(vehicleCode).trim() && vehicleCode !== 'ALL') {
        const v = String(vehicleCode).trim();
        url += `&vehicleCode=${encodeURIComponent(v)}&vehicle=${encodeURIComponent(v)}`;
    }

    if (paymentStatus && paymentStatus !== 'ALL') {
        url += `&paymentStatus=${encodeURIComponent(paymentStatus)}`;
    }

    return new Promise((resolve, reject) => {
        const req = https.get(url, { rejectUnauthorized: false }, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    resolve({ url, status: res.statusCode, body: JSON.parse(data) });
                } catch (e) {
                    resolve({ url, status: res.statusCode, body: data });
                }
            });
        });
        req.on('error', err => reject(err));
    });
}

async function run() {
    console.log('Testing getVehicleCommissionReport...');
    
    // 1. All vehicles
    const res1 = await getVehicleCommissionReport({ detail: true });
    console.log('1. All records count:', res1.body.data.length, 'Summary:', res1.body.summary);

    // 2. Filter by ART-VEH-001
    const res2 = await getVehicleCommissionReport({ vehicleCode: 'ART-VEH-001', detail: true });
    console.log('2. ART-VEH-001 count:', res2.body.data.length, 'Summary:', res2.body.summary);

    // 3. Filter by ART-VEH-001 + Meskerem
    const res3 = await getVehicleCommissionReport({ vehicleCode: 'ART-VEH-001', month: 'Meskerem', detail: true });
    console.log('3. ART-VEH-001 + Meskerem count:', res3.body.data.length, 'Summary:', res3.body.summary);

    // 4. Filter by CAR-058
    const res4 = await getVehicleCommissionReport({ vehicleCode: 'CAR-058', detail: true });
    console.log('4. CAR-058 count:', res4.body.data.length, 'Summary:', res4.body.summary);
}

run().catch(console.error);

