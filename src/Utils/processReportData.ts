
export default function ProcessData(data:any){
    const parents = data.map((data:any)=>data.articleParentDesc)
    const uniqueParents = [...new Set(parents)]
    let filteredData:any = []
    uniqueParents.map((parent)=>{
      const children = data.filter((d:any)=>d.articleParentDesc === parent).map((fd:any)=>fd.articleChildDesc)
      const uniqueChildren = [...new Set(children)]
  
      let constructedObject:any = {}
      for(let i=0;i<data.length;i++){
        if(data[i].articleParentDesc === parent){
         
          constructedObject.parentCategory = parent
          constructedObject.items = uniqueChildren.map((child)=>{
            return {
              childCategory:child,
              articles:data.filter((d:any)=>d.articleChildDesc === child),
            }
  
          })
          // data.filter(d=>d.articleParentDesc === parent).map((fd)=>({childCategory:fd.articleChildDesc}))
        }
        // return
      }
      filteredData.push(constructedObject)
    })
  
  return filteredData
  }