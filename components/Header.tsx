import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="text-center py-10 px-4 mb-8">
      <div className="inline-block p-3 rounded-full bg-emerald-100 mb-4">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 text-emerald-700">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
        </svg>
      </div>
      <h1 className="text-4xl font-bold text-emerald-950 mb-3 tracking-tight">مهذب الأسانيد</h1>
      <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
        أداة ذكية لحذف سلاسل الرواة الطويلة والإبقاء على المصدر والراوي الأعلى ومتن الحديث، لسهولة القراءة والاستشهاد.
      </p>
    </header>
  );
};

export default Header;