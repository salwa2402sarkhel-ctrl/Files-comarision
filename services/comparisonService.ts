import type { ExcelRow, ComparisonResult, ProcessedRow, MergedRow } from '../types';

declare const XLSX: any; // Using CDN, so XLSX is globally available

export const parseExcelFile = (file: File): Promise<{ data: ExcelRow[], headers: string[] }> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = event.target?.result;
                const workbook = XLSX.read(data, { type: 'binary', cellDates: true });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                const json: ExcelRow[] = XLSX.utils.sheet_to_json(worksheet);
                const headers = json.length > 0 ? Object.keys(json[0]) : [];
                resolve({ data: json, headers });
            } catch (error) {
                reject(error);
            }
        };
        reader.onerror = (error) => reject(error);
        reader.readAsBinaryString(file);
    });
};

const normalizeDate = (dateValue: any): string => {
    if (dateValue instanceof Date) {
        return dateValue.toISOString().split('T')[0];
    }
    if (typeof dateValue === 'string') {
        try {
            const parsedDate = new Date(dateValue);
            if (!isNaN(parsedDate.getTime())) {
                 return parsedDate.toISOString().split('T')[0];
            }
        } catch {
            return dateValue;
        }
    }
    return String(dateValue);
};

const processFileData = (
    data: ExcelRow[],
    dateCol: string,
    valueCol: string,
    startDate: string,
    endDate: string
): { total: number, processedRows: ProcessedRow[] } => {
    let total = 0;
    const processedRows: ProcessedRow[] = [];

    data
        .filter(row => {
            const rowDate = normalizeDate(row[dateCol]);
            return rowDate && !isNaN(new Date(rowDate).getTime()) && rowDate >= startDate && rowDate <= endDate;
        })
        .forEach((row, index) => {
            const rowValue = Number(row[valueCol] || 0);
            
            if (!isNaN(rowValue) && rowValue !== 0) {
                 total += rowValue;
                 processedRows.push({
                    ...row,
                    _id: `row-${index}-${Math.random()}`,
                    _value: rowValue,
                });
            }
        });
    
    return { total, processedRows };
};

export const compareData = (
    data1: ExcelRow[], data2: ExcelRow[], startDate: string, endDate: string,
    dateCol1: string, valueCol1: string, contextCol1: string,
    dateCol2: string, valueCol2: string, contextCol2: string
): ComparisonResult => {
    
    const { total: total1, processedRows: rows1 } = processFileData(data1, dateCol1, valueCol1, startDate, endDate);
    const { total: total2, processedRows: rows2 } = processFileData(data2, dateCol2, valueCol2, startDate, endDate);
    
    const mergedData: MergedRow[] = [];
    const valuesMap2 = new Map<number, ProcessedRow[]>();
    
    // Group rows from file 2 by their value for efficient matching
    rows2.forEach(row => {
        const value = parseFloat(row._value.toFixed(5));
        if (!valuesMap2.has(value)) {
            valuesMap2.set(value, []);
        }
        valuesMap2.get(value)!.push(row);
    });

    const matchedInFile1 = new Set<string>();

    // Find matches
    rows1.forEach(row1 => {
        const value1 = parseFloat(row1._value.toFixed(5));
        const matchingRows2 = valuesMap2.get(value1);
        
        if (matchingRows2 && matchingRows2.length > 0) {
            const row2 = matchingRows2.shift()!; // Take one match
            mergedData.push({
                id: `match-${row1._id}-${row2._id}`,
                row1: row1,
                row2: row2,
                status: 'match'
            });
            matchedInFile1.add(row1._id);
        }
    });
    
    // Add unmatched from file 1
    rows1.forEach(row1 => {
        if (!matchedInFile1.has(row1._id)) {
            mergedData.push({
                id: `mismatch-${row1._id}`,
                row1: row1,
                row2: null,
                status: 'mismatch'
            });
        }
    });

    // Add remaining unmatched from file 2
    for (const rows of valuesMap2.values()) {
        rows.forEach(row2 => {
            mergedData.push({
                id: `mismatch-${row2._id}`,
                row1: null,
                row2: row2,
                status: 'mismatch'
            });
        });
    }

    const sortFn = (a: MergedRow, b: MergedRow) => {
        if (a.status === 'mismatch' && b.status === 'match') return -1;
        if (a.status === 'match' && b.status === 'mismatch') return 1;

        const dateA = new Date(normalizeDate(a.row1?.[dateCol1] ?? a.row2?.[dateCol2] ?? 0)).getTime();
        const dateB = new Date(normalizeDate(b.row1?.[dateCol1] ?? b.row2?.[dateCol2] ?? 0)).getTime();

        if (dateA !== dateB) return dateA - dateB;
        
        const valueA = a.row1?._value ?? a.row2?._value ?? 0;
        const valueB = b.row1?._value ?? b.row2?._value ?? 0;
        
        return Math.abs(valueB) - Math.abs(valueA);
    };

    mergedData.sort(sortFn);

    const hasMismatches = mergedData.some(r => r.status === 'mismatch');
    const totalsMatch = parseFloat(total1.toFixed(2)) === parseFloat(total2.toFixed(2));

    return {
        status: totalsMatch && !hasMismatches ? 'match' : 'mismatch',
        total1: parseFloat(total1.toFixed(2)),
        total2: parseFloat(total2.toFixed(2)),
        startDate,
        endDate,
        mergedData: mergedData,
        config: {
             file1: { dateCol: dateCol1, valueCol: valueCol1, contextCol: contextCol1 },
             file2: { dateCol: dateCol2, valueCol: valueCol2, contextCol: contextCol2 }
        }
    };
};