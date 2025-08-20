type InputData = {
    ip: string;
    preference: string;
    posDevice: string;
    name: string;
    stationDevice: string;
    model: string;
    connectionType: string;
    host: string | null;
    remark: string;
    hostName: string | null;
    store: string;
  };
  
  type GroupedOutput = {
    code: string; // Can be a combination of posCode and printerCode or any unique identifier
    posCode: string;
    printerCode: string;
    categoryCodes: string[];
  };
  
  export default function groupByPosAndStation(data: InputData[]): GroupedOutput[] {
    const map = new Map<string, GroupedOutput>();
    for (const item of data) {
      const key = `${item.posDevice}_${item.stationDevice}`;
  
      if (!map.has(key)) {
        map.set(key, {
          code: key,
          posCode: item.posDevice,
          printerCode: item.stationDevice,
          categoryCodes: [item.preference],
        });
      } else {
        const group = map.get(key)!;
        if (!group.categoryCodes.includes(item.preference)) {
          group.categoryCodes.push(item.preference);
        }
      }
    }
  
    return Array.from(map.values());
  }
  