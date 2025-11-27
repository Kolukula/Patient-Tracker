// src/components/PatientSearchBar.jsx
import React, { useState } from 'react';

export default function PatientSearchBar({ q, setQ, onSearch, onReset, loading = false }) {
  const [isFocused, setIsFocused] = useState(false);

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      onSearch();
    }
  };

  const handleClear = () => {
    setQ('');
    if (onReset) {
      onReset();
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        {/* Search Input */}
        <div className="flex-1 w-full">
          <label htmlFor="patient-search" className="block text-sm font-medium text-gray-700 mb-2">
            Search Patients
          </label>
          <div className={`relative transition-all duration-200 ${isFocused ? 'transform scale-[1.02]' : ''}`}>
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-gray-400">🔍</span>
            </div>
            <input
              id="patient-search"
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyPress={handleKeyPress}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder="Search by phone number, first name, or last name..."
              className="block w-full pl-10 pr-12 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900 placeholder-gray-500"
              disabled={loading}
            />
            {q && (
              <button
                onClick={handleClear}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors duration-200"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
          <p className="mt-2 text-sm text-gray-500">
            Enter phone number, first name, or last name to search through patient records
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 w-full sm:w-auto pt-2 sm:pt-6">
          <button
            onClick={onSearch}
            disabled={loading}
            className="flex-1 sm:flex-none px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors duration-200 font-medium shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Searching...</span>
              </>
            ) : (
              <>
                <span>🔍</span>
                <span>Search</span>
              </>
            )}
          </button>
          
          <button
            onClick={onReset}
            className="flex-1 sm:flex-none px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors duration-200 font-medium flex items-center justify-center space-x-2"
          >
            <span>🔄</span>
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Quick Search Tips */}
      <div className="mt-4 pt-4 border-t border-gray-100">
        <div className="flex flex-wrap gap-2">
          <span className="text-xs font-medium text-gray-500">Quick tips:</span>
          <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full">Use phone: 555-0123</span>
          <span className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded-full">Search by name: John</span>
          <span className="text-xs bg-purple-50 text-purple-700 px-2 py-1 rounded-full">Partial matches work</span>
        </div>
      </div>
    </div>
  );
}