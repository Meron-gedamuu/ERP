import { Stack } from "@mui/material";
import { useEffect, useState } from "react";

export default function TestParent(){
  const [count,setCount] = useState([1,2,3,4])
  useEffect(()=>{console.log('parent rendering')},[])
 return (
    <Stack spacing={1}>
      {
        count.map((item)=>(
          <Child 
          key={item}
          increment={(value:number)=>setCount([...count,value])}
          defaultValue={item}
          />
        ))
      }
    </Stack>
 )
}
function Child(props:{increment:(value:number)=>void,defaultValue:number}){
  const {increment,defaultValue} = props
  useEffect(()=>{console.log('child rendering')},[])
  return(
    <button
     onClick={()=>increment(defaultValue+1)}
     style={{
      alignSelf:'center'
     }}
    >
      {defaultValue}
    </button>
  )
}