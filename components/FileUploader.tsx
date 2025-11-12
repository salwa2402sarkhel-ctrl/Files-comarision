
import React from 'react';
import type { FileState } from '../types';
import { UploadIcon } from './Icons';

interface FileUploaderProps {
    id: string;
    fileState: FileState;
    onFileSelect: (file: File) => void;
    title: string;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ id, fileState, onFileSelect, title }) => {
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            onFileSelect(e.target.files[0]);
        }
    };

    return (
        <div className="bg-slate-800 p-4 rounded-lg shadow-md">
            <h3 className="font-semibold text-lg mb-2 text-slate-200">{title}</h3>
            <label
                htmlFor={id}
                className="flex flex-col items-center justify-center w-full h-24 border-2 border-slate-600 border-dashed rounded-lg cursor-pointer bg-slate-700/50 hover:bg-slate-700 transition-colors"
            >
                <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
                    <UploadIcon />
                    {fileState.file ? (
                         <p className="text-sm text-green-400 truncate max-w-full px-2">
                           <span className="font-semibold">{fileState.file.name}</span>
                         </p>
                    ) : (
                        <p className="text-sm text-slate-400">
                           <span className="font-semibold">Click to upload</span> or drag and drop
                        </p>
                    )}
                </div>
                <input id={id} type="file" className="hidden" accept=".xlsx, .xls" onChange={handleFileChange} />
            </label>
        </div>
    );
};
