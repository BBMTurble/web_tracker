import { useEffect, useState } from "react";
import { API } from "../api";
import { useNavigate } from "react-router-dom";
import { IMaskInput } from "react-imask";
import TicketTable from "./TicketTable";
import Layout from "./Layout";

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const isValidPhone = (phone) => phone.length === 18;

function Profile() {
  const [form, setForm] = useState({ full_name: "", email: "", phone: "" });
  const [message, setMessage] = useState("");
  const [isDirty, setIsDirty] = useState(false);
  const navigate = useNavigate();
  const [myTickets, setMyTickets] = useState([]);

  const safeNavigate = (to) => {
    if (isDirty) {
      const confirmLeave = window.confirm(
        "У вас есть несохранённые изменения. Покинуть страницу?"
      );
      if (!confirmLeave) return;
    }
    navigate(to);
  };

  useEffect(() => {
    API.get("/auth/profile")
      .then((res) => setForm(res.data))
      .catch((err) => console.error(err));
    API.get("/tickets/my")
      .then((res) => setMyTickets(res.data))
      .catch((err) => console.error("Ошибка при получении задач:", err));
  }, []);

  const handleSave = async () => {
    if (!isValidEmail(form.email)) {
      setMessage("Некорректный email");
      return;
    } else if (!isValidPhone(form.phone)) {
      setMessage("Некорректный номер телефона");
      return;
    }
    try {
      await API.patch("/auth/profile", form);
      setMessage("Данные обновлены");
      setIsDirty(false);
    } catch (err) {
      console.error(err);
      setMessage("Ошибка при обновлении");
    }
  };

  return (
    <Layout>
    <>
      <div style={{ padding: "2rem" }}>
        <h2>Мой профиль</h2>
        <div>
          <label>ФИО:</label>
          <input
            value={form.full_name}
            onChange={(e) => {
              setIsDirty(true);
              setForm({ ...form, full_name: e.target.value });
            }}
          />
        </div>
        <div>
          <label>Email:</label>
          <input
            value={form.email}
            onChange={(e) => {
              setIsDirty(true);
              setForm({ ...form, email: e.target.value });
            }}
          />
        </div>
        <div>
          <label>Телефон:</label>
          <IMaskInput
            mask="+7 (000) 000-00-00"
            value={form.phone}
            unmask={false}
            onAccept={(value) => setForm({ ...form, phone: value })}
            placeholder="+7 (___) ___-__-__"
            onChange={(e) => setIsDirty(true)}
          />
        </div>
        <h3 style={{ marginTop: "2rem" }}>Мои заявки</h3>
        <TicketTable
          tickets={myTickets}
          fetchTickets={() =>
            API.get("/tickets/my")
              .then((res) => setMyTickets(res.data))
              .catch((err) => console.error("Ошибка при получении задач:", err))
          }
          columns={[
            { key: "id", label: "№", editable: false },
            { key: "client", label: "Клиент", editable: true },
            { key: "equipment", label: "Название", editable: true },
            {
              key: "priority",
              label: "Приоритет",
              options: ["низкий", "средний", "высокий"],
              editable: true,
            },
            {
              key: "status",
              label: "Статус",
              options: [
                "В обработке",
                "Оформлено",
                "В поиске",
                "Отменен",
                "Ожидает оплаты",
                "В сборке",
                "Готов к выдаче",
                "Выдан",
              ],
              editable: true,
            },
            { key: "created_at", label: "Дата", type: "date", editable: false },
            { key: "created_by", label: "Кем создано", editable: false },
          ]}
          currentUser={form}
        />

        <button onClick={handleSave}>Сохранить</button>
        {message && <p>{message}</p>}
      </div>
      <div style={{ marginBottom: "1rem" }}>
        <button onClick={() => safeNavigate("/dashboard")}>
          Назад к заявкам
        </button>
      </div>
    </>
    </Layout>
  );
}

export default Profile;
