
import React, { useState } from 'react';
import { Quiz, MCQ, TrueFalseQuestion } from '../types';
import { ChevronDownIcon, CheckCircleIcon, XCircleIcon } from './icons';

interface QuizDisplayProps {
  quiz: Quiz;
}

const MCQItem: React.FC<{ mcq: MCQ; index: number }> = ({ mcq, index }) => {
    const [showAnswer, setShowAnswer] = useState(false);

    return (
        <div className="bg-slate-700/50 p-4 rounded-lg mb-4">
            <p className="font-semibold text-slate-200">
                {index + 1}. {mcq.question}
            </p>
            <div className="mt-3 space-y-2">
                {mcq.options.map((option, i) => (
                    <div key={i} className="flex items-center">
                        <span className={`block w-full p-2 rounded-md text-sm transition-colors ${showAnswer && option === mcq.answer ? 'bg-green-500/20 text-green-300' : 'bg-slate-600 text-slate-300'}`}>
                            {String.fromCharCode(65 + i)}. {option}
                        </span>
                    </div>
                ))}
            </div>
            <div className="mt-3">
                <button 
                    onClick={() => setShowAnswer(!showAnswer)}
                    className="flex items-center gap-1 text-sm text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                    {showAnswer ? 'Hide' : 'Show'} Answer
                    <ChevronDownIcon className={`w-4 h-4 transition-transform ${showAnswer ? 'rotate-180' : ''}`} />
                </button>
                {showAnswer && (
                    <p className="mt-2 text-sm bg-green-900/50 p-2 rounded-md text-green-300">
                        Correct Answer: {mcq.answer}
                    </p>
                )}
            </div>
        </div>
    );
};

const TrueFalseItem: React.FC<{ tf: TrueFalseQuestion; index: number }> = ({ tf, index }) => {
    return (
        <div className="bg-slate-700/50 p-4 rounded-lg mb-4 flex justify-between items-center">
            <p className="font-semibold text-slate-200 flex-1">
                {index + 1}. {tf.question}
            </p>
            <div className="ml-4">
                {tf.answer ? (
                    <span className="flex items-center gap-2 text-green-400 bg-green-500/10 px-3 py-1 rounded-full text-sm font-medium">
                        <CheckCircleIcon /> True
                    </span>
                ) : (
                    <span className="flex items-center gap-2 text-red-400 bg-red-500/10 px-3 py-1 rounded-full text-sm font-medium">
                        <XCircleIcon /> False
                    </span>
                )}
            </div>
        </div>
    );
}

const QuizDisplay: React.FC<QuizDisplayProps> = ({ quiz }) => {
  return (
    <div className="h-full overflow-y-auto pr-2 custom-scrollbar">
      {quiz.mcqs.length > 0 && (
        <div className="mb-8">
          <h3 className="text-xl font-bold mb-4 text-slate-100 border-b-2 border-cyan-500 pb-2">Multiple Choice Questions</h3>
          {quiz.mcqs.map((mcq, index) => (
            <MCQItem key={index} mcq={mcq} index={index} />
          ))}
        </div>
      )}
      {quiz.trueFalse.length > 0 && (
        <div>
          <h3 className="text-xl font-bold mb-4 text-slate-100 border-b-2 border-cyan-500 pb-2">True/False Questions</h3>
          {quiz.trueFalse.map((tf, index) => (
            <TrueFalseItem key={index} tf={tf} index={index} />
          ))}
        </div>
      )}
    </div>
  );
};

export default QuizDisplay;
