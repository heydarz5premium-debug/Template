import React from 'react';

interface ComingSoonPageProps {
  title: string;
  description?: string;
}

const ComingSoonPage: React.FC<ComingSoonPageProps> = ({
  title,
  description = 'این بخش در فاز بعدی توسعه ساخته خواهد شد',
}) => {
  return (
    <div className="flex items-center justify-center min-h-[60vh] px-4">
      <div className="text-center max-w-md">
        <div className="w-24 h-24 bg-gradient-to-br from-amber-100 to-orange-100 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
          <i className="fas fa-tools text-amber-500 text-4xl"></i>
        </div>

        <h2 className="text-2xl font-bold text-slate-800 mb-2">{title}</h2>

        <p className="text-slate-500 mb-6 leading-relaxed">{description}</p>

        <div className="inline-flex items-center gap-2 bg-amber-50 text-amber-700 px-4 py-2 rounded-xl border border-amber-200">
          <i className="fas fa-clock text-sm"></i>
          <span className="text-sm font-medium">در حال توسعه</span>
        </div>

        <div className="mt-8 grid grid-cols-3 gap-3 max-w-xs mx-auto">
          <div className="w-2 h-2 bg-emerald-400 rounded-full mx-auto animate-pulse"></div>
          <div className="w-2 h-2 bg-amber-400 rounded-full mx-auto animate-pulse" style={{ animationDelay: '0.2s' }}></div>
          <div className="w-2 h-2 bg-emerald-400 rounded-full mx-auto animate-pulse" style={{ animationDelay: '0.4s' }}></div>
        </div>
      </div>
    </div>
  );
};

export default ComingSoonPage;