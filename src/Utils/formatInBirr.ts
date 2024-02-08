export default function formatToBirr(amount:number){
 const formatedAmount = new Intl.NumberFormat('en-US',{
    style:'currency',
    currency:'ETB',
    maximumFractionDigits:3
 }).format(amount)
 return formatedAmount
}