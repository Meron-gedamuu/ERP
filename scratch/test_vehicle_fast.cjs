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
    console.log('Testing specific vehicle queries...');

    // Filter by ART-VEH-001
    const res1 = await getVehicleCommissionReport({ vehicleCode: 'ART-VEH-001', detail: true });
    console.log('1. ART-VEH-001:', { count: res1.body.data.length, summary: res1.body.summary });

    // Filter by ART-VEH-001 + Meskerem
    const res2 = await getVehicleCommissionReport({ vehicleCode: 'ART-VEH-001', month: 'Meskerem', detail: true });
    console.log('2. ART-VEH-001 + Meskerem:', { count: res2.body.data.length, summary: res2.body.summary });

    // Filter by CAR-001
    const res3 = await getVehicleCommissionReport({ vehicleCode: 'CAR-001', detail: true });
    console.log('3. CAR-001:', { count: res3.body.data.length, summary: res3.body.summary });
}

run().catch(console.error);

