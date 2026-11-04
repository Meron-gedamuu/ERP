const fs = require('fs');

const raw = fs.readFileSync('C:\\Users\\Administrator\\.gemini\\antigravity\\brain\\95379323-e70f-42b9-bb90-1a8855cfc1b0\\scratch\\student_payment_response.json', 'utf8');
const data = JSON.parse(raw);
const records = Array.isArray(data) ? data : (data.data || []);

for (const rec of records) {
    if (Array.isArray(rec.paymentInfo)) {
        for (const p of rec.paymentInfo) {
            if (p.commissioned || p.commissionAmount || (p.transactions && p.transactions.length > 0)) {
                console.log('Record Student:', rec.studentCode, rec.fullName, 'Vehicle:', rec.vehicleCode, rec.vehicleName);
                console.log('Payment period info:', {
                    payment: p.payment,
                    expectedAmount: p.expectedAmount,
                    paidAmount: p.paidAmount,
                    commissioned: p.commissioned,
                    commissionAmount: p.commissionAmount,
                    status: p.status
                });
                if (p.transactions && p.transactions.length > 0) {
                    console.log('Transaction item sample:', p.transactions[0]);
                }
                console.log('-------------------------------------------');
            }
        }
    }
}

