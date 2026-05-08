import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { Toaster } from 'react-hot-toast';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import Login from './pages/Login';
import Register from './pages/Register';
import ClientDashboard from './pages/ClientDashboard';
import Dashboard from './pages/Dashboard';
import Articles from './pages/Articles';
import Emballages from './pages/Emballages';
import Clients from './pages/Clients';
import Commandes from './pages/Commandes';
import Reporting from './pages/Reporting';
import Stocks from './pages/Stocks';
import Utilisateurs from './pages/Utilisateurs';
import Predictions from './pages/Predictions';
import Contact from './pages/Contact';
import Contacts from './pages/Contacts';
import APropos from './pages/APropos';
import ClientOrders from './pages/ClientOrders';
import MediaGallery from './pages/MediaGallery';

// Route protégée avec vérification de rôle
const ProtectedRoute = ({ children, roles }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return <div className="loading-container" style={{ minHeight: '100vh' }}><div className="spinner"></div></div>;
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (roles && !roles.includes(user?.role)) {
    // Client essaie d'accéder aux pages internes → son dashboard
    if (user?.role === 'client') return <Navigate to="/client-dashboard" replace />;
    return <Navigate to="/" replace />;
  }
  return children;
};

// Route réservée aux clients
const ClientRoute = ({ children }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return <div className="loading-container" style={{ minHeight: '100vh' }}><div className="spinner"></div></div>;
  }
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role !== 'client') return <Navigate to="/" replace />;
  return children;
};

// Layout interne (avec sidebar)
const AppLayout = ({ children }) => (
  <div className="app-layout">
    <Sidebar />
    <div className="main-content">
      <Header />
      <div className="page-content">{children}</div>
    </div>
  </div>
);

// Route accessible au client avec header minimal
const ClientPageRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div className="loading-container" style={{ minHeight: '100vh' }}><div className="spinner" /></div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
};

const AppRoutes = () => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return <div className="loading-container" style={{ minHeight: '100vh' }}><div className="spinner"></div></div>;
  }

  // Redirection depuis / selon le rôle
  const homeRedirect = () => {
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    if (user?.role === 'client') return <Navigate to="/client-dashboard" replace />;
    return null; // sera rendu par la route /
  };

  return (
    <Routes>
      {/* Pages publiques */}
      <Route
        path="/login"
        element={
          isAuthenticated
            ? (user?.role === 'client' ? <Navigate to="/client-dashboard" /> : <Navigate to="/" />)
            : <Login />
        }
      />
      <Route
        path="/register"
        element={
          isAuthenticated
            ? (user?.role === 'client' ? <Navigate to="/client-dashboard" /> : <Navigate to="/" />)
            : <Register />
        }
      />

      {/* Dashboard Client */}
      <Route
        path="/client-dashboard"
        element={
          <ClientRoute>
            <ClientDashboard />
          </ClientRoute>
        }
      />
      <Route
        path="/mes-commandes"
        element={
          <ClientRoute>
            <ClientOrders />
          </ClientRoute>
        }
      />

      {/* Pages internes — staff uniquement */}
      <Route
        path="/"
        element={
          <ProtectedRoute roles={['admin', 'gestionnaire', 'agent']}>
            <AppLayout><Dashboard /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/articles"
        element={
          <ProtectedRoute roles={['admin', 'gestionnaire', 'agent']}>
            <AppLayout><Articles /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/emballages"
        element={
          <ProtectedRoute roles={['admin', 'gestionnaire', 'agent']}>
            <AppLayout><Emballages /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/clients"
        element={
          <ProtectedRoute roles={['admin', 'gestionnaire', 'agent']}>
            <AppLayout><Clients /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/media"
        element={
          <ProtectedRoute roles={['admin', 'gestionnaire', 'agent']}>
            <AppLayout><MediaGallery /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/commandes"
        element={
          <ProtectedRoute roles={['admin', 'gestionnaire', 'agent']}>
            <AppLayout><Commandes /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/reporting"
        element={
          <ProtectedRoute roles={['admin', 'gestionnaire']}>
            <AppLayout><Reporting /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/predictions"
        element={
          <ProtectedRoute roles={['admin', 'gestionnaire']}>
            <AppLayout><Predictions /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/stocks"
        element={
          <ProtectedRoute roles={['admin', 'gestionnaire']}>
            <AppLayout><Stocks /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/utilisateurs"
        element={
          <ProtectedRoute roles={['admin']}>
            <AppLayout><Utilisateurs /></AppLayout>
          </ProtectedRoute>
        }
      />

      {/* Contact & About — accessibles à tous les utilisateurs connectés */}
      <Route path="/contact" element={
        <ClientPageRoute>
          {['admin','gestionnaire','agent'].includes(user?.role)
            ? <AppLayout><Contact /></AppLayout>
            : <Contact />}
        </ClientPageRoute>
      } />
      <Route path="/apropos" element={
        <ClientPageRoute>
          {['admin','gestionnaire','agent'].includes(user?.role)
            ? <AppLayout><APropos /></AppLayout>
            : <APropos />}
        </ClientPageRoute>
      } />

      {/* Staff messages (from contact form) */}
      <Route
        path="/messages"
        element={
          <ProtectedRoute roles={['admin', 'gestionnaire', 'agent']}>
            <AppLayout><Contacts /></AppLayout>
          </ProtectedRoute>
        }
      />

      {/* 404 → selon rôle */}
      <Route path="*" element={<Navigate to={isAuthenticated && user?.role === 'client' ? '/client-dashboard' : '/'} replace />} />
    </Routes>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <AppRoutes />
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#ffffff',
                color: '#292524',
                border: '1px solid #e7e5e4',
                borderRadius: '12px',
                boxShadow: '0 8px 24px rgba(41,37,36,0.1)',
                fontSize: '13px',
                fontWeight: 500,
              },
              success: { iconTheme: { primary: '#22c55e', secondary: '#ffffff' } },
              error: { iconTheme: { primary: '#ef4444', secondary: '#ffffff' } },
            }}
          />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
