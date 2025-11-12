import React, { useState, useMemo } from 'react';
import type { ComparisonResult } from '../types';
import { CheckCircleIcon, ExclamationTriangleIcon, SparklesIcon } from './Icons';
import ReactMarkdown from 'react-markdown';
import { DetailedComparisonView } from './DetailedComparisonView';
import { DiscrepancyReport } from './DiscrepancyReport';

interface ResultsDisplayProps {
    result: ComparisonResult | null;
    isLoading: boolean;
    onExplain: () => void;
    explanation: string | null;
    isExplanationLoading: boolean;
}

type Tab = 'matched' | 'mismatched' | 'report';

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ result, isLoading, onExplain, explanation, isExplanationLoading }) => {
    const [activeTab, setActiveTab] = useState<Tab>('mismatched');

    const { matchedRows, mismatchedRows } = useMemo(() => {
        if (!result) return { matchedRows: [], mismatchedRows: [] };
        return {
            matchedRows: result.mergedData.filter(r => r.status === 'match'),
            mismatchedRows: result.mergedData.filter(r => r.status === 'mismatch'),
        };
    }, [result]);

    if (isLoading) {
        return (
             <div className="flex justify-center items-center h-96 bg-slate-800 rounded-lg">
                <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-indigo-500"></div>
            </div>
        );
    }

    if (!result) {
        return (
            <div className="flex flex-col justify-center items-center h-96 bg-slate-800 rounded-lg text-slate-500 text-center p-4">
                 <h3 className="text-xl font-medium">Ready for Comparison</h3>
                 <p>Upload two files, configure settings, and click "Compare Files" to see the results here.</p>
            </div>
        );
    }
    
    const isMatch = result.status === 'match';
    const dateText = result.startDate === result.endDate ? `Totals for ${result.startDate}` : `Totals for ${result.startDate} to ${result.endDate}`;
    
    const TabButton: React.FC<{tabId: Tab, label: string, count: number}> = ({tabId, label, count}) => (
        <button
            onClick={() => setActiveTab(tabId)}
            className={`px-4 py-2 text-sm font-semibold rounded-t-lg transition-colors ${activeTab === tabId ? 'bg-slate-700 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700/50'}`}
        >
            {label} <span className={`ml-1 px-2 py-0.5 rounded-full text-xs ${activeTab === tabId ? 'bg-indigo-500' : 'bg-slate-600'}`}>{count}</span>
        </button>
    );

    return (
        <div className="bg-slate-800 p-4 sm:p-6 rounded-lg shadow-xl space-y-6">
            <div className={`flex flex-col sm:flex-row items-center gap-4 p-4 rounded-lg ${isMatch ? 'bg-green-900/50 border-green-700' : 'bg-red-900/50 border-red-700'} border`}>
                {isMatch ? <CheckCircleIcon /> : <ExclamationTriangleIcon />}
                <div>
                     <h3 className="text-xl font-bold">{isMatch ? 'Data Matched' : 'Data Mismatch Found'}</h3>
                     <p className="text-sm">{isMatch ? `${dateText} are identical.` : `${dateText} do not match.`}</p>
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-center">
                <div className="bg-slate-700/50 p-4 rounded-lg">
                    <p className="text-sm text-slate-400 truncate" title={result.config.file1.name}>Total ({result.config.file1.valueCol})</p>
                    <p className="text-2xl font-bold font-mono text-white">{result.total1.toLocaleString()}</p>
                </div>
                 <div className="bg-slate-700/50 p-4 rounded-lg">
                    <p className="text-sm text-slate-400 truncate" title={result.config.file2.name}>Total ({result.config.file2.valueCol})</p>
                    <p className="text-2xl font-bold font-mono text-white">{result.total2.toLocaleString()}</p>
                </div>
            </div>
            
            {!isMatch && (
                <div>
                    <div className="border-b border-slate-700 flex space-x-1">
                        <TabButton tabId="mismatched" label="Mismatched Data" count={mismatchedRows.length} />
                        <TabButton tabId="matched" label="Matched Data" count={matchedRows.length} />
                        <TabButton tabId="report" label="Exportable Report" count={mismatchedRows.length} />
                    </div>
                     <div className="bg-slate-700 p-2 rounded-b-lg">
                        {activeTab === 'matched' && <DetailedComparisonView mergedData={matchedRows} config={result.config} />}
                        {activeTab === 'mismatched' && <DetailedComparisonView mergedData={mismatchedRows} config={result.config} />}
                        {activeTab === 'report' && <DiscrepancyReport mismatchedData={mismatchedRows} config={result.config} />}
                    </div>
                </div>
            )}
            
             <div className="border-t border-slate-700 pt-6">
                <button
                    onClick={onExplain}
                    disabled={isExplanationLoading}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 bg-slate-700 text-white font-bold py-2 px-4 rounded-lg shadow-lg hover:bg-slate-600 disabled:bg-slate-700/50 disabled:text-slate-500 disabled:cursor-not-allowed transition-all duration-300"
                >
                    <SparklesIcon />
                    {isExplanationLoading ? 'Generating...' : 'Explain with AI'}
                </button>
                
                {explanation && (
                    <div className="mt-4 bg-slate-900/70 p-4 rounded-lg prose prose-invert prose-sm max-w-none prose-p:text-slate-300 prose-headings:text-slate-100">
                        <ReactMarkdown>{explanation}</ReactMarkdown>
                    </div>
                )}
            </div>
        </div>
    );
};