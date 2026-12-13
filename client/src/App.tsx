import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Analyze from "./pages/Analyze";
import Report from "./pages/Report";
import History from "./pages/History";
import RankTracker from "./pages/RankTracker";
import RankDetail from "./pages/RankDetail";
import { Toaster } from "react-hot-toast";
import { useApp } from "./context/AppContext";
import PixelGridBackground from "./components/PixelGridBackground";

export default function App() {
  const { user } = useApp();

  const location = useLocation();

  const hideNavbar = ["/login", "/register"].includes(location.pathname);

  return (
    <div className="relative min-h-screen">
      <PixelGridBackground />
      <div className="relative z-10">
        <Toaster />
        {!hideNavbar && <Navbar />}
        <div key={`${location.pathname}-${Boolean(user)}`} className="page-enter">
          <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/login"
          element={
            user ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Login state="login" />
            )
          }
        />
        <Route
          path="/register"
          element={
            user ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Login state="register" />
            )
          }
        />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/analyze" element={<Analyze />} />
          <Route path="/report/:id" element={<Report />} />
          <Route path="/history" element={<History />} />
          <Route path="/rank-tracker" element={<RankTracker />} />
          <Route path="/rank/:id" element={<RankDetail />} />
            </Route>
          </Routes>
        </div>
      </div>
    </div>
  );
}
