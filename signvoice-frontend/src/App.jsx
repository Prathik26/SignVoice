import { useState, useEffect } from "react";
import Home from "./Home";
import AuthPage from "./AuthPage";
import Dashboard from "./Dashboard";
import Profile from "./Profile";

function App() {
  // "home" | "auth" | "dashboard" | "profile"
  const [view, setView] = useState("home");
  const [authMode, setAuthMode] = useState("login");

  // If already logged in (token saved from a previous visit), skip straight to the dashboard.
  useEffect(() => {
    if (localStorage.getItem("token")) {
      setView("dashboard");
    }
  }, []);

  if (view === "profile") {
    return (
      <Profile
        onNavigateDashboard={() => setView("dashboard")}
        onLogout={() => setView("home")}
      />
    );
  }

  if (view === "dashboard") {
    return (
      <Dashboard
        onLogout={() => setView("home")}
        onNavigateProfile={() => setView("profile")}
      />
    );
  }

  if (view === "auth") {
    return (
      <AuthPage
        initialMode={authMode}
        onAuthSuccess={() => setView("dashboard")}
      />
    );
  }

  return (
    <Home
      onGetStarted={() => {
        setAuthMode("signup");
        setView("auth");
      }}
      onLogin={() => {
        setAuthMode("login");
        setView("auth");
      }}
    />
  );
}

export default App;