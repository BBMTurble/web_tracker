import { useNavigate } from "react-router-dom";
import "./Layout.css"; // стили, создадим позже

function Layout({ children }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div className="layout">
      <header className="layout-header">
        <div className="logo" onClick={() => navigate("/dashboard")}>
          🔧 <span style={{ fontWeight: "bold" }}>PartsTracker</span>
        </div>
        <div className="profile">
          <span>👤 Профиль</span>
          <button onClick={handleLogout}>Выйти</button>
        </div>
      </header>

      <div className="layout-main">
        <aside className="sidebar">
          <ul>
            <li onClick={() => navigate("/dashboard")}>Заявки</li>
            {/* сюда добавим позже другие пункты */}
          </ul>
        </aside>

        <main className="content">{children}</main>
      </div>
    </div>
  );
}

export default Layout;
