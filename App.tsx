
import React, { useState, useCallback } from 'react';
import { Quiz, QuizConfig } from './types';
import { generateQuiz } from './services/geminiService';
import QuizConfigurator from './components/QuizConfigurator';
import QuizDisplay from './components/QuizDisplay';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorMessage from './components/ErrorMessage';
import { LogoIcon } from './components/icons';

const App: React.FC = () => {
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateQuiz = useCallback(async (config: QuizConfig) => {
    setIsLoading(true);
    setError(null);
    setQuiz(null);

    if (!config.sourceText.trim() || (config.numMCQs === 0 && config.numTrueFalse === 0)) {
        setError("Please provide source text and specify at least one question to generate.");
        setIsLoading(false);
        return;
    }
    
    if (config.numMCQs + config.numTrueFalse > 20) {
        setError("Please generate a maximum of 20 questions at a time.");
        setIsLoading(false);
        return;
    }

    try {
      const generatedQuiz = await generateQuiz(config);
      setQuiz(generatedQuiz);
    } catch (err) {
      console.error(err);
      setError('Failed to generate quiz. The content may have been blocked or an API error occurred. Please check the console and try again with different text.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans">
      <div className="container mx-auto p-4 md:p-8">
        <header className="text-center mb-8 md:mb-12">
          <div className="flex items-center justify-center gap-4 mb-4">
            <LogoIcon />
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-sky-400 to-cyan-300 text-transparent bg-clip-text">
              QuizCrafter AI
            </h1>
          </div>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Instantly generate engaging quizzes from any text. Just paste your content, choose your settings, and let AI do the rest.
          </p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-700">
            <QuizConfigurator onGenerate={handleGenerateQuiz} isLoading={isLoading} />
          </div>
          <div className="bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-700 h-full min-h-[500px] flex flex-col">
            <h2 className="text-2xl font-bold mb-4 text-cyan-300">Generated Quiz</h2>
            <div className="flex-grow relative">
              {isLoading && <LoadingSpinner />}
              {error && <ErrorMessage message={error} />}
              {!isLoading && !error && !quiz && (
                <div className="flex items-center justify-center h-full text-slate-500">
                  <p>Your generated quiz will appear here.</p>
                </div>
              )}
              {quiz && <QuizDisplay quiz={quiz} />}
            </div>
          </div>
        </main>

        <footer className="text-center mt-12 text-slate-500">
            <p>Powered by Google Gemini. Built with React & Tailwind CSS.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
