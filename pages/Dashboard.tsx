import React, { useState } from 'react';
import PageHeader from '../components/PageHeader';
import { TabItem } from '../types';

const Dashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');

  const tabs: TabItem[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'recent', label: 'Recent Activity' },
    { id: 'notifications', label: 'Notifications', count: 3 },
  ];

  return (
    <div>
      <PageHeader 
        title="Dashboard" 
        description="Welcome back, Professor. Here is the summary of the ongoing project evaluations."
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        actions={
            <button className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
                Create New Rubric
            </button>
        }
      />

      <div className="mt-6">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Stat Card 1 */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">Total Projects</p>
                  <p className="text-2xl font-bold text-slate-900">42</p>
                </div>
              </div>
            </div>

            {/* Stat Card 2 */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">Pending Review</p>
                  <p className="text-2xl font-bold text-slate-900">15</p>
                </div>
              </div>
            </div>

            {/* Stat Card 3 */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">Completed</p>
                  <p className="text-2xl font-bold text-slate-900">27</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'recent' && (
             <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 text-center text-slate-500">
                <p>Recent activity feed would go here.</p>
             </div>
        )}
        
        {activeTab === 'notifications' && (
             <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 text-center text-slate-500">
                <p>You have 3 unread notifications.</p>
             </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;