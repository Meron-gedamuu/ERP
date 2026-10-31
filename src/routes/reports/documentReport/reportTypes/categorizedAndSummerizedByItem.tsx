import ParentAndSubcategorySummary from './ParentAndSubcategorySummary';

export default function CategorizedAndSummrizedByItem({
  data,
  tableId,
  additionalInfo,
}: {
  data: any;
  tableId: string;
  additionalInfo: any;
}) {
  return (
    <ParentAndSubcategorySummary
      data={data}
      tableId={tableId}
      additionalInfo={additionalInfo}
    />
  );
}
