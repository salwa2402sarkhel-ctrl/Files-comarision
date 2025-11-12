import React from 'react';
import type { MergedRow, ComparisonResult } from '../types';

interface DetailedComparisonViewProps {
    mergedData: MergedRow[];
    config: ComparisonResult['config'];
}

// A simplified date formatter for display
const formatDate = (dateValue: any): string => {
    if (!dateValue) return '';
    if (dateValue instanceof Date) {
        return dateValue.toISOString().split('T')[0];
    }
    if (typeof dateValue === 'string') {
        const d = new Date(dateValue);
        if (!isNaN(d.getTime())) {
            return d.toISOString().split('T')[0];
        }
    }
    return String(dateValue);
};

const formatNumber = (numValue: any): string => {
    if (numValue === null || numValue === undefined || numValue === '') return '';
    const num = Number(numValue);
    if (isNaN(num)) return '';
    return num.toLocaleString();
}


export const DetailedComparisonView: React.FC<DetailedComparisonViewProps> = ({ mergedData, config }) => {
    const { file1, file2 } = config;

    return (
        <div>
            <h3 className="text-lg font-semibold mb-3 text-slate-100 sr-only">Detailed Transaction View</h3>
            <div className="max-h-96 overflow-auto bg-slate-800/50 p-1 rounded-lg">
                <table className="w-full text-sm text-left table-auto">
                    <thead className="text-xs text-slate-300 uppercase bg-slate-700/80 sticky top-0 z-10 backdrop-blur-sm">
                        <tr>
                            {/* File 1 Headers */}
                            <th scope="col" className="px-4 py-2 font-semibold text-center border-b-2 border-slate-600" colSpan={2}>{file1.name}</th>
                            {/* Separator */}
                            <th scope="col" className="bg-slate-800/50 w-2 p-0 border-b-2 border-slate-600"></th>
                            {/* File 2 Headers */}
                            <th scope="col" className="px-4 py-2 font-semibold text-center border-b-2 border-slate-600" colSpan={2}>{file2.name}</th>
                        </tr>
                        <tr>
                            {/* File 1 Sub-headers */}
                            <th scope="col" className="px-2 py-2">{file1.dateCol}</th>
                            <th scope="col" className="px-2 py-2 text-right">{file1.valueCol}</th>
                             {/* Separator */}
                            <th scope="col" className="bg-slate-800/50 w-2 p-0"></th>
                            {/* File 2 Sub-headers */}
                            <th scope="col" className="px-2 py-2">{file2.dateCol}</th>
                            <th scope="col" className="px-2 py-2 text-right">{file2.valueCol}</th>
                        </tr>
                    </thead>
                    <tbody className="font-mono">
                        {mergedData.map((mergedRow) => {
                            const valueClass = mergedRow.status === 'match'
                                ? 'text-green-400 font-semibold'
                                : 'text-red-400 font-semibold';

                            return (
                                <tr key={mergedRow.id} className="border-b border-slate-700/50 hover:bg-slate-700/40 transition-colors">
                                    {/* File 1 Data */}
                                    <td className="px-2 py-1.5 truncate">{formatDate(mergedRow.row1?.[file1.dateCol])}</td>
                                    <td className={`px-2 py-1.5 text-right ${mergedRow.row1 ? valueClass : ''}`}>{formatNumber(mergedRow.row1?.[file1.valueCol])}</td>
                                    
                                    {/* Separator */}
                                    <td className="bg-slate-700 w-2 p-0"></td>

                                    {/* File 2 Data */}
                                    <td className="px-2 py-1.5 truncate">{formatDate(mergedRow.row2?.[file2.dateCol])}</td>
                                    <td className={`px-2 py-1.5 text-right ${mergedRow.row2 ? valueClass : ''}`}>{formatNumber(mergedRow.row2?.[file2.valueCol])}</td>
                                </tr>
                            );
                        })}
                        {mergedData.length === 0 && (
                            <tr>
                                <td colSpan={5} className="text-center py-4 text-slate-500 italic">No transactions found for this view.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};