type QtyByUom = {
  uomCode: string;
  quantity: number;
  uomDesc: string;
};

const getQtySumByUom = (items: QtyByUom[]): QtyByUom[] => {
  const sums = new Map<string, QtyByUom>();

  items?.forEach(({ uomCode, quantity, uomDesc }) => {
    const existing = sums.get(uomCode);
    if (existing) {
      existing.quantity += quantity;
    } else {
      sums.set(uomCode, { uomCode, quantity, uomDesc });
    }
  });

  return Array.from(sums.values());
};

export default getQtySumByUom;
