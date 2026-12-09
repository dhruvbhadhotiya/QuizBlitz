import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext.jsx';
import ProtectedRoute from './components/common/ProtectedRoute.jsx';
import Landing from './pages/Landing.jsx';
import Join from './pages/Join.jsx';
import Quizzes from './pages/host/Quizzes.jsx';
import GameHistory from './pages/host/GameHistory.jsx';
import Library from './pages/Library.jsx';
import Admin from './pages/Admin.jsx';
import NotFound from './pages/NotFound.jsx';
import Spinner from './components/common/Spinner.jsx';

const QuizBuilder = lazy(() => import('./pages/host/QuizBuilder.jsx'));
const Report = lazy(() => import('./pages/host/Report.jsx'));
const Play = lazy(() => import('./pages/Play.jsx'));
const Login = lazy(() => import('./pages/Login.jsx'));
const Register = lazy(() => import('./pages/Register.jsx'));
const HostGame = lazy(() => import('./pages/host/HostGame.jsx'));

const TITLES = [
  ['/host/quizzes/new', 'Quiz builder'],
  ['/host/quizzes/', 'Quiz builder'],
  ['/host/quizzes', 'My quizzes'],
  ['/host/games', 'Game history'],
  ['/host/reports/', 'Session report'],
  ['/host/game/', 'Live game'],
  ['/library', 'Public library'],
  ['/join/', 'Join a game'],
  ['/play', 'Play'],
  ['/admin', 'Admin console'],
  ['/login', 'Log in'],
  ['/register', 'Create account']
];

function DocumentTitle() {
  const { pathname } = useLocation();
  useEffect(() => {
    const match = TITLES.find(([prefix]) => pathname.startsWith(prefix));
    document.title = match ? `${match[1]} — QuizBlitz` : 'QuizBlitz — Live quiz nights';
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <DocumentTitle />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: 'rgb(var(--color-cream))',
              color: 'rgb(var(--color-ink))',
              border: '1px solid rgb(var(--color-ink-line))',
              borderRadius: '10px',
              boxShadow: '0 12px 30px rgba(0, 0, 0, 0.16)'
            }
          }}
        />
        <Suspense fallback={<div className="grid min-h-screen place-items-center bg-paper"><Spinner label="Loading" /></div>}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/join/:pin" element={<Join />} />
          <Route path="/play" element={<Play />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="/host/quizzes"
            element={
              <ProtectedRoute role="HOST">
                <Quizzes />
              </ProtectedRoute>
            }
          />
          <Route
            path="/host/quizzes/new"
            element={
              <ProtectedRoute role="HOST">
                <QuizBuilder />
              </ProtectedRoute>
            }
          />
          <Route
            path="/host/quizzes/:id/edit"
            element={
              <ProtectedRoute role="HOST">
                <QuizBuilder />
              </ProtectedRoute>
            }
          />
          <Route
            path="/host/game/:gameId"
            element={
              <ProtectedRoute role="HOST">
                <HostGame />
              </ProtectedRoute>
            }
          />
          <Route
            path="/host/games"
            element={
              <ProtectedRoute role="HOST">
                <GameHistory />
              </ProtectedRoute>
            }
          />
          <Route
            path="/host/reports/:gameId"
            element={
              <ProtectedRoute role="HOST">
                <Report />
              </ProtectedRoute>
            }
          />
          <Route
            path="/library"
            element={
              <ProtectedRoute role="HOST">
                <Library />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <ProtectedRoute role="ADMIN">
                <Admin />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}
