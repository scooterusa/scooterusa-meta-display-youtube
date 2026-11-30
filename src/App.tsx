import {App} from '@wearables-ui-toolkit/mrbd';
import {
  ReactRouterNavigationProvider,
  ReactRouterPageTransition,
} from '@wearables-ui-toolkit/mrbd/react-router';
import {BrowserRouter, Navigate, Route, Routes} from 'react-router-dom';
import HomePage from './pages/HomePage';
import KeyPage from './pages/KeyPage';
import PlayerPage from './pages/PlayerPage';
import {ResultsPage, SourcePage} from './pages/VideoListPage';

// basename follows the Vite base path so the app works from a GitHub Pages project subpath.
export default function YouTubeApp() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <ReactRouterNavigationProvider>
        <App>
          <ReactRouterPageTransition>
              {({location}) => (
                <Routes location={location}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/results" element={<ResultsPage />} />
                  <Route path="/source/:index" element={<SourcePage />} />
                  <Route path="/play/:id" element={<PlayerPage />} />
                  <Route path="/key" element={<KeyPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              )}
            </ReactRouterPageTransition>
        </App>
      </ReactRouterNavigationProvider>
    </BrowserRouter>
  );
}
