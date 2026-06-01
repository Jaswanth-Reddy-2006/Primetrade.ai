import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { Landing } from './pages/Landing';
import { Feedback } from './pages/Feedback';
import { RefreshCw } from 'lucide-react';
import { Agentation } from 'agentation';

const RootApp: React.FC = () => {
  const { user, token, isLoading } = useAuth();
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  // Monitor location changes
  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  const navigate = (path: string) => {
    window.history.pushState(null, '', path);
    setCurrentPath(path);
  };

  // Redirect if loading core auth state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-canvas flex flex-col items-center justify-center space-y-4 text-steel font-mono text-xs select-none">
        <RefreshCw className="h-8 w-8 animate-spin text-cobalt" />
        <span className="tracking-widest uppercase font-bold text-cobalt">SYNCHRONIZING_SERVICES...</span>
      </div>
    );
  }

  // Redirect authenticated users away from login/register/landing to dashboard
  if (token && user) {
    if (currentPath !== '/dashboard') {
      window.history.pushState(null, '', '/dashboard');
      // Update state manually to force redraw
      setTimeout(() => setCurrentPath('/dashboard'), 0);
    }
    return <Dashboard />;
  }

  // Redirect unauthenticated users away from dashboard to login
  if (!token || !user) {
    if (currentPath === '/dashboard') {
      window.history.pushState(null, '', '/login');
      // Update state manually to force redraw
      setTimeout(() => setCurrentPath('/login'), 0);
    }
  }

  // Route switch
  if (currentPath === '/login') {
    return (
      <Login
        onSwitchToRegister={() => navigate('/register')}
        onBackToLanding={() => navigate('/')}
      />
    );
  }

  if (currentPath === '/register') {
    return (
      <Register
        onSwitchToLogin={() => navigate('/login')}
        onBackToLanding={() => navigate('/')}
      />
    );
  }

  if (currentPath === '/feedback') {
    return (
      <Feedback
        onBackToLanding={() => navigate('/')}
      />
    );
  }

  return (
    <Landing
      onLaunchConsole={() => navigate('/login')}
      onRegisterAccount={() => navigate('/register')}
      onFeedbackClick={() => navigate('/feedback')}
    />
  );
};

export default function App() {
  return (
    <AuthProvider>
      <RootApp />
      {import.meta.env.DEV && (
        <Agentation
          endpoint="http://localhost:4747"
          onSessionCreated={(sessionId) => {
            console.log("Agentation session started:", sessionId);
          }}
        />
      )}
    </AuthProvider>
  );
}
