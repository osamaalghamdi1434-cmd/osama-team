import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { WorkspaceProvider } from './context/WorkspaceContext';
import { Layout } from './components/Layout';

// 1. المركز (2)
import { DashboardPage } from './pages/DashboardPage';
import { InboxPage } from './pages/InboxPage';

// 2. الإنجليزي — تعلّم (3)
import { ShadowingPage } from './pages/en/ShadowingPage';
import { ErrorsPage } from './pages/en/ErrorsPage';
import { IeltsPage } from './pages/en/IeltsPage';

// 3. مختبر السكريبتات (4)
import { HooksPage } from './pages/scripts/HooksPage';
import { AuditPage } from './pages/scripts/AuditPage';
import { SourcesPage } from './pages/scripts/SourcesPage';
import { CtasPage } from './pages/scripts/CtasPage';

// 4. الظواهر الجغرافية (4)
import { ShrinkingPage } from './pages/geo/ShrinkingPage';
import { BordersPage } from './pages/geo/BordersPage';
import { ComparisonsPage } from './pages/geo/ComparisonsPage';
import { ArchivePage } from './pages/geo/ArchivePage';

// 5. المهارات — Skills (2)
import { SkillBuilderPage } from './pages/skills/SkillBuilderPage';
import { SkillLibraryPage } from './pages/skills/SkillLibraryPage';

export default function App() {
  return (
    <ErrorBoundary>
      <WorkspaceProvider>
        <BrowserRouter>
          <Layout>
            <Routes>
              {/* 1. المركز */}
              <Route path="/" element={<DashboardPage />} />
              <Route path="/inbox" element={<InboxPage />} />

              {/* 2. الإنجليزي — تعلّم */}
              <Route path="/en/shadowing" element={<ShadowingPage />} />
              <Route path="/en/errors" element={<ErrorsPage />} />
              <Route path="/en/ielts" element={<IeltsPage />} />

              {/* 3. مختبر السكريبتات */}
              <Route path="/scripts/hooks" element={<HooksPage />} />
              <Route path="/scripts/audit" element={<AuditPage />} />
              <Route path="/scripts/sources" element={<SourcesPage />} />
              <Route path="/scripts/ctas" element={<CtasPage />} />

              {/* 4. الظواهر الجغرافية */}
              <Route path="/geo/shrinking" element={<ShrinkingPage />} />
              <Route path="/geo/borders" element={<BordersPage />} />
              <Route path="/geo/comparisons" element={<ComparisonsPage />} />
              <Route path="/geo/archive" element={<ArchivePage />} />

              {/* 5. المهارات — Skills */}
              <Route path="/skills/builder" element={<SkillBuilderPage />} />
              <Route path="/skills/library" element={<SkillLibraryPage />} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </WorkspaceProvider>
    </ErrorBoundary>
  );
}
