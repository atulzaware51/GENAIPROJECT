import React from "react";
import { Navigate } from "react-router-dom"; // use react-router-dom, not react-router
import { useAuth } from "../hooks/useAuth";

const Protected = ({ children }) => {
  const { loading, user } = useAuth();

  if (loading) {
    return (
      <main>
        <h1>Loading ...!</h1>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

//   if
if (user && window.location.pathname === "/login") {
  return <Navigate to="/home" replace />;
}
  return children;
};

export default Protected;
