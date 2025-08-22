import React, { useState, useRef } from 'react';
import { QuizConfig, Difficulty } from '../types';
import { SparklesIcon, UploadIcon } from './icons';
import * as pdfjsLib from 'pdfjs-dist';

// Set the worker source for pdf.js. This is crucial for it to work with esm.sh
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://esm.sh/pdfjs-dist@4.5.136/build/pdf.worker.mjs';


interface QuizConfiguratorProps {
  onGenerate: (config: QuizConfig) => void;
  isLoading: boolean;
}

const QuizConfigurator: React.FC<QuizConfiguratorProps> = ({ onGenerate, isLoading }) => {
  const [sourceText, setSourceText] = useState('');
  const [numMCQs, setNumMCQs] = useState(5);
  const [numTrueFalse, setNumTrueFalse] = useState(5);
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [fileName, setFileName] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate({ sourceText, numMCQs, numTrueFalse, difficulty });
  };
  
  const difficulties: Difficulty[] = ['Beginner', 'Easy', 'Medium', 'Hard', 'Expert'];

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setIsParsing(true);
    setSourceText(''); // Clear previous text while parsing

    try {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
        const numPages = pdf.numPages;
        let fullText = '';

        for (let i = 1; i <= numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            // The item in textContent.items is TextItem, which has a 'str' property.
            // A simple join is effective for extracting readable text.
            const pageText = textContent.items.map(item => 'str' in item ? item.str : '').join(' ');
            fullText += pageText + '\n\n';
        }
        setSourceText(fullText.trim());
    } catch (error) {
        console.error("Failed to parse PDF:", error);
        setFileName('Failed to read PDF. Please try another file.');
    } finally {
        setIsParsing(false);
        // Reset file input to allow uploading the same file again
        if(e.target) e.target.value = '';
    }
};

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-lg font-medium text-cyan-300 mb-2">
          Source Content
        </label>

        <div className="flex flex-col sm:flex-row items-center gap-4 p-4 bg-slate-700/50 border border-slate-600 rounded-lg">
            <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isParsing}
                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-slate-600 hover:bg-slate-500 disabled:bg-slate-700 disabled:cursor-wait text-white font-bold py-2 px-4 rounded-lg transition-colors duration-200"
            >
                <UploadIcon />
                Upload PDF
            </button>
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="application/pdf"
                className="hidden"
            />
            {fileName && (
                <span className="text-sm text-slate-400 text-center sm:text-left truncate">
                    {isParsing ? `Parsing: ${fileName}...` : fileName}
                </span>
            )}
        </div>
        
        <div className="flex items-center my-4">
            <div className="flex-grow border-t border-slate-600"></div>
            <span className="flex-shrink mx-4 text-slate-500">OR</span>
            <div className="flex-grow border-t border-slate-600"></div>
        </div>

        <textarea
          id="source-text"
          value={sourceText}
          onChange={(e) => setSourceText(e.target.value)}
          placeholder="Paste your article, notes, or any text here..."
          className="w-full h-48 p-3 bg-slate-700 border border-slate-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors duration-200 text-slate-200 placeholder-slate-500"
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="num-mcqs" className="block text-base font-medium text-slate-300 mb-2">
            Number of MCQs
          </label>
          <input
            type="number"
            id="num-mcqs"
            value={numMCQs}
            onChange={(e) => setNumMCQs(Math.max(0, parseInt(e.target.value, 10)))}
            className="w-full p-2 bg-slate-700 border border-slate-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
            min="0"
            max="20"
          />
        </div>
        <div>
          <label htmlFor="num-true-false" className="block text-base font-medium text-slate-300 mb-2">
            Number of True/False
          </label>
          <input
            type="number"
            id="num-true-false"
            value={numTrueFalse}
            onChange={(e) => setNumTrueFalse(Math.max(0, parseInt(e.target.value, 10)))}
            className="w-full p-2 bg-slate-700 border border-slate-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
            min="0"
            max="20"
          />
        </div>
      </div>
      
      <div>
        <label htmlFor="difficulty" className="block text-base font-medium text-slate-300 mb-2">
          Difficulty Level
        </label>
        <select
          id="difficulty"
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value as Difficulty)}
          className="w-full p-2 bg-slate-700 border border-slate-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
        >
          {difficulties.map(level => <option key={level} value={level}>{level}</option>)}
        </select>
      </div>

      <button
        type="submit"
        disabled={isLoading || isParsing}
        className="w-full flex items-center justify-center gap-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-cyan-500"
      >
        {isLoading ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Generating...
          </>
        ) : (
          <>
            <SparklesIcon />
            Generate Quiz
          </>
        )}
      </button>
    </form>
  );
};

export default QuizConfigurator;