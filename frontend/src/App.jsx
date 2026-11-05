import { useState, useEffect } from "react";
import Home from "./Home";
import AuthPage from "./AuthPage";
import Dashboard from "./Dashboard";
import Profile from "./Profile";
import Learn from "./Learn";
import ProgressPage from "./ProgressPage";
import ForgotPassword from "./ForgotPassword";
import Admin from "./Admin";

const API_BASE = "http://localhost:5000/api";

export default function App() {
  // "home" | "auth" | "dashboard" | "learn" | "progress" | "profile" | "admin" | "forgot"
  const [view, setView] = useState("home");
  const [authMode, setAuthMode] = useState("login");
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setCheckingSession(false);
      return;
    }

    fetch(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => setView(data.user.is_admin ? "admin" : "dashboard"))
      .catch(() => localStorage.removeItem("token"))
      .finally(() => setCheckingSession(false));
  }, []);

  const handleAuthSuccess = (user) => {
    setView(user?.is_admin ? "admin" : "dashboard");
  };

  if (checkingSession) return null;

  if (view === "forgot") {
    return <ForgotPassword onBackToLogin={() => setView("auth")} />;
  }

  if (view === "admin") {
    return <Admin onLogout={() => setView("home")} />;
  }

  if (view === "profile") {
    return (
      <Profile
        onNavigateDashboard={() => setView("dashboard")}
        onNavigate={setView}
        onLogout={() => setView("home")}
      />
    );
  }

  if (view === "learn") {
    return (
      <Learn
        onBack={() => setView("dashboard")}
        onNavigate={setView}
        onLogout={() => setView("home")}
      />
    );
  }

  if (view === "progress") {
    return (
      <ProgressPage
        onNavigate={setView}
        onLogout={() => setView("home")}
      />
    );
  }

  if (view === "dashboard") {
    return (
      <Dashboard
        onLogout={() => setView("home")}
        onNavigateProfile={() => setView("profile")}
        onNavigateLearn={() => setView("learn")}
        onNavigate={setView}
      />
    );
  }

  if (view === "auth") {
    return (
      <AuthPage
        initialMode={authMode}
        onAuthSuccess={handleAuthSuccess}
        onBackHome={() => setView("home")}
        onForgotPassword={() => setView("forgot")}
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