function formatMinutes(minutes: number): string {
     if(minutes === 0){
        return '-';
     }
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hrs > 0 && mins > 0) {
        return `${hrs}h ${mins}m`;
    } else if (hrs > 0) {
        return `${hrs}h`;
    } else {
        return `${mins}m`;
    }
}
export default formatMinutes