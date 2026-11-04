const https = require('https');

function get(path) {
    return new Promise((resolve) => {
        const req = https.get(`https://morqorios-api.4loop.tech/api/${path}`, { rejectUnauthorized: false }, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    resolve({ path, status: res.statusCode, body: JSON.parse(data) });
                } catch (e) {
                    resolve({ path, status: res.statusCode, body: data });
                }
            });
        });
        req.on('error', err => resolve({ path, status: 'ERROR', error: err.message }));
    });
}

async function main() {
    // 1. Let's see what branches exist from organization/company/?type=LKUP000000490 (or other lookups)
    const stores = await get('organization/company/?type=LKUP000000490');
    console.log('Stores / branches:');
    const branchIds = new Set();
    if (Array.isArray(stores.body)) {
        for (const s of stores.body) {
            if (s.parentId) branchIds.add(s.parentId);
            if (s.id) branchIds.add(s.id);
            if (s.code) branchIds.add(s.code);
        }
    }
    console.log('Candidate branch IDs:', Array.from(branchIds));

    for (const b of branchIds) {
        const res = await get(`voucher/headerReferenceConsignee?voucherDefinition=136&branch=${b}`);
        if (Array.isArray(res.body)) {
            const totalConsignees = res.body.reduce((sum, g) => sum + (g.consignee ? g.consignee.length : 0), 0);
            if (totalConsignees > 0) {
                console.log(`FOUND CONSIGNEES for branch=${b}! Count: ${totalConsignees}`);
                console.log('First 2 consignees:', res.body[0].consignee.slice(0, 2));
            }
        }
    }

    // Also check other document definitions: 136, 137, 342, 343, 106, 108
    for (const d of [136, 137, 106, 108, 123, 122]) {
        const res = await get(`voucher/headerReferenceConsignee?voucherDefinition=${d}`);
        if (Array.isArray(res.body)) {
            const totalConsignees = res.body.reduce((sum, g) => sum + (g.consignee ? g.consignee.length : 0), 0);
            console.log(`voucherDefinition=${d} (no branch) -> groups: ${res.body.length}, totalConsignees: ${totalConsignees}`);
            if (totalConsignees > 0) {
                console.log(`  Sample from d=${d}:`, res.body[0].consignee.slice(0, 2));
            }
        }
    }
}

main().catch(console.error);

