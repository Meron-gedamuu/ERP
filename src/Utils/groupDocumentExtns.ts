type Item = {
  Id: string;
  code: string;
  voucher: string;
  voucherExtension: string;
  number: string;
  remark: string | null;
  name: string;
};

export default function groupByName(data: Item[]) {
  return data.reduce<Record<string, Item[]>>((acc, item) => {
    const key = item.name;

    if (!acc[key]) {
      acc[key] = [];
    }

    acc[key].push(item);

    return acc;
  }, {});
}
