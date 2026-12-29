import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/common/ProtectedRoute';

import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Proposals from './pages/Proposals';
import ProposalDetails from './pages/ProposalDetails';
import Voting from './pages/Voting';
import Results from './pages/Results';
import Verification from './pages/Verification';
import VoteHistory from './pages/VoteHistory';
import AuditCenter from './pages/AuditCenter';
import DSAExplorer from './pages/DSAExplorer';
import Settings from './pages/Settings';
import AdminVoters from './pages/AdminVoters';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/proposals" element={<ProtectedRoute><Proposals /></ProtectedRoute>} />
            <Route path="/proposals/:id" element={<ProtectedRoute><ProposalDetails /></ProtectedRoute>} />
            <Route path="/voting" element={<ProtectedRoute><Voting /></ProtectedRoute>} />
            <Route path="/results" element={<ProtectedRoute><Results /></ProtectedRoute>} />
            <Route path="/verification" element={<ProtectedRoute><Verification /></ProtectedRoute>} />
            <Route path="/history" element={<ProtectedRoute><VoteHistory /></ProtectedRoute>} />
            <Route path="/audit" element={<ProtectedRoute><AuditCenter /></ProtectedRoute>} />
            <Route path="/dsa-explorer" element={<ProtectedRoute><DSAExplorer /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
            <Route path="/admin/voters" element={<ProtectedRoute><AdminVoters /></ProtectedRoute>} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
