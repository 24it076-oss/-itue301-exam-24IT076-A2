import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navigation from './components/Navigation';

// Standard loaded pages
import LoginPage from './pages/LoginPage';
import ApplyLeavePage from './pages/ApplyLeavePage';
import MyLeavesPage from './pages/MyLeavesPage';

// Lazy loaded page for HR panel (Task 2)
const HRPanel = lazy(() => import('./pages/HRPanel'));

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-wrapper">
          <Navigation />
          <main className="main-content">
            <Suspense fallback={
              <div className="flex-center" style={{ height: 'calc(100vh - 80px)', flexDirection: 'column' }}>
                <div className="spinner"></div>
                <p style={{ marginTop: '16px', color: 'var(--text-muted)' }}>Loading HR Panel...</p>
              </div>
            }>
              <Routes>
                {/* Public Route */}
                <Route path="/" element={<LoginPage />} />

                {/* Protected Routes */}
                <Route 
                  path="/apply" 
                  element={
                    <ProtectedRoute>
                      <ApplyLeavePage />
                    </ProtectedRoute>
                  } 
                />
                
                <Route 
                  path="/my-leaves" 
                  element={
                    <ProtectedRoute>
                      <MyLeavesPage />
                    </ProtectedRoute>
                  } 
                />

                <Route 
                  path="/hr" 
                  element={
                    <ProtectedRoute requireHr={true}>
                      <HRPanel />
                    </ProtectedRoute>
                  } 
                />

                {/* Catch-all redirect to login */}
                <Route path="*" element={<LoginPage />} />
              </Routes>
            </Suspense>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
