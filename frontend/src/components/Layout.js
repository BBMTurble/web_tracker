import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { API } from "../api";
import "./Layout.css";

function Layout({ children, isDirty = false }) {
  const [username, setUsername] = useState("");
  const [role, setRole] = useState("");

  useEffect(() => {
    API.get("/auth/profile")
      .then((res) => {
        setUsername(res.data.username || "Профиль");
        setRole(res.data.role || "user");
      })
      .catch((err) => {
        console.error("Ошибка", err);
        setUsername("Профиль");
        setRole("user");
      });
  }, []);

  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    safeNavigate("/");
  };

  const safeNavigate = (to) => {
    if (isDirty) {
      const confirmLeave = window.confirm(
        "У Вас есть несохранённые изменения. Покинуть страницу?"
      );
      if (!confirmLeave) return;
    }
    navigate(to);
  };

  return (
    <div className="layout">
      <header className="layout-header">
        <div className="logo" onClick={() => safeNavigate("/dashboard")}>
          📅 <span style={{ fontWeight: "bold" }}>PartsTracker</span>
        </div>
        <div className="profile">
          <p
            onClick={() => safeNavigate("/profile")}
            style={{ marginRight: "1rem", cursor: "pointer" }}
          >
            {username}
          </p>
          <button onClick={handleLogout}>Выйти</button>
        </div>
      </header>

      <div className="layout-main">
        <aside className="sidebar">
          <ul>
            <li onClick={() => safeNavigate("/dashboard")}>Заявки</li>
            <li onClick={() => safeNavigate("/create")}>Создать заявку</li>
            <li onClick={() => safeNavigate("/archive")}>Архив заявок</li>
            {role === "admin" && (
              <>
                <li onClick={() => safeNavigate("/users")}>Все пользователи</li>
                <li onClick={() => safeNavigate("/register")}>
                  Создать нового пользователя
                </li>
                <li onClick={() => safeNavigate("/logs")}>История изменений</li>
              </>
            )}
            <li onClick={() => safeNavigate("/suppliers")}>
              Список поставщиков
            </li>
            <li onClick={() => safeNavigate("/profile")}>Личный кабинет</li>
          </ul>
        </aside>

        <main className="content">{children}</main>
      </div>
    </div>
  );
}

export default Layout;
