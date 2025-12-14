import React, { useState, useRef } from 'react';
import * as mammoth from 'mammoth';

interface InputAreaProps {
  onProcess: (text: string) => void;
  isLoading: boolean;
}

const InputArea: React.FC<InputAreaProps> = ({ onProcess, isLoading }) => {
  const [text, setText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      onProcess(text);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const arrayBuffer = await file.arrayBuffer();
      // Using mammoth to extract raw text
      const result = await mammoth.extractRawText({ arrayBuffer });
      setText(result.value); // The raw text
      
      // Clear input so same file can be selected again if needed
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error("Error reading file:", error);
      alert("حدث خطأ أثناء قراءة الملف. تأكد من أن الملف بصيغة docx.");
    }
  };

  const exampleText = `الترمذي [402] حدثنا أحمد بن منيع حدثنا يزيد بن هارون عن أبي مالك الأشجعي قال: قلت لأبي يا أبة قد صليت خلف رسول الله صلى الله عليه وسلم وأبي بكر وعمر وعثمان وعلي بن أبي طالب هنا بالكوفة نحوا من خمسين سنة أكانوا يقنتون؟ قال أي بني محدث. قال أبو عيسى هذا حديث حسن صحيح. اهـ تقدم.
عبد الرزاق [4949] عن الثوري عن أبي إسحاق عن علقمة بن قيس أن ابن مسعود كان لا يقنت في صلاة الفجر.
ابن أبي شيبة [7039] حدثنا وكيع قال ثنا مسعر عن عثمان الثقفي عن عرفجة أن ابن مسعود كان لا يقنت في الفجر.
الطبري [2711] حدثنا أبو كريب قال ثنا أبو معاوية عن مسعر عن عثمان بن المغيرة عن عرفجة السلمي.
رواه البيهقي [3243] من طريق علي بن الجعد أخبرنا شريك عن عثمان بن أبي زرعة عن عرفجة قال صليت مع ابن مسعود رضي الله عنه صلاة الفجر فلم يقنت وصليت مع علي فقنت. اهـ صحيح.
ابن أبي شيبة [7041] عن إبراهيم قال كان عبد الله لا يقنت في صلاة الصبح.
الطبري [2712] عن إبراهيم قال: كان ابن مسعود لا يقنت في صلاة الفجر.
الطبري [2713] عن إبراهيم أن عمر وابن مسعود كانا لا يقنتان في الفجر.
الطبراني [9431] عن إبراهيم قال: لم يكن عبد الله بن مسعود يقنت في صلاة الغداة. اهـ مرسل صحيح.`;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 h-full flex flex-col">
      <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">1</span>
          النص الأصلي
        </h2>
        <div className="flex gap-2">
            <button 
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-sm flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded transition-colors"
            >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                </svg>
                رفع ملف Word
            </button>
            <input 
                type="file" 
                accept=".docx" 
                ref={fileInputRef} 
                className="hidden" 
                onChange={handleFileUpload}
            />
            <button 
                type="button"
                onClick={() => setText(exampleText)}
                className="text-sm text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 px-2 py-1.5 rounded transition-colors"
            >
                تعبئة مثال
            </button>
        </div>
      </div>
      
      <form onSubmit={handleSubmit} className="flex-1 flex flex-col">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="ضع الأحاديث هنا أو قم برفع ملف Word..."
          className="flex-1 w-full p-4 rounded-xl bg-slate-50 border-slate-200 border focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 focus:outline-none transition-all resize-none font-serif text-lg leading-loose min-h-[300px]"
          dir="rtl"
        />
        
        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={isLoading || !text.trim()}
            className={`
              px-8 py-3 rounded-xl font-bold text-white shadow-lg transition-all transform active:scale-95 flex items-center gap-2
              ${isLoading || !text.trim() 
                ? 'bg-slate-400 cursor-not-allowed shadow-none' 
                : 'bg-emerald-600 hover:bg-emerald-700 hover:shadow-emerald-200 shadow-emerald-100'}
            `}
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -mr-1 ml-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                جاري المعالجة...
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
                </svg>
                تهذيب ودمج
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default InputArea;