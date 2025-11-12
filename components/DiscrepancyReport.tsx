import React from 'react';
import type { MergedRow, ComparisonResult } from '../types';
import { ExportControls } from './ExportControls';

interface DiscrepancyReportProps {
    mismatchedData: MergedRow[];
    config: ComparisonResult['config'];
}

const formatDate = (dateValue: any): string => {
    if (!dateValue) return '';
    if (dateValue instanceof Date) return dateValue.toISOString().split('T')[0];
    if (typeof dateValue === 'string') {
        const d = new Date(dateValue);
        if (!isNaN(d.getTime())) return d.toISOString().split('T')[0];
    }
    return String(dateValue);
};

const formatValue = (value: any): string => {
    if (value === null || value === undefined) return '';
    const num = Number(value);
    return isNaN(num) ? String(value) : num.toLocaleString();
};

const getContext = (value: any): string => {
     if (value === null || value === undefined) return '';
     return String(value);
}

export const DiscrepancyReport: React.FC<DiscrepancyReportProps> = ({ mismatchedData, config }) => {
    const { file1, file2 } = config;
    const tableId = "discrepancy-report-table";

    return (
        <div className="space-y-4">
             <ExportControls 
                tableId={tableId} 
                fileName={`Discrepancy Report ${config.file1.name} vs ${config.file2.name}`}
                disabled={mismatchedData.length === 0}
            />
            <div className="max-h-96 overflow-auto bg-slate-800/50 p-1 rounded-lg">
                <table id={tableId} className="w-full text-sm text-left table-auto">
                    <thead className="text-xs text-slate-300 uppercase bg-slate-700/80 sticky top-0 z-10 backdrop-blur-sm">
                        <tr>
                            <th rowSpan={2} className="px-2 py-2 border-b border-r border-slate-600 align-bottom">Date</th>
                            <th colSpan={2} className="px-2 py-2 text-center border-b border-r border-slate-600">{file1.name || 'File 1'}</th>
                            <th colSpan={2} className="px-2 py-2 text-center border-b border-slate-600">{file2.name || 'File 2'}</th>
                        </tr>
                        <tr>
                            <th className="px-2 py-2 text-right border-b border-r border-slate-600">{file1.valueCol}</th>
                            <th className="px-2 py-2 border-b border-r border-slate-600">{file1.contextCol || 'Context'}</th>
                            <th className="px-2 py-2 text-right border-b border-r border-slate-600">{file2.valueCol}</th>
                            <th className="px-2 py-2 border-b border-slate-600">{file2.contextCol || 'Context'}</th>
                        </tr>
                    </thead>
                    <tbody className="font-mono">
                         {mismatchedData.map((row) => {
                            const date = formatDate(row.row1?.[file1.dateCol] ?? row.row2?.[file2.dateCol]);
                            return (
                                <tr key={row.id} className="border-b border-slate-700/50 hover:bg-slate-700/40">
                                    <td className="px-2 py-1.5 border-r border-slate-700/50 text-slate-300">{date}</td>
                                    <td className="px-2 py-1.5 text-right border-r border-slate-700/50 text-red-400 font-semibold">{formatValue(row.row1?._value)}</td>
                                    <td className="px-2 py-1.5 border-r border-slate-700/50 text-slate-400 truncate">{getContext(row.row1?.[file1.contextCol])}</td>
                                    <td className="px-2 py-1.5 text-right border-r border-slate-700/50 text-red-400 font-semibold">{formatValue(row.row2?._value)}</td>
                                    <td className="px-2 py-1.5 text-slate-400 truncate">{getContext(row.row2?.[file2.contextCol])}</td>
                                </tr>
                            )
                         })}
                         {mismatchedData.length === 0 && (
                            <tr>
                                <td colSpan={5} className="text-center py-4 text-slate-500 italic">No discrepancies to report.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};