function constructConsignees(rawConsignees:any[]){
    if(rawConsignees.length > 0){
    const gslName = rawConsignees[0]?.gslName;
    const consignees:any[] = rawConsignees.flatMap((cons:any)=>[...new Map((cons.consignee?.map((cons:any)=>[cons?.code,cons]))).values()])
    return {
        gslName,
        consignee:consignees
    }
    }
}
export default constructConsignees