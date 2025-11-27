// src/components/CheckInForm.jsx
import React, { useState } from 'react';
import { searchPatients, createPatient, createInbound } from '../api';

export default function CheckInForm({ onCheckedIn }) {
  const [patientId, setPatientId] = useState('');
  const [phoneOrName, setPhoneOrName] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [activeTab, setActiveTab] = useState('existing'); // 'existing' or 'new'

  const [creating, setCreating] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phones, setPhones] = useState('');
  const [email, setEmail] = useState('');

  const [visitType, setVisitType] = useState('walk_in');
  const [provider, setProvider] = useState('');
  const [reason, setReason] = useState('');

  const doSearch = async () => {
    if (!phoneOrName.trim()) return alert('Enter phone or name to search');
    setIsSearching(true);
    try {
      const res = await searchPatients(phoneOrName);
      setSearchResults(res.results || []);
    } catch (err) {
      console.error(err);
      alert('Search failed');
    } finally {
      setIsSearching(false);
    }
  };

  const handleCreateAndCheckin = async () => {
    if (!firstName.trim() || !phones.trim()) return alert('First name and phones are required');
    setCreating(true);
    try {
      const newPatient = await createPatient({ 
        first_name: firstName, 
        last_name: lastName,
        phones, 
        email 
      });
      const id = newPatient?.id || newPatient?.id?.insertId || newPatient?.id;
      
      const payload = {
        patient_id: id,
        visit_type: visitType,
        reason_for_visit: reason,
        provider: provider
      };
      await createInbound(payload);
      
      // Reset form
      setFirstName('');
      setLastName('');
      setPhones('');
      setEmail('');
      setReason('');
      setProvider('');
      setActiveTab('existing');
      
      onCheckedIn?.();
      alert('Successfully created patient and checked in!');
    } catch (err) {
      console.error(err);
      alert('Create or check-in failed');
    } finally {
      setCreating(false);
    }
  };

  const handleCheckinExisting = async () => {
    if (!patientId) return alert('Select a patient or enter patient ID');
    try {
      await createInbound({
        patient_id: Number(patientId),
        visit_type: visitType,
        reason_for_visit: reason,
        provider
      });
      setReason('');
      setProvider('');
      setPatientId('');
      onCheckedIn?.();
      alert('Successfully checked in patient!');
    } catch (err) {
      console.error(err);
      alert('Check-in failed');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && activeTab === 'existing') {
      doSearch();
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-gray-900">Quick Check-In</h3>
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('existing')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
              activeTab === 'existing'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Existing Patient
          </button>
          <button
            onClick={() => setActiveTab('new')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
              activeTab === 'new'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            New Patient
          </button>
        </div>
      </div>

      {/* Visit Details - Common for both tabs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 p-4 bg-blue-50 rounded-xl">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Visit Type</label>
          <select
            className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white"
            value={visitType}
            onChange={(e) => setVisitType(e.target.value)}
          >
            <option value="walk_in">🚶 Walk-in</option>
            <option value="appointment">📅 Appointment</option>
            <option value="new_patient">🆕 New patient</option>
            <option value="follow_up">🔄 Follow up</option>
            <option value="emergency">🚨 Emergency</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Provider</label>
          <input
            className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
            placeholder="Enter provider name..."
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Reason for Visit</label>
          <input
            className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
            placeholder="Describe reason for visit..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </div>
      </div>

      {/* Existing Patient Tab */}
      {activeTab === 'existing' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Patient ID</label>
              <input
                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                placeholder="Enter patient ID..."
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
              />
            </div>
            
            <div className="flex items-end space-x-2">
              <button
                className="w-full px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors duration-200 font-medium shadow-sm hover:shadow-md"
                onClick={handleCheckinExisting}
              >
                Check In by ID
              </button>
            </div>
          </div>

          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">Or search for patient</span>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="flex-1 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-400">🔍</span>
              </div>
              <input
                className="pl-10 w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                placeholder="Search patient by phone or name..."
                value={phoneOrName}
                onChange={(e) => setPhoneOrName(e.target.value)}
                onKeyPress={handleKeyPress}
              />
            </div>
            <button
              className="px-6 py-3 bg-gray-600 text-white rounded-xl hover:bg-gray-700 transition-colors duration-200 font-medium shadow-sm hover:shadow-md flex items-center space-x-2"
              onClick={doSearch}
              disabled={isSearching}
            >
              {isSearching ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : null}
              <span>{isSearching ? 'Searching...' : 'Search'}</span>
            </button>
          </div>

          {/* Search Results */}
          {searchResults.length > 0 && (
            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                <h4 className="text-sm font-semibold text-gray-700">Select Patient</h4>
              </div>
              <div className="max-h-60 overflow-y-auto">
                {searchResults.map((patient) => (
                  <div
                    key={patient.id}
                    className="p-4 border-b border-gray-100 last:border-b-0 hover:bg-blue-50 transition-colors duration-150 cursor-pointer"
                    onClick={() => setPatientId(patient.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-900">
                          {patient.first_name} {patient.last_name}
                        </div>
                        <div className="text-sm text-gray-500 mt-1">
                          📞 {patient.phones} • ID: {patient.id}
                        </div>
                      </div>
                      <button className="px-3 py-1 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors">
                        Select
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* New Patient Tab */}
      {activeTab === 'new' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">First Name *</label>
              <input
                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                placeholder="Patient first name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
              <input
                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                placeholder="Patient last name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number *</label>
              <input
                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                placeholder="e.g., 555-0123"
                value={phones}
                onChange={(e) => setPhones(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                placeholder="patient@email.com"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>
          
          <div className="flex justify-end pt-4">
            <button
              className="px-8 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors duration-200 font-medium shadow-sm hover:shadow-md flex items-center space-x-2 disabled:opacity-50"
              onClick={handleCreateAndCheckin}
              disabled={creating || !firstName.trim() || !phones.trim()}
            >
              {creating ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : null}
              <span>{creating ? 'Creating...' : 'Create & Check In'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}