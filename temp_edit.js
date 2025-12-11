const fs = require('fs');

const filePath = 'd:/4Loop/project_1/src/routes/warehouse/sets/setForm.tsx';
let content = fs.readFileSync(filePath, 'utf8');

// Add onClick to button (line 749)
content = content.replace(
    /(\s+}})\r?\n(\s+)>\r?\n(\s+Setup Item Details)/,
    '$1\r\n$2onClick={() => setOpenSetDetails(true)}\r\n$2>\r\n$3'
);

// Add SetItemDetails component before closing Stack tags
content = content.replace(
    /([ \t]+<\/TrapFocus>\r?\n)([ \t]+<\/Stack>\r?\n[ \t]+<\/Stack>)/,
    '$1$2                                                        <SetItemDetails\r\n' +
    '                                                            open={openSetDetails}\r\n' +
    '                                                            onClose={() => setOpenSetDetails(false)}\r\n' +
    '                                                            baseItems={baseItems}\r\n' +
    '                                                            setBaseItems={setBaseItems}\r\n' +
    '                                                            variantItems={variantItems}\r\n' +
    '                                                            setVariantItems={setVariantItems}\r\n' +
    '                                                        />\r\n' +
    '$2'
);

fs.writeFileSync(filePath, content, 'utf8');
console.log('File updated successfully');
