import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="flex flex-col h-screen bg-slate-50 text-slate-900 font-sans overflow-hidden">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 flex items-center px-6 py-3 shadow-sm relative z-10 h-24 shrink-0">
        {/* Logo Left */}
        <div className="shrink-0 absolute left-6">
           <img 
             src="https://www.pvu.edu.vn/images/headers/PVU_9.2022.png" 
             alt="PVU Logo" 
             className="h-16 w-auto object-contain"
           />
        </div>
        
        {/* Centered Text */}
        <div className="flex-1 flex flex-col text-center justify-center">
            <span className="text-sm sm:text-base text-slate-700 uppercase">VIETNAM NATIONAL INDUSTRY - ENERGY GROUP</span>
            <span className="text-xl sm:text-2xl font-black text-slate-900 uppercase mt-0.5">PETROVIETNAM UNIVERSITY</span>
        </div>
      </header>

      {/* Main Content Scrollable Area */}
      <main className="flex-1 overflow-auto bg-slate-50">
        <div className="max-w-7xl mx-auto p-6 lg:p-8">
           {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;