import { useEffect, useState } from "react";
import { API } from "../api";
import { useNavigate } from "react-router-dom";
import Layout from "./Layout";

function Users() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/auth/users")
      .then((res) => setUsers(res.data))
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    API.get("/auth/profile")
      .then((res) => {
        if (res.data.role !== "admin") {
          navigate("/dashboard");
        } else {
          setLoading(false);
        }
      })
      .catch(() => navigate("/dashboard"));
  }, []);

  if (loading) return <p>Загрузка...</p>;

  const filtered = users.filter(
    (u) =>
      (u.full_name || "").toLowerCase().includes(search.toLowerCase()) ||
      (u.email || "").toLowerCase().includes(search.toLowerCase()) ||
      (u.phone || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <>
        <div style={{ padding: "2rem" }}>
          <h2>Пользователи</h2>
          <input
            type="text"
            placeholder="Поиск..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ marginBottom: "1rem", width: "40%", marginRight: "1rem" }}
          />
          <button onClick={() => navigate("/register")}>
            Создать нового пользователя
          </button>
          <table border="1" cellPadding="8" cellSpacing="0">
            <thead>
              <tr>
                <th>ФИО</th>
                <th>Email</th>
                <th>Телефон</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id}>
                  <td>{u.full_name}</td>
                  <td>{u.email}</td>
                  <td>{u.phone}</td>
                  <td>
                    <button
                      style={{ backgroundColor: "#e53935", color: "white" }}
                      onClick={async () => {
                        if (
                          window.confirm(`Удалить пользователя ${u.full_name}?`)
                        ) {
                          try {
                            await API.delete(`/auth/users/${u.id}`);
                            setUsers((prev) =>
                              prev.filter((user) => user.id !== u.id)
                            );
                          } catch (err) {
                            alert("Ошибка при удалении пользователя");
                            console.error(err);
                          }
                        }
                      }}
                    >
                      Удалить
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ marginBottom: "1rem" }}>
          <button onClick={() => navigate("/dashboard")}>
            Назад
          </button>
        </div>
      </>
    </Layout>
  );
}

export default Users;
