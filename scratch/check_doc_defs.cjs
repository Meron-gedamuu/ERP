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
    const res = await get('voucherDefinition');
    if (res.status === 200 && Array.isArray(res.body)) {
        const allDefs = res.body.flatMap(g => g.voucherDefinitions || [g]);
        console.log('Total definitions:', allDefs.length);
        const match342 = allDefs.find(d => d.code == 342 || d.id == 342 || d.documentDefinitionCode == 342);
        const match343 = allDefs.find(d => d.code == 343 || d.id == 343 || d.documentDefinitionCode == 343);
        console.log('Doc Def 342:', match342);
        console.log('Doc Def 343:', match343);
        const relevant = allDefs.filter(d => {
            const str = JSON.stringify(d).toLowerCase();
            return str.includes('vehicle') || str.includes('commission') || str.includes('transport') || str.includes('car') || str.includes('342') || str.includes('343');
        });
        console.log('Relevant doc defs:', relevant);
    } else {
        console.log('Status:', res.status);
    }
}

main().catch(console.error);
