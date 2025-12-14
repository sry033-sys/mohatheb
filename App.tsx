import React, { useState } from 'react';
import Header from './components/Header';
import InputArea from './components/InputArea';
import OutputArea from './components/OutputArea';
import { cleanHadithText } from './services/geminiService';

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<string[] | null>(null);

  const processText = async (inputText: string) => {
    setIsLoading(true);
    setError(null);
    setResults(null);

    try {
      const cleaned = await cleanHadithText(inputText);
      setResults(cleaned);
    } catch (err: any) {
      setError(err.message || 'حدث خطأ غير متوقع');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Header />
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[calc(100vh-300px)] min-h-[600px]">
          <div className="h-full">
            <InputArea onProcess={processText} isLoading={isLoading} />
          </div>
          <div className="h-full">
            <OutputArea results={results} isLoading={isLoading} error={error} />
          </div>
        </div>
        
        <footer className="text-center mt-12 text-slate-400 text-sm">
           مدعوم بواسطة Google Gemini AI • للتأكد من صحة النتائج يرجى مراجعة المصادر الأصلية
        </footer>
      </div>
    </div>
  );
};

export default App;