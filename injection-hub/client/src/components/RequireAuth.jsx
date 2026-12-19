import { Navigate, useLocation } from "react-router-dom";

export default function RequireAuth({ children }) {
  const location = useLocation();
  if (!localStorage.getItem("authToken")) {
    return <Navigate to="/verify" state={{ from: location.pathname }} replace />;
  }
  return children;
}