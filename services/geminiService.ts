import { GoogleGenAI } from "@google/genai";
import type { ComparisonResult } from "../types";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    console.warn("Gemini API key not found. AI features will be disabled.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const explainDiscrepancy = async (result: ComparisonResult): Promise<string> => {
    if (!API_KEY) {
        throw new Error("API key is not configured.");
    }
    if (result.status === 'match') {
        return "The totals match perfectly, and there are no discrepancies in the individual transactions for the selected date range. Everything is balanced.";
    }

    const { total1, total2, mergedData, startDate, endDate, config } = result;

    const mismatches1 = mergedData.filter(r => r.status === 'mismatch' && r.row1).map(r => r.row1!._value);
    const mismatches2 = mergedData.filter(r => r.status === 'mismatch' && r.row2).map(r => r.row2!._value);

    const file1OnlyStr = mismatches1.length > 0 ? mismatches1.join(', ') : 'None';
    const file2OnlyStr = mismatches2.length > 0 ? mismatches2.join(', ') : 'None';
    const dateRangeStr = startDate === endDate ? startDate : `${startDate} to ${endDate}`;

    const prompt = `
        You are an expert accounting assistant. Analyze the following financial data comparison and provide a clear, concise explanation for an accountant. The comparison was made between two columns selected by the user.

        **Comparison Summary:**
        - Comparison Date Range: ${dateRangeStr}
        - Total from File 1 (Column: ${config.file1.valueCol}): ${total1}
        - Total from File 2 (Column: ${config.file2.valueCol}): ${total2}
        - Difference in Totals: ${Number((total1 - total2).toFixed(2))}

        **Discrepancies Found (Unmatched Individual Values):**
        - Unmatched Values in File 1: ${file1OnlyStr}
        - Unmatched Values in File 2: ${file2OnlyStr}

        **Your Task:**
        1.  Start with a clear, one-sentence summary of the main issue (e.g., "The totals do not match due to several transactions present in one file but not the other.").
        2.  Explain what the discrepancies mean in practical accounting terms.
        3.  Suggest 2-3 likely causes for these differences (e.g., data entry errors, transactions not yet recorded in one system, timing differences between reports, or incorrect data filters applied before exporting).
        4.  Recommend a clear next step for the accountant to resolve the issue (e.g., "Verify the unmatched transactions in File 1 against bank statements...").
        5.  Keep the tone professional and helpful. Format your response using markdown for readability.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text;
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to get explanation from AI. The API call failed.");
    }
};