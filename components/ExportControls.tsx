import React from 'react';
import { AmiriRegular } from '../lib/AmiriFont';

// --- Type Imports (assuming they are in ../types) ---
interface MergedRow { id: string; row1: any; row2: any; }
interface ComparisonResultConfig { file1: { name?: string }; file2: { name?: string }; }

// --- Global Library Declarations ---
declare const XLSX: any;
declare const html2canvas: any;
// @ts-ignore (jspdf is loaded from CDN)
const { jsPDF } = window.jspdf;


interface ExportControlsProps {
    tableId: string;
    fileName: string;
    disabled: boolean;
}

export const ExportControls: React.FC<ExportControlsProps> = ({ tableId, fileName, disabled }) => {

    const getFileNameWithFormat = (format: string) => `${fileName.replace(/ /g, '_')}_${new Date().toISOString().split('T')[0]}.${format}`;

    const handleExportXLSX = () => {
        const tableElement = document.getElementById(tableId);
        if (!tableElement) return;
        const wb = XLSX.utils.table_to_book(tableElement);
        XLSX.writeFile(wb, getFileNameWithFormat('xlsx'));
    };
    
    const handleExportPDF = () => {
        const tableElement = document.getElementById(tableId);
        if (!tableElement) return;
        
        const doc = new jsPDF({ orientation: 'landscape' });

        // Add Amiri font for Kurdish/Arabic script support
        doc.addFileToVFS('Amiri-Regular.ttf', AmiriRegular);
        doc.addFont('Amiri-Regular.ttf', 'Amiri', 'normal');
        doc.setFont('Amiri');

        doc.text(fileName, 14, 15);
        doc.autoTable({ 
            html: `#${tableId}`, 
            startY: 20,
            styles: { font: 'Amiri', fontStyle: 'normal' },
            headStyles: { font: 'Amiri', fontStyle: 'normal', fillColor: [41, 51, 65] }, // slate-700
            bodyStyles: { font: 'Amiri', fontStyle: 'normal' },
        });
        doc.save(getFileNameWithFormat('pdf'));
    };

    const handleExportPNG = async () => {
        const originalTable = document.getElementById(tableId);
        if (!originalTable) return;

        // 1. Clone the table to apply print-friendly styles without affecting the UI
        const clone = originalTable.cloneNode(true) as HTMLElement;
        const style = document.createElement('style');
        style.innerHTML = `
            .export-light-theme { background-color: white !important; color: black !important; font-family: Arial, sans-serif; padding: 10px; border-collapse: collapse; }
            .export-light-theme th, .export-light-theme td { border: 1px solid #ccc !important; color: black !important; padding: 8px; }
            .export-light-theme thead { background-color: #f2f2f2 !important; }
            .export-light-theme .text-red-400 { color: #dc2626 !important; font-weight: bold !important; }
            .export-light-theme .text-slate-300, .export-light-theme .text-slate-400 { color: #333 !important; }
        `;
        document.head.appendChild(style);
        clone.classList.add('export-light-theme');
        clone.style.position = 'absolute';
        clone.style.left = '-9999px';
        clone.style.width = `${originalTable.offsetWidth}px`;
        document.body.appendChild(clone);

        // 2. Render the styled clone to a high-resolution canvas
        const canvas = await html2canvas(clone, { scale: 2, backgroundColor: '#ffffff' });
        
        // 3. Paginate the canvas if it's too tall for a single A4 page
        const A4_ASPECT_RATIO = 1.414; // landscape
        const A4_WIDTH_PX = canvas.width;
        const A4_PAGE_HEIGHT_PX = A4_WIDTH_PX / A4_ASPECT_RATIO;
        const canvasHeight = canvas.height;
        let yOffset = 0;
        let pageCount = 1;

        while (yOffset < canvasHeight) {
            const pageCanvas = document.createElement('canvas');
            const pageHeight = Math.min(A4_PAGE_HEIGHT_PX, canvasHeight - yOffset);
            pageCanvas.width = A4_WIDTH_PX;
            pageCanvas.height = pageHeight;
            const pageCtx = pageCanvas.getContext('2d');
            
            if (pageCtx) {
                // Draw the slice of the main canvas onto the page canvas
                pageCtx.drawImage(canvas, 0, yOffset, A4_WIDTH_PX, pageHeight, 0, 0, A4_WIDTH_PX, pageHeight);

                // Trigger download for the current page
                const link = document.createElement('a');
                link.download = `${getFileNameWithFormat('png').replace('.png', '')}_page_${pageCount}.png`;
                link.href = pageCanvas.toDataURL('image/png');
                link.click();
            }

            yOffset += A4_PAGE_HEIGHT_PX;
            pageCount++;
        }

        // 4. Cleanup the cloned elements
        document.body.removeChild(clone);
        document.head.removeChild(style);
    };


    const Button: React.FC<{onClick: () => void, children: React.ReactNode}> = ({ onClick, children }) => (
        <button
            onClick={onClick}
            disabled={disabled}
            className="flex-1 bg-slate-600 text-slate-200 text-sm font-semibold py-2 px-3 rounded-md hover:bg-slate-500 disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors"
        >
            {children}
        </button>
    );

    return (
        <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-slate-300">Export Report As:</p>
            <Button onClick={handleExportXLSX}>Excel</Button>
            <Button onClick={handleExportPDF}>PDF</Button>
            <Button onClick={handleExportPNG}>Image</Button>
        </div>
    );
};