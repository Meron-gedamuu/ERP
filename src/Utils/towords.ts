function convertToWords(amount:number) {
  let words = '';

  const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  const teens = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];

  function convertHundreds(num:number) {
    if (num > 99) {
      words += ones[Math.floor(num / 100)] + ' hundred ';
      num = num % 100;
    }
    if (num > 9 && num < 20) {
      words += teens[num - 10] + ' ';
    } else {
      words += tens[Math.floor(num / 10)] + ' ' + ones[num % 10] + ' ';
    }
  }

  let dollars = Math.floor(amount);
  const cents = Math.round((amount - dollars) * 100);

  if (dollars >= 1000000000) {
    convertHundreds(Math.floor(dollars / 1000000000));
    words += 'billion ';
    dollars = dollars % 1000000000;
  }
  if (dollars >= 1000000) {
    convertHundreds(Math.floor(dollars / 1000000));
    words += 'million ';
    dollars = dollars % 1000000;
  }
  if (dollars >= 1000) {
    convertHundreds(Math.floor(dollars / 1000));
    words += 'thousand ';
    dollars = dollars % 1000;
  }
  if (dollars >= 0) {
    convertHundreds(dollars);
    words += 'Birr ';
  }
  if (cents > 0) {
    words += 'and ';
    convertHundreds(cents);
    words += 'cents ';
  }

  return words;
}
export default convertToWords