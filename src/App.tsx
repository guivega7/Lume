import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { DashboardPage } from '@/pages/DashboardPage';
import { TransactionsPage } from '@/pages/TransactionsPage';
import { AccountsPage } from '@/pages/AccountsPage';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { AuthProvider, AuthContext } from '@/contexts/AuthContext';
import { useContext } from 'react';
import { Toaster } from 'sonner';

// Componente para proteger rotas privadas
const PrivateRoute = ({ children }: { children: JSX.Element }) => {
  const { isAuthenticated } = useContext(AuthContext);
  return isAuthenticated ? children : <Navigate to="/login" />;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Rotas Públicas */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Rotas Privadas (Protegidas) */}
      <Route path="/" element={
        <PrivateRoute>
          <AppShell>
            <DashboardPage />
          </AppShell>
        </PrivateRoute>
      } />
      
      <Route path="/transactions" element={
        <PrivateRoute>
          <AppShell>
            <TransactionsPage />
          </AppShell>
        </PrivateRoute>
      } />

      <Route path="/accounts" element={
        <PrivateRoute>
          <AppShell>
            <AccountsPage />
          </AppShell>
        </PrivateRoute>
      } />

      {/* Rota Coringa */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Toaster position="top-right" richColors />
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
