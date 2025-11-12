import React from 'react';
import type { FileState } from '../types';

interface SettingsPanelProps {
    file1: FileState;
    file2: FileState;
    startDate: string;
    endDate: string;
    onColumnChange: (fileNumber: 1 | 2, type: 'dateCol' | 'valueCol' | 'contextCol', value: string) => void;
    onStartDateChange: (date: string) => void;
    onEndDateChange: (date: string) => void;
}

const ColumnSelector: React.FC<{
    id: string;
    label: string;
    value: string;
    options: string[];
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
    disabled: boolean;
    optional?: boolean;
}> = ({ id, label, value, options, onChange, disabled, optional = false }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-slate-300 mb-1">{label}</label>
        <select
            id={id}
            value={value}
            onChange={onChange}
            disabled={disabled}
            className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
        >
            {disabled ? <option>Upload file first</option> :
                <>
                    <option value="">{optional ? 'None' : 'Select Column'}</option>
                    {options.map(header => <option key={header} value={header}>{header}</option>)}
                </>
            }
        </select>
    </div>
);

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ file1, file2, startDate, endDate, onColumnChange, onStartDateChange, onEndDateChange }) => {
    return (
        <div className="bg-slate-800 p-4 rounded-lg shadow-md space-y-4">
            <h3 className="font-semibold text-lg text-slate-200 border-b border-slate-700 pb-2">1. Select Date Range</h3>
             <div className="grid grid-cols-2 gap-2">
                 <div>
                    <label htmlFor="start-date" className="block text-sm font-medium text-slate-300 mb-1">Start Date</label>
                    <input
                        type="date"
                        id="start-date"
                        value={startDate}
                        onChange={(e) => onStartDateChange(e.target.value)}
                        className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                    />
                 </div>
                 <div>
                    <label htmlFor="end-date" className="block text-sm font-medium text-slate-300 mb-1">End Date</label>
                    <input
                        type="date"
                        id="end-date"
                        value={endDate}
                        onChange={(e) => onEndDateChange(e.target.value)}
                        className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                    />
                 </div>
            </div>
            
            <h3 className="font-semibold text-lg text-slate-200 border-b border-slate-700 pb-2 pt-2">2. Map Columns</h3>

            {/* File 1 Settings */}
            <div className="space-y-2 p-2 border border-slate-700 rounded-md">
                <p className="font-medium text-slate-400 text-sm truncate" title={file1.file?.name}>File 1: {file1.file?.name || 'N/A'}</p>
                <div className="grid grid-cols-1 gap-2">
                    <ColumnSelector id="file1-date" label="Date Column" value={file1.dateCol} options={file1.headers} onChange={(e) => onColumnChange(1, 'dateCol', e.target.value)} disabled={!file1.file} />
                    <ColumnSelector id="file1-value" label="Value Column (to compare)" value={file1.valueCol} options={file1.headers} onChange={(e) => onColumnChange(1, 'valueCol', e.target.value)} disabled={!file1.file} />
                    <ColumnSelector id="file1-context" label="Context Column (optional)" value={file1.contextCol} options={file1.headers} onChange={(e) => onColumnChange(1, 'contextCol', e.target.value)} disabled={!file1.file} optional />
                </div>
            </div>

            {/* File 2 Settings */}
            <div className="space-y-2 p-2 border border-slate-700 rounded-md">
                 <p className="font-medium text-slate-400 text-sm truncate" title={file2.file?.name}>File 2: {file2.file?.name || 'N/A'}</p>
                 <div className="grid grid-cols-1 gap-2">
                    <ColumnSelector id="file2-date" label="Date Column" value={file2.dateCol} options={file2.headers} onChange={(e) => onColumnChange(2, 'dateCol', e.target.value)} disabled={!file2.file} />
                    <ColumnSelector id="file2-value" label="Value Column (to compare)" value={file2.valueCol} options={file2.headers} onChange={(e) => onColumnChange(2, 'valueCol', e.target.value)} disabled={!file2.file} />
                    <ColumnSelector id="file2-context" label="Context Column (optional)" value={file2.contextCol} options={file2.headers} onChange={(e) => onColumnChange(2, 'contextCol', e.target.value)} disabled={!file2.file} optional />
                </div>
            </div>
        </div>
    );
};