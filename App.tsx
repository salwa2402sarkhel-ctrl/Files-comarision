import React, { useState, useCallback } from 'react';
import type { ComparisonResult, FileState } from './types';
import { parseExcelFile, compareData } from './services/comparisonService';
import { explainDiscrepancy } from './services/geminiService';
import { FileUploader } from './components/FileUploader';
import { ResultsDisplay } from './components/ResultsDisplay';
import { SettingsPanel } from './components/SettingsPanel';
import { LogoIcon } from './components/Icons';

const App: React.FC = () => {
    const [file1, setFile1] = useState<FileState>({ file: null, data: [], headers: [], dateCol: '', valueCol: '', contextCol: '' });
    const [file2, setFile2] = useState<FileState>({ file: null, data: [], headers: [], dateCol: '', valueCol: '', contextCol: '' });
    const today = new Date().toISOString().split('T')[0];
    const [startDate, setStartDate] = useState<string>(today);
    const [endDate, setEndDate] = useState<string>(today);
    const [result, setResult] = useState<ComparisonResult | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [explanation, setExplanation] = useState<string | null>(null);
    const [isExplanationLoading, setIsExplanationLoading] = useState<boolean>(false);

    const handleFileSelect = useCallback(async (file: File, fileNumber: 1 | 2) => {
        const setState = fileNumber === 1 ? setFile1 : setFile2;
        try {
            setError(null);
            const { data, headers } = await parseExcelFile(file);
            setState(prev => ({ ...prev, file, data, headers, dateCol: headers[0] || '', valueCol: '', contextCol: '' }));
            setResult(null); 
            setExplanation(null);
        } catch (err) {
            setError(`Error parsing file ${file.name}: ${err instanceof Error ? err.message : 'Unknown error'}`);
        }
    }, []);
    
    const handleColumnChange = (fileNumber: 1 | 2, type: 'dateCol' | 'valueCol' | 'contextCol', value: string) => {
        const setState = fileNumber === 1 ? setFile1 : setFile2;
        setState(prev => ({...prev, [type]: value}));
    };

    const handleCompare = () => {
        if (!file1.data.length || !file2.data.length || !startDate || !endDate || !file1.dateCol || !file2.dateCol || !file1.valueCol || !file2.valueCol) {
            setError("Please upload both files, select date and value columns for both, and choose a date range.");
            return;
        }
        if (new Date(startDate) > new Date(endDate)) {
            setError("Start date cannot be after end date.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setResult(null);
        setExplanation(null);

        try {
            const comparisonResult = compareData(
                file1.data, file2.data, startDate, endDate,
                file1.dateCol, file1.valueCol, file1.contextCol,
                file2.dateCol, file2.valueCol, file2.contextCol
            );
            setResult(comparisonResult);
        } catch (err)
 {
            setError(`Comparison failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleExplain = async () => {
        if (!result) return;
        setIsExplanationLoading(true);
        setExplanation(null);
        try {
            const aiExplanation = await explainDiscrepancy(result);
            setExplanation(aiExplanation);
        } catch (err) {
            setError(`AI explanation failed: ${err instanceof Error ? err.message : 'Please check your API key.'}`);
        } finally {
            setIsExplanationLoading(false);
        }
    };

    const isCompareDisabled = !file1.file || !file2.file || !startDate || !endDate || !file1.dateCol || !file2.dateCol || !file1.valueCol || !file2.valueCol || isLoading;

    return (
        <div className="min-h-screen bg-slate-900 font-sans p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <header className="flex items-center gap-4 mb-8">
                    <LogoIcon />
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-white">Excel Data Comparator</h1>
                        <p className="text-sm sm:text-base text-slate-400">Compare financial data and find discrepancies with AI insights.</p>
                    </div>
                </header>
                
                <main className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-1 flex flex-col gap-6">
                        <FileUploader id="file1" fileState={file1} onFileSelect={(file) => handleFileSelect(file, 1)} title="Source File 1 (Your File)" />
                        <FileUploader id="file2" fileState={file2} onFileSelect={(file) => handleFileSelect(file, 2)} title="Source File 2 (Comparison File)" />
                        
                        {(file1.file && file2.file) && (
                            <>
                                <SettingsPanel 
                                    file1={file1}
                                    file2={file2}
                                    startDate={startDate}
                                    endDate={endDate}
                                    onColumnChange={handleColumnChange}
                                    onStartDateChange={setStartDate}
                                    onEndDateChange={setEndDate}
                                />
                                <button
                                    onClick={handleCompare}
                                    disabled={isCompareDisabled}
                                    className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg shadow-lg hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 disabled:scale-100"
                                >
                                    {isLoading ? 'Comparing...' : 'Compare Files'}
                                </button>
                            </>
                        )}
                    </div>

                    <div className="lg:col-span-2">
                        {error && (
                            <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg mb-6">
                                <p className="font-bold">Error</p>
                                <p>{error}</p>
                            </div>
                        )}
                        <ResultsDisplay
                            result={result}
                            isLoading={isLoading}
                            onExplain={handleExplain}
                            explanation={explanation}
                            isExplanationLoading={isExplanationLoading}
                        />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default App;