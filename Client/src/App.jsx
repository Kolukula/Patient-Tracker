import React from 'react'
import Layout from './components/Layout'
import Home from './pages/Home'
import PatientsPage from './pages/PatientsPage'
import InboundPage from './pages/InboundPage'


import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'


export default function App(){
return (
<BrowserRouter>
<Layout>
<Routes>
<Route path="/" element={<Home />} />
<Route path="/patients" element={<PatientsPage />} />
<Route path="/inbound" element={<InboundPage />} />
<Route path="*" element={<Navigate to="/" replace />} />
</Routes>
</Layout>
</BrowserRouter>
)
}