import { useCallback, lazy, Suspense } from "react";
import { Routes, Route, useLocation, useNavigate } from "react-router-dom";
import AppShell from "./AppShell";
import RouteLoader from "./RouteLoader";
import NotFound from "./NotFound";
import ErrorBoundary from "./ErrorBoundary";
import HomeScreen from "../screens/HomeScreen";
import PracticeList from "../screens/PracticeList";
import PracticeRoute from "../screens/PracticeRoute";

// Route-level code splitting: the Learn tree carries ~300 kB of content data
// plus react-markdown, and QuickFire is a standalone mode. Lazy boundaries
// here keep them out of the entry chunk.
const LearnModule = lazy(() => import("./learn/LearnModule"));
// Progress lists past answers, which it resolves against the learn data.
const ProgressDashboard = lazy(() => import("./ProgressDashboard"));
const QuickFireScreen = lazy(() => import("./QuickFireScreen"));
// Consult (Stage 2 consulting wedge) lazy-imports companyOperations.js
// (~1.6K lines of content data), keeping it out of the eager bundle.
const ConsultScreen = lazy(() => import("../screens/ConsultScreen"));
const ConsultSession = lazy(() => import("../screens/ConsultSession"));
// The deal exercises carry their own content and models.
const LboScreen = lazy(() => import("../screens/LboScreen"));
const AddBackScreen = lazy(() => import("../screens/AddBackScreen"));
const MemoScreen = lazy(() => import("../screens/MemoScreen"));
// ReviewScreen resolves atoms against the full learn data surface, so it
// stays lazy like the Learn tree.
const ReviewScreen = lazy(() => import("./ReviewScreen"));

function viewFromPath(pathname) {
  if (/^\/(practice|lbo|add-backs|memo)(\/|$)/.test(pathname)) return "practice";
  if (pathname.startsWith("/progress")) return "progress";
  if (pathname.startsWith("/learn")) return "learn";
  if (pathname.startsWith("/quickfire")) return "quickfire";
  if (pathname.startsWith("/consult")) return "consult";
  return "home";
}

export default function AppShellWrapper({
  setView,
  theme,
  toggleTheme,
  onSearchOpen,
  generatedCompanies,
}) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  // Determine active view from current URL
  const activeView = viewFromPath(pathname);

  const handleNavigate = useCallback(
    (v) => {
      setView(v);
    },
    [setView],
  );

  // Starting practice is just navigation; PracticeRoute owns the session so
  // the timer mounts (and its interval dies) with the practice route.
  const startPractice = useCallback((company, scenarioId) => {
    navigate(scenarioId ? `/practice/${company.id}?scenario=${scenarioId}` : `/practice/${company.id}`);
  }, [navigate]);

  return (
    <AppShell
      activeView={activeView}
      onNavigate={handleNavigate}
      theme={theme}
      onToggleTheme={toggleTheme}
      onSearchOpen={onSearchOpen}
    >
      <ErrorBoundary resetKey={pathname}>
        <Suspense fallback={<RouteLoader />}>
          <Routes>
            <Route
              index
              element={
                <HomeScreen startPractice={startPractice} generatedCompanies={generatedCompanies} />
              }
            />
            <Route
              path="practice"
              element={
                <PracticeList
                  startPractice={startPractice}
                  generatedCompanies={generatedCompanies}
                />
              }
            />
            <Route path="progress" element={<ProgressDashboard />} />
            <Route
              path="practice/:companyId"
              element={<PracticeRoute generatedCompanies={generatedCompanies} />}
            />
            <Route path="learn" element={<LearnModule />} />
            <Route path="learn/lesson/:subsectionId" element={<LearnModule />} />
            <Route path="learn/compare" element={<LearnModule />} />
            <Route path="learn/compare/:comparisonId" element={<LearnModule />} />
            <Route path="learn/concepts" element={<LearnModule />} />
            <Route path="learn/concepts/:cardId" element={<LearnModule />} />
            <Route path="learn/levers" element={<LearnModule />} />
            <Route path="learn/levers/:leverId" element={<LearnModule />} />
            <Route path="learn/bridge" element={<LearnModule />} />
            <Route path="learn/bridge/:scenarioId" element={<LearnModule />} />
            <Route path="learn/playbooks" element={<LearnModule />} />
            <Route path="learn/playbooks/:playbookId" element={<LearnModule />} />
            <Route path="quickfire" element={<QuickFireScreen />} />
            <Route path="lbo" element={<LboScreen />} />
            <Route path="lbo/:companyId" element={<LboScreen />} />
            <Route path="add-backs" element={<AddBackScreen />} />
            <Route path="add-backs/:companyId" element={<AddBackScreen />} />
            <Route path="memo" element={<MemoScreen />} />
            <Route path="memo/:companyId" element={<MemoScreen />} />
            <Route path="consult" element={<ConsultScreen />} />
            <Route path="consult/:companyId" element={<ConsultSession />} />
            <Route path="review" element={<ReviewScreen />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </AppShell>
  );
}
