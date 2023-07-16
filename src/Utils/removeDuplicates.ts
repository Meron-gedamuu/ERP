
const removeDuplicates = (arr:any) => {
    const result:any = [];
    arr.forEach((obj:any) => {
      if (result.findIndex((o:any) => o.ArticleName?.toLowerCase() === obj.ArticleName?.toLowerCase()) == -1) {
        result.push(obj);
      }
    });
    return result;
  };
 export default removeDuplicates