import { useState, useCallback, useEffect, lazy, Suspense } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import AppShellWrapper from "./components/AppShellWrapper";

// Loaded on first Cmd+K / search click, not eagerly: the modal indexes learn
// content and is invisible until invoked.
const SearchModal = lazy(() => import("./components/SearchModal"));
import useTheme from "./hooks/useTheme";
import SaveWarning from "./components/SaveWarning";
import GenerationNotice from "./components/GenerationNotice";
import { useStore } from "./hooks/progressStore";
import { generatedStore } from "./utils/generatedCompanies";

export default function App() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [searchOpen, setSearchOpen] = useState(false);
  // Mounts the lazy SearchModal chunk on first open; stays mounted after.
  const [searchMounted, setSearchMounted] = useState(false);
  const generatedCompanies = useStore(generatedStore).companies;

  // Cmd+K global shortcut
  useEffect(() => {
    const handleKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchMounted(true);
        setSearchOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const setView = useCallback(
    (v) => {
      const routes = {
        home: "/",
        practice: "/practice",
        progress: "/progress",
        learn: "/learn",
        quickfire: "/quickfire",
        consult: "/consult",
      };
      navigate(routes[v] || "/");
    },
    [navigate],
  );

  return (
    <>
      <SaveWarning />
      <GenerationNotice />
      {searchMounted && (
        <Suspense fallback={null}>
          <SearchModal
            open={searchOpen}
            onClose={() => setSearchOpen(false)}
            onNavigate={navigate}
            generatedCompanies={generatedCompanies}
          />
        </Suspense>
      )}
      <Routes>
        <Route
          path="/*"
          element={
            <AppShellWrapper
              setView={setView}
              theme={theme}
              toggleTheme={toggleTheme}
              onSearchOpen={() => {
                setSearchMounted(true);
                setSearchOpen(true);
              }}
              generatedCompanies={generatedCompanies}
            />
          }
        />
      </Routes>
    </>
  );
}
