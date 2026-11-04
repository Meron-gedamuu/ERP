const https = require('https');

const paths = [
    'voucher/report/vehicle/commission',
    'voucher/report/vehicle/commission/',
    'voucher/report/vehicle/payment',
    'voucher/report/vehicleCommission',
    'voucher/report/vehicle-commission',
    'voucher/report/vehicle',
    'voucher/report/vehicles',
    'voucher/report/commission',
    'voucher/report/commissions',
    'voucher/report/transport',
    'voucher/report/transport/commission',
    'voucher/report/transportCommission',
    'voucher/report/person/commission',
    'voucher/report/person/payment',
    'voucher/report/person/payment?detail=true',
    'voucher/report/person/payment?detail=true&voucherDefinition=343',
    'voucher/report/person/payment?voucherDefinition=343',
    'voucher/report/person/payment?voucherDefinition=342',
    'voucher/report/person/payment?documentDefinition=343',
    'voucher/report/person/payment?documentDefinition=342',
    'voucher/report/person/payment?detail=true&vehicleCode=ART-VEH-001',
    'voucher/report/person/payment?vehicleCode=ART-VEH-001',
    'voucher/report/person/payment?vehicle=ART-VEH-001',
    'voucher/report/person/payment?vehicle=CAR-001',
    'voucher/report/person/payment?vehicleCode=CAR-001',
    'voucher/report/vehicle/ART-VEH-001',
    'voucher/report/commission/343',
    'voucher/report/342',
    'voucher/report/343',
    'voucher/report/document/342',
    'voucher/report/document/343',
    'voucher/headerReferenceConsignee?voucherDefinition=342',
    'voucher/headerReferenceConsignee?voucherDefinition=343',
    'voucher/report/general/vehicleCommission',
    'voucher/report/payment/vehicleCommission',
    'voucher/report/payment/vehicle'
];

function check(p) {
    return new Promise((resolve) => {
        const req = https.get(`https://morqorios-api.4loop.tech/api/${p}`, { rejectUnauthorized: false }, (res) => {
            let data = '';
            res.on('data', chunk => { if (data.length < 500) data += chunk; });
            res.on('end', () => resolve({ path: p, status: res.statusCode, data: data.slice(0, 200) }));
        });
        req.on('error', err => resolve({ path: p, status: 'ERROR', error: err.message }));
    });
}

async function main() {
    console.log('Testing endpoint paths...');
    for (const p of paths) {
        const res = await check(p);
        console.log(`[${res.status}] ${res.path}`);
        if (res.status === 200) {
            console.log(`   DATA: ${res.data}\n`);
        }
    }
}

main().catch(console.error);

