// src/pages/Patient.jsx
import React, { useEffect, useState } from 'react';
import { useLocation, useParams, Link } from 'react-router-dom';
import CheckInForm from '../components/CheckInForm';
import { getTodaysInbound } from '../api';

export default function Patient() {
  const { id } = useParams();
  const location = useLocation();
  const statePatient = location.state?.patient || null;

  const [patient, setPatient] = useState(statePatient);
  const [loading, setLoading] = useState(false);
  const [recentInbound, setRecentInbound] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    async function loadPatient() {
      if (patient) return;
      setLoading(true);
      try {
        const res = await fetch(`/api/patients/${id}`);
        if (!res.ok) {
          console.warn('GET /api/patients/:id returned', res.status);
          setPatient(null);
          return;
        }
        const data = await res.json();
        setPatient(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadPatient();
  }, [id, patient]);

  useEffect(() => {
    async function loadInbound() {
      try {
        const r = await getTodaysInbound({ q: id });
        setRecentInbound(r.results || []);
      } catch (err) {
        console.error(err);
      }
    }
    loadInbound();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link 
            to="/patients" 
            className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium mb-2"
          >
            <span>←</span>
            <span>Back to Patients</span>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Patient Details</h1>
        </div>
        
        {patient && (
          <div className="text-sm text-gray-500 bg-gray-100 px-3 py-2 rounded-lg">
            Patient ID: {patient.id}
          </div>
        )}
      </div>

      {!patient ? (
        <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-6">
          <div className="flex items-start space-x-3">
            <div className="text-2xl">⚠️</div>
            <div>
              <div className="font-semibold text-yellow-800 text-lg">Patient Details Unavailable</div>
              <div className="text-yellow-700 mt-2">
                The backend endpoint <code className="bg-yellow-100 px-1 rounded">GET /api/patients/{id}</code> is not implemented.
              </div>
              <ul className="list-disc ml-5 mt-2 text-yellow-700 space-y-1">
                <li>Implement the server-side route to enable patient detail viewing</li>
                <li>Navigate from the Patients list to pass patient data directly</li>
              </ul>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Patient Profile Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-2xl">
                  {patient.first_name?.[0]}{patient.last_name?.[0]}
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {patient.first_name} {patient.last_name}
                  </h2>
                  <div className="flex items-center space-x-4 mt-2 text-gray-600">
                    {patient.phones && (
                      <span className="flex items-center space-x-2">
                        <span>📞</span>
                        <span>{patient.phones}</span>
                      </span>
                    )}
                    {patient.email && (
                      <span className="flex items-center space-x-2">
                        <span>📧</span>
                        <span>{patient.email}</span>
                      </span>
                    )}
                    {patient.dob && (
                      <span className="flex items-center space-x-2">
                        <span>🎂</span>
                        <span>{new Date(patient.dob).toLocaleDateString()}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-100">
              <nav className="flex space-x-8 px-6">
                {['overview', 'checkin', 'history'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                      activeTab === tab
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {tab === 'overview' && 'Overview'}
                    {tab === 'checkin' && 'Quick Check-in'}
                    {tab === 'history' && 'Visit History'}
                  </button>
                ))}
              </nav>
            </div>

            {/* Tab Content */}
            <div className="p-6">
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Visits</h3>
                    {patient.last_visits && patient.last_visits.length > 0 ? (
                      <div className="space-y-3">
                        {patient.last_visits.map((visit) => (
                          <div key={visit.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                            <div>
                              <div className="font-medium text-gray-900 capitalize">
                                {visit.visit_type.replace('_', ' ')}
                              </div>
                              <div className="text-sm text-gray-500 mt-1">
                                {new Date(visit.checked_in_at).toLocaleString()}
                              </div>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              visit.status === 'completed' 
                                ? 'bg-green-100 text-green-800'
                                : visit.status === 'with_provider'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {visit.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <div className="text-4xl mb-2">📊</div>
                        No recent visits found
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'checkin' && (
                <div>
                  <CheckInForm onCheckedIn={() => {
                    alert('Patient checked in successfully!');
                    window.location.reload();
                  }} />
                </div>
              )}

              {activeTab === 'history' && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Today's Inbound Visits</h3>
                  {recentInbound.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <div className="text-4xl mb-2">📋</div>
                      No inbound visits for today
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {recentInbound.map((visit) => (
                        <div key={visit.id} className="p-4 border border-gray-200 rounded-xl hover:shadow-md transition-shadow duration-200">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="font-medium text-gray-900 capitalize">
                                {visit.visit_type.replace('_', ' ')}
                              </div>
                              <div className="text-sm text-gray-500 mt-1">
                                Checked in: {new Date(visit.checked_in_at).toLocaleTimeString()}
                              </div>
                            </div>
                            <div className="flex items-center space-x-4">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                visit.status === 'completed' 
                                  ? 'bg-green-100 text-green-800'
                                  : visit.status === 'with_provider'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-yellow-100 text-yellow-800'
                              }`}>
                                {visit.status}
                              </span>
                              {visit.provider && (
                                <span className="text-sm text-gray-600">
                                  Provider: {visit.provider}
                                </span>
                              )}
                            </div>
                          </div>
                          {visit.reason_for_visit && (
                            <div className="mt-3 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                              {visit.reason_for_visit}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}