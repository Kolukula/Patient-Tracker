// src/pages/InboundPage.jsx
import React, { useEffect, useState } from 'react';
import { getTodaysInbound, updateInboundStatus } from '../api';
import CheckInForm from '../components/CheckInForm';
import InboundList from '../components/InboundList';

export default function InboundPage() {
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = async (showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    try {
      const res = await getTodaysInbound({ q });
      setRows(res.results || []);
    } catch (err) {
      console.error(err);
      alert('Failed to load inbound list');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatusUpdate = async (id, status, version) => {
    try {
      await updateInboundStatus(id, { status, version });
      load(true);
    } catch (err) {
      console.error(err);
      alert('Status update failed. Possibly version mismatch.');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Today's Inbound Visits</h1>
          <p className="text-gray-600 mt-2">
            Manage patient check-ins and visit status for {new Date().toLocaleDateString()}
          </p>
        </div>
        <button
          onClick={() => load(true)}
          disabled={refreshing}
          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors duration-200 font-medium disabled:opacity-50 flex items-center space-x-2"
        >
          {refreshing ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-700"></div>
          ) : (
            <span>↻</span>
          )}
          <span>Refresh</span>
        </button>
      </div>

      {/* CHECK-IN FORM */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <CheckInForm onCheckedIn={load} />
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex gap-3 items-center">
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-gray-400">🔍</span>
            </div>
            <input
              placeholder="Search by patient name, phone, provider or reason..."
              className="pl-10 w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyPress={handleKeyPress}
            />
          </div>
          <button
            onClick={() => load()}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors duration-200 font-medium shadow-sm hover:shadow-md flex items-center space-x-2"
          >
            <span>Search</span>
          </button>
          {q && (
            <button
              onClick={() => {
                setQ('');
                load();
              }}
              className="px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors duration-200 font-medium"
            >
              Clear
            </button>
          )}
        </div>
        
        {/* Quick Stats */}
        <div className="grid grid-cols-4 gap-4 mt-4 pt-4 border-t border-gray-100">
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{rows.length}</div>
            <div className="text-sm text-blue-600">Total</div>
          </div>
          <div className="text-center p-3 bg-yellow-50 rounded-lg">
            <div className="text-2xl font-bold text-yellow-600">
              {rows.filter(r => r.status === 'checked_in').length}
            </div>
            <div className="text-sm text-yellow-600">Checked In</div>
          </div>
          <div className="text-center p-3 bg-orange-50 rounded-lg">
            <div className="text-2xl font-bold text-orange-600">
              {rows.filter(r => r.status === 'with_provider').length}
            </div>
            <div className="text-sm text-orange-600">With Provider</div>
          </div>
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">
              {rows.filter(r => r.status === 'completed').length}
            </div>
            <div className="text-sm text-green-600">Completed</div>
          </div>
        </div>
      </div>

      {/* RESULT LIST */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">
            Inbound Visits ({rows.length})
          </h2>
        </div>
        
        <div className="p-6">
          {loading && !refreshing ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <InboundList rows={rows} onStatus={handleStatusUpdate} />
          )}
        </div>
      </div>
    </div>
  );
}