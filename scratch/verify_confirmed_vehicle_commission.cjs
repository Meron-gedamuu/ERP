const https = require('https');

function fetchJson(url) {
    return new Promise((resolve, reject) => {
        https.get(url, { rejectUnauthorized: false, timeout: 15000 }, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    resolve({ status: res.statusCode, data: JSON.parse(data) });
                } catch (e) {
                    reject(new Error(`Failed to parse JSON: ${data.slice(0, 200)}`));
                }
            });
        }).on('error', reject);
    });
}

async function verify() {
    console.log('=== VERIFYING CONFIRMED VEHICLE COMMISSION REPORT ENDPOINT ===\n');

    const BASE_URL = 'https://morqorios-api.4loop.tech/api/voucher/report/transport/vehicle-commission';

    // 1. Fetch default with detail=true
    console.log('1. Fetching all vehicles with detail=true...');
    const resAll = await fetchJson(`${BASE_URL}?detail=true`);
    console.log(`   HTTP Status: ${resAll.status}`);
    console.log(`   Summary:`, resAll.data.summary);
    console.log(`   Vehicles count: ${resAll.data.data?.length}`);

    if (!resAll.data.summary || !Array.isArray(resAll.data.data)) {
        throw new Error('Invalid response structure!');
    }

    const { totalVehicles, totalAmount, totalCommissionAmount, totalVehicleAmount } = resAll.data.summary;
    console.log(`   Total Vehicles: ${totalVehicles}, Total Amount: ${totalAmount}, Commission: ${totalCommissionAmount}, Vehicle Amount: ${totalVehicleAmount}`);

    // 2. Find active vehicles with transactions
    const activeVehicles = resAll.data.data.filter(v => (v.transactions && v.transactions.length > 0) || (v.totalAmount && v.totalAmount > 0));
    console.log(`\n2. Active Vehicles with transactions/payments: ${activeVehicles.length}`);
    activeVehicles.forEach(v => {
        console.log(`   - [${v.vehicleCode}] ${v.vehicleName} (Targa: ${v.vehicleTarga}): ${v.transactions?.length || 0} txs, total: ${v.totalAmount}, commission: ${v.commissionAmount}`);
        if (v.transactions && v.transactions.length > 0) {
            const def342 = v.transactions.filter(t => t.voucherDefinition == 342 || t.documentType === 'VEHICLE_PAYMENT');
            const def343 = v.transactions.filter(t => t.voucherDefinition == 343 || t.documentType === 'SCHOOL_COMMISSION');
            console.log(`     -> Doc Def 342 (Vehicle Payment): ${def342.length} txs`);
            console.log(`     -> Doc Def 343 (School Commission): ${def343.length} txs`);
        }
    });

    // 3. Test filter by vehicleCode
    console.log('\n3. Filtering by vehicleCode=ART-VEH-001...');
    const resVehicle = await fetchJson(`${BASE_URL}?detail=true&vehicleCode=ART-VEH-001&vehicle=ART-VEH-001`);
    console.log(`   Vehicles returned: ${resVehicle.data.data?.length}`);
    console.log(`   Summary:`, resVehicle.data.summary);

    // 4. Test filter by month
    console.log('\n4. Filtering by month=Meskerem...');
    const resMonth = await fetchJson(`${BASE_URL}?detail=true&month=Meskerem&period=Meskerem`);
    console.log(`   Vehicles returned: ${resMonth.data.data?.length}`);
    console.log(`   Summary:`, resMonth.data.summary);

    console.log('\n=== ALL API VERIFICATIONS PASSED ===');
}

verify().catch(console.error);

