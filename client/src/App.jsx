// src/App.jsx
import React, { useState } from "react"
import { BrowserRouter as Router, Routes, Route, Navigate, NavLink } from "react-router-dom"
import TrainTwin from "./pages/TrainTwin"
import Chat from "./pages/Chat"
import Login from "./pages/Login"
import Signup from "./pages/Signup"
import LinkPage from "./pages/LinkPage"

// Private route: only accessible if token exists
const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem("token")
  return token ? children : <Navigate to="/login" replace />
}

// Public route: only accessible if token does NOT exist
const PublicRoute = ({ children }) => {
  const token = localStorage.getItem("token")
  return token ? <Navigate to="/train" replace /> : children
}

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"))

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("Id")
    setToken(null)
  }

  return (
    <Router>
      <div style={styles.container}>
        {/* Navbar */}
        <nav style={styles.navbar}>
          <h1 style={{ margin: 0 }}>PersonaTwin</h1>
          <div>
            {token ? (
              <>
                <NavLink
                  to="/train"
                  style={({ isActive }) => ({
                    ...styles.link,
                    fontWeight: isActive ? "bold" : "normal",
                    borderBottom: isActive ? "2px solid #61dafb" : "none",
                  })}
                >
                  Train Twin
                </NavLink>
                <NavLink
                  to="/link"
                  style={({ isActive }) => ({
                    ...styles.link,
                    fontWeight: isActive ? "bold" : "normal",
                    borderBottom: isActive ? "2px solid #61dafb" : "none",
                  })}
                >
                  Link
                </NavLink>
                <NavLink
                  to="/chat"
                  style={({ isActive }) => ({
                    ...styles.link,
                    fontWeight: isActive ? "bold" : "normal",
                    borderBottom: isActive ? "2px solid #61dafb" : "none",
                  })}
                >
                  Chat
                </NavLink>
                <button
                  onClick={handleLogout}
                  style={{ ...styles.link, border: "none", background: "none", cursor: "pointer", marginLeft: "1rem" }}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink
                  to="/login"
                  style={({ isActive }) => ({
                    ...styles.link,
                    fontWeight: isActive ? "bold" : "normal",
                    borderBottom: isActive ? "2px solid #61dafb" : "none",
                  })}
                >
                  Login
                </NavLink>
                <NavLink
                  to="/signup"
                  style={({ isActive }) => ({
                    ...styles.link,
                    fontWeight: isActive ? "bold" : "normal",
                    borderBottom: isActive ? "2px solid #61dafb" : "none",
                  })}
                >
                  Signup
                </NavLink>
              </>
            )}
          </div>
        </nav>

        {/* Main Content */}
        <div style={styles.main}>
          <Routes>
            {/* Public routes */}
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <Login setToken={setToken} />
                </PublicRoute>
              }
            />
            <Route
              path="/signup"
              element={
                <PublicRoute>
                  <Signup setToken={setToken} />
                </PublicRoute>
              }
            />

            {/* Private routes */}
            <Route
              path="/train"
              element={
                <PrivateRoute>
                  <TrainTwin />
                </PrivateRoute>
              }
            />
            <Route
              path="/chat"
              element={
                <PrivateRoute>
                  <Chat />
                </PrivateRoute>
              }
            />
            <Route
              path="/link"
              element={
                <PrivateRoute>
                  <LinkPage />
                </PrivateRoute>
              }
            />

            {/* Default route */}
            <Route
              path="*"
              element={token ? <Navigate to="/train" /> : <Navigate to="/login" />}
            />
          </Routes>
        </div>
      </div>
    </Router>
  )
}

const styles = {
  container: {
    fontFamily: "Arial, sans-serif",
  },
  navbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "1rem 2rem",
    backgroundColor: "#282c34",
    color: "#fff",
  },
  link: {
    color: "#61dafb",
    marginLeft: "1rem",
    textDecoration: "none",
    fontSize: "16px",
  },
  main: {
    padding: "2rem",
  },
}

export default App