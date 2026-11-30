import { useState, useEffect } from "react";
import { PortfolioWork } from "./components/modern/PortfolioWork";
import { ModernPortfolio } from "./components/modern/ModernPortfolio";
import { ModernTeaching } from "./components/modern/ModernTeaching";
import { AdminPage } from "./components/admin/AdminPage";
import { AdminLogin } from "./components/admin/AdminLogin";
import { WhatsAppFloat } from "./components/modern/WhatsAppFloat";
import { DataProvider, useData } from "./contexts/DataContext";
import { initErrorHandler } from "./utils/errorHandler";

// Initialize error handler to suppress extension errors
if (typeof window !== 'undefined') {
  initErrorHandler();
}

function AppContent() {
  const [currentPath, setCurrentPath] = useState(() => window.location.pathname);
  const { isAuthenticated, logout } = useData();

  useEffect(() => {
    // Initialize error handler early
    initErrorHandler();

    const checkPath = () => setCurrentPath(window.location.pathname);

    checkPath();

    window.addEventListener("popstate", checkPath);
    return () => window.removeEventListener("popstate", checkPath);
  }, []);

  const handleLoginSuccess = () => {
    window.history.pushState({}, "", "/admin");
    setCurrentPath("/admin");
  };

  const handleLogout = () => {
    logout();
    window.history.pushState({}, "", "/");
    setCurrentPath("/");
  };

  if (currentPath.startsWith("/admin")) {
    if (!isAuthenticated) {
      return <AdminLogin onLoginSuccess={handleLoginSuccess} />;
    }
    return <AdminPage onLogout={handleLogout} />;
  }

  if (currentPath === "/work" || currentPath.startsWith("/work/")) {
    return <PortfolioWork path={currentPath} />;
  }

  if (currentPath === "/teaching") {
    return (
      <>
        <ModernTeaching />
        <WhatsAppFloat />
      </>
    );
  }

  return (
    <>
      <ModernPortfolio />
      <WhatsAppFloat />
    </>
  );
}

export default function App() {
  return (
    <DataProvider>
      <AppContent />
    </DataProvider>
  );
}