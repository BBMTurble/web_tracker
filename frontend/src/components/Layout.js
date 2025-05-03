import { useNavigate } from "react-router-dom";
import "./Layout.css";

function Layout({ children, isDirty = false }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    safeNavigate("/");
  };

  // const onSafeNavigate = (path) => {
  //   if (isDirty) {
  //     const confirmLeave = window.confirm("У вас есть несохранённые изменения. Покинуть страницу?");
  //     if (!confirmLeave) return;
  //   }
  //   navigate(path);
  // };
  
  const safeNavigate = (to) => {
    if (isDirty) {
      const confirmLeave = window.confirm("У вас есть несохранённые изменения. Покинуть страницу?");
      if (!confirmLeave) return;
    }
    navigate(to);
  };  

  return (
    <div className="layout">
      <header className="layout-header">
        <div className="logo" onClick={() => safeNavigate("/dashboard")}>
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
            <li onClick={() => safeNavigate("/dashboard")}>Заявки</li>
            {/* сюда добавим позже другие пункты */}
          </ul>
        </aside>

        <main className="content">{children}</main>
      </div>
    </div>
  );
}

export default Layout;
