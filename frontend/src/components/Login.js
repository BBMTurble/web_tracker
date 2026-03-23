import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API } from "../api";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await API.post("/auth/login", {
        username,
        password,
      });
      localStorage.setItem("token", response.data.access_token);
      localStorage.setItem("role", response.data.role);
      console.log("Ответ от сервера:", response.data);
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      setError("Неверные данные или сервер недоступен");
    }
  };

  return (
  <div className="layout">
    <header className="layout-header">
      <div className="logo">
        📅 <span style={{ fontWeight: "bold" }}>PartsTracker</span>
      </div>
    </header>

    <div
      style={{
        flex: 1,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#f0fdf4",
        padding: "2rem",
      }}
    >
      <form
        onSubmit={handleLogin}
        style={{
          width: "100%",
          maxWidth: "400px",
          backgroundColor: "white",
          padding: "2rem",
          borderRadius: "12px",
          boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
          border: "1px solid #c8e6c9",
        }}
      >
        <h2 style={{ textAlign: "center", marginBottom: "1.5rem", color: "#2e7d32" }}>Вход</h2>
        <div style={{ marginBottom: "1rem" }}>
          <label>Логин:</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>
        <div style={{ marginBottom: "1rem" }}>
          <label>Пароль:</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button type="submit" style={{ width: "100%" }}>Войти</button>
        {error && (
          <p style={{ color: "red", marginTop: "1rem", textAlign: "center" }}>
            {error}
          </p>
        )}
      </form>
    </div>
  </div>
);

}

export default Login;
