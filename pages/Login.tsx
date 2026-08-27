import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Login: React.FC = () => {
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (login(passcode.trim())) {
      navigate('/projects', { replace: true });
    } else {
      setError('Incorrect passcode');
      setPasscode('');
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 font-sans items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-8 border border-slate-100">
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center justify-center gap-4 mb-6 w-full">
            <img 
               src="https://www.pvu.edu.vn/images/headers/PVU_9.2022.png" 
               alt="PVU Logo" 
               className="h-16 w-auto object-contain"
             />
             <div className="flex flex-col text-center justify-center">
                <span className="text-xs text-slate-700 uppercase">VIETNAM NATIONAL INDUSTRY - ENERGY GROUP</span>
                <span className="text-sm font-black text-slate-900 uppercase mt-0.5">PETROVIETNAM UNIVERSITY</span>
             </div>
          </div>
          <div className="w-full h-px bg-slate-200 mb-4"></div>
          <h1 className="text-xl font-bold text-blue-900 uppercase tracking-wide text-center">UniEval Pro</h1>
          <p className="text-slate-500 text-sm mt-1">Project Evaluation System</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="passcode" className="block text-sm font-medium text-slate-700 mb-2">
              Enter Access Passcode
            </label>
            <input
              id="passcode"
              type="password"
              value={passcode}
              onChange={(e) => {
                setPasscode(e.target.value);
                setError('');
              }}
              className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-center text-lg tracking-[0.25em]"
              placeholder="••••"
              autoFocus
            />
            {error && (
              <p className="text-red-500 text-sm mt-2 text-center">{error}</p>
            )}
          </div>
          
          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
          >
            Access System
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
