import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import api, { DEFAULT_CONTENT } from './services/api';
import audioEngine from './services/audioEngine';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import StageSpinner from './components/StageSpinner';
import HomePage from './pages/HomePage';
import BandPage from './pages/BandPage';
import InstrumentsPage from './pages/InstrumentsPage';
import ShowsPage from './pages/ShowsPage';
import AudioPage from './pages/AudioPage';
import ContactPage from './pages/ContactPage';

const LoginPage = lazy(() => import('./pages/LoginPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));

export default function App() {
  const { pathname } = useLocation();
  const [content, setContent] = useState(DEFAULT_CONTENT);
  const [loadingContent, setLoadingContent] = useState(true);
  const [offlineMode, setOfflineMode] = useState(false);

  const reloadContent = useCallback(async () => {
    try {
      const data = await api.getContent();
      setContent(data);
      setOfflineMode(false);
    } catch {
      setOfflineMode(true);
    } finally {
      setLoadingContent(false);
    }
  }, []);

  useEffect(() => {
    reloadContent();
  }, [reloadContent]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    audioEngine.stopTrackAndPreviews();
  }, [pathname]);

  return (
    <div className="hosana-shell">
      <Navbar />

      <main className="hosana-main">
        {offlineMode && !loadingContent && (
          <div className="container pt-3">
            <div
              className="alert py-2 px-3 small mb-0 d-flex align-items-center justify-content-between gap-2"
              style={{
                background: 'rgba(247, 198, 94, 0.08)',
                border: '1px solid rgba(247, 198, 94, 0.28)',
                color: '#f7c65e'
              }}
            >
              <span>
                <i className="bi bi-wifi-off me-2" />
                Chưa kết nối được API backend — đang hiển thị dữ liệu mẫu của Hosana Studio.
              </span>
              <button
                type="button"
                className="btn btn-stage-outline btn-sm py-1 px-2"
                onClick={reloadContent}
              >
                Thử lại
              </button>
            </div>
          </div>
        )}

        <ErrorBoundary>
          <Suspense fallback={<StageSpinner />}>
            <Routes>
              <Route path="/" element={<HomePage content={content} />} />
              <Route path="/band" element={<BandPage content={content} />} />
              <Route path="/instruments" element={<InstrumentsPage content={content} />} />
              <Route path="/shows" element={<ShowsPage content={content} />} />
              <Route path="/audio" element={<AudioPage content={content} />} />
              <Route path="/contact" element={<ContactPage content={content} />} />
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <AdminPage content={content} reloadContent={reloadContent} />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>

      <Footer contact={content?.contact} />
    </div>
  );
}
