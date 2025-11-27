// src/pages/PatientsPage.jsx
import React, { useEffect, useState } from "react";
import { searchPatients, createPatient, getAllPatients } from "../api.js";
import PatientCard from "../components/PatientCard";
import Toast from "../components/Toast";

export default function PatientsPage() {
  const [patients, setPatients] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const showToast = (msg, type = "info") => {
    setToast({ msg, type });
  };

  const loadAll = async () => {
    try {
      setLoading(true);
      const res = await getAllPatients();
      setPatients(res.results || []);
    } catch (err) {
      console.error(err);
      showToast("Failed to load patients", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const doSearch = async () => {
    if (!q) {
      loadAll();
      return;
    }

    setLoading(true);
    try {
      const res = await searchPatients(q);
      setPatients(res.results || []);
      if ((res.results || []).length === 0) showToast("No matches found", "info");
    } catch (err) {
      console.error(err);
      showToast("Search failed", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (payload) => {
    try {
      await createPatient(payload);
      showToast("Patient created successfully", "success");
      setShowCreateForm(false);
      loadAll();
    } catch (e) {
      console.error(e);
      showToast("Creation failed", "error");
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      doSearch();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Patients</h1>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors duration-200 shadow-sm hover:shadow-md"
        >
          {showCreateForm ? 'Cancel' : '+ Add Patient'}
        </button>
      </div>

      {/* Quick Create Form */}
      {showCreateForm && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Create New Patient</h3>
          <QuickCreate onCreate={handleCreate} />
        </div>
      )}

      {/* Search Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-gray-400">🔍</span>
            </div>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Search by phone number or patient name..."
              className="pl-10 w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
            />
          </div>
          <button
            onClick={doSearch}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors duration-200 font-medium"
          >
            Search
          </button>
          <button
            onClick={loadAll}
            className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors duration-200 font-medium"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Patient List */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">
            Patient Records ({patients.length})
          </h2>
        </div>
        
        <div className="divide-y divide-gray-100">
          {loading && (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          )}

          {!loading && patients.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4">👥</div>
              <div className="text-gray-500 text-lg">No patients found</div>
              <div className="text-gray-400 text-sm mt-2">
                {q ? 'Try adjusting your search terms' : 'Get started by adding your first patient'}
              </div>
            </div>
          )}

          {!loading && patients.map((patient) => (
            <PatientCard key={patient.id} patient={patient} />
          ))}
        </div>
      </div>

      {toast && (
        <Toast
          message={toast.msg}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

function QuickCreate({ onCreate }) {
  const [first_name, setFirst] = useState("");
  const [last_name, setLast] = useState("");
  const [phones, setPhones] = useState("");
  const [email, setEmail] = useState("");

  const submit = () => {
    if (!first_name.trim() || !phones.trim()) {
      return alert("First name and phone number are required");
    }
    onCreate({ first_name: first_name.trim(), last_name: last_name.trim(), phones, email });
    setFirst("");
    setLast("");
    setPhones("");
    setEmail("");
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <input
        className="p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
        placeholder="First name *"
        value={first_name}
        onChange={(e) => setFirst(e.target.value)}
      />
      <input
        className="p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
        placeholder="Last name"
        value={last_name}
        onChange={(e) => setLast(e.target.value)}
      />
      <input
        className="p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
        placeholder="Phone *"
        value={phones}
        onChange={(e) => setPhones(e.target.value)}
      />
      <input
        className="p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        type="email"
      />
      <div className="md:col-span-2 lg:col-span-4 flex justify-end">
        <button
          className="px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors duration-200 font-medium shadow-sm hover:shadow-md"
          onClick={submit}
        >
          Create Patient
        </button>
      </div>
    </div>
  );
}