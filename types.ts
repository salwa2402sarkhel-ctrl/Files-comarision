export type ExcelRow = {
    [key: string]: string | number;
};

// Represents a row after it has been filtered by date and assigned a value
export interface ProcessedRow extends ExcelRow {
    _id: string; // Unique ID for React key
    _value: number; // The calculated value for this row from the valueCol
}

// Represents a single row in the combined, side-by-side detailed view
export interface MergedRow {
    id: string;
    row1: ProcessedRow | null;
    row2: ProcessedRow | null;
    status: 'match' | 'mismatch';
}

export interface ComparisonResult {
    status: 'match' | 'mismatch';
    total1: number;
    total2: number;
    startDate: string;
    endDate: string;
    mergedData: MergedRow[];
    config: {
        file1: { name?: string, dateCol: string, valueCol: string, contextCol: string };
        file2: { name?: string, dateCol: string, valueCol: string, contextCol: string };
    }
}

export interface FileState {
    file: File | null;
    data: ExcelRow[];
    headers: string[];
    dateCol: string;
    valueCol: string;
    contextCol: string;
}