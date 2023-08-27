export default function formatToBirr(amount:number){
 const formatedAmount = new Intl.NumberFormat('en-US',{
    style:'currency',
    currency:'Brr'
 }).format(amount)
 return formatedAmount
}