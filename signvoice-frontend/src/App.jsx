import { useState, useEffect } from "react";
import AuthPage from "./AuthPage";
import Dashboard from "./Dashboard";

function App() {
  const [loggedIn, setLoggedIn] = useState(false);

  // If a token already exists (e.g. page was refreshed), skip straight to the dashboard.
  useEffect(() => {
    if (localStorage.getItem("token")) {
      setLoggedIn(true);
    }
  }, []);

  if (loggedIn) {
    return <Dashboard onLogout={() => setLoggedIn(false)} />;
  }

  return <AuthPage onAuthSuccess={() => setLoggedIn(true)} />;
}

export default App;