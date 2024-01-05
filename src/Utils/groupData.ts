export function constructData(data:any,groupingKey:string){
    const groupedData:any = {};
    for (const obj of data) {
        const code = obj[groupingKey];
        if (code in groupedData) {
            groupedData[code].push(obj);
        } else {
            groupedData[code] = [obj];
        }
    }
return groupedData
}