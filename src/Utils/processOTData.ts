export interface OTRecord {
  personCode: string;
  personName: string;
  departmentCode: string | null;
  department: string | null;
  workDate: string;
  allPunchTimes: string;
  totalOTMinutes: number;
  // Dynamic access for OT fields
  [key: string]: any;
}

/**
 * Processes an array of attendance records to resolve Overtime values.
 * Rule: If Adjusted OT exists (non-null, non-zero), it overrides Normal OT.
 * The '... Adjusted' keys are removed from the final output.
 */
export default function processOTData(data: OTRecord[],otTypes:string[]): OTRecord[] {
  // List of the base OT field names to check
  
 return data.reduce((results: OTRecord[], record) => {
    // Create a shallow copy to avoid mutating the original data
    const newRecord = { ...record };
    let hasAnyValidOT = false;
    let calculatedTotal = 0;

    otTypes.forEach((otType) => {
      const adjustedKey = `${otType} Adjusted`;
      
      // Retrieve values
      const normalVal = newRecord[otType];
      const adjustedVal = newRecord[adjustedKey];

      // Logic: Determine effective value for calculation (Adjusted overrides Normal)
      let effectiveVal = normalVal;
      if (adjustedVal !== null && adjustedVal !== undefined && adjustedVal !== 0) {
        effectiveVal = adjustedVal;
      }

      // Calculate total and validity based on effective value, but DO NOT modify the record fields
      // We preserve the original values of both Normal and Adjusted fields.
      if (typeof effectiveVal === 'number' && effectiveVal > 0) {
        hasAnyValidOT = true;
        calculatedTotal += effectiveVal;
      }
    });

    // Filter: Only include the record if it has at least one valid OT value
    if (hasAnyValidOT) {
      // Update totalOTMinutes to match the resolved values
      newRecord.totalOTMinutes = calculatedTotal;
      results.push(newRecord);
    }

    return results;
  }, []);
}

// --- Example Usage with your Sample Data ---


// Run the function

// Output the result to console