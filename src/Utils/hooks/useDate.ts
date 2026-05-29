import * as React from 'react'
import dayjs from 'dayjs';
import { Dayjs } from 'dayjs';
import useReactRouterQuery from '../../Utils/hooks/useQuery'
function useDate(dateCriterion: string, useTime?: boolean) {
  const date = dayjs()
  const query = useReactRouterQuery()
  const selectedFromDate = query.get('fromDate')
  const selectedToDate = query.get('toDate')
  const [fromDate, setFromDate] = React.useState<Dayjs | null>(null)
  const [toDate, setToDate] = React.useState<Dayjs | null>(null)
  React.useEffect(() => {
    switch (dateCriterion) {
      case 'daily':
        setFromDate(useTime ? date.startOf('day').hour(6).minute(0).second(0) : date.startOf('day'))
        setToDate(useTime ? date.add(1, 'day').startOf('day').hour(5).minute(59).second(59) : date.endOf('day'))
        break
      case 'weekly':
        setFromDate(useTime ? date.startOf('week').hour(6).minute(0).second(0) : date.startOf('week'))
        setToDate(useTime ? date.add(1, 'day').startOf('day').hour(5).minute(59).second(59) : date.endOf('day'))
        break;
      case 'monthly':
        setFromDate(useTime ? date.startOf('month').hour(6).minute(0).second(0) : date.startOf('month'))
        setToDate(useTime ? date.add(1, 'day').startOf('day').hour(5).minute(59).second(59) : date.endOf('day'))
        break;
      case 'annually':
        setFromDate(useTime ? date.startOf('year').hour(6).minute(0).second(0) : date.startOf('year'))
        setToDate(useTime ? date.add(1, 'day').startOf('day').hour(5).minute(59).second(59) : date.endOf('day'))
        break;
      case 'atdo':
        setFromDate(null)
        setToDate(null)
        break;
      case 'cr':
        setFromDate(null)
        setToDate(null)
        break;
      case 'showall':
        setFromDate(null)
        setToDate(null)
        break;
      default:
        return setFromDate(null)
    }
  }, [dateCriterion, useTime])
  return {
    fromDate,
    toDate,
    handleToDate: setToDate,
    handleFromDate: setFromDate,
  }
}
export default useDate