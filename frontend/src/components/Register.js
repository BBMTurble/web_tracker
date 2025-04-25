import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";

function Register() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    if (password !== repeatPassword) {
      return setError("Пароли не совпадают");
    }
    try {
      await API.post("/auth/register", { username, password });
      alert("Регистрация успешна! Войдите в систему.");
      navigate("/");
    } catch (err) {
      setError("Ошибка при регистрации. Возможно, пользователь уже существует.");
    }
  };

  return (
    <div style={{ padding: "2rem" }}>
      <h2>Регистрация</h2>
      <form onSubmit={handleRegister}>
        <div>
          <label>Логин:</label>
          <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required />
        </div>
        <div>
          <label>Пароль:</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <div>
          <label>Повторите пароль:</label>
          <input type="password" value={repeatPassword} onChange={(e) => setRepeatPassword(e.target.value)} required />
        </div>
        <button type="submit">Зарегистрироваться</button>
        {error && <p style={{ color: "red" }}>{error}</p>}
      </form>
      <p>Уже есть аккаунт? <a href="/">Войти</a></p>
    </div>
  );
}

export default Register;
