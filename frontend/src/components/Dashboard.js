import { useEffect, useState } from "react";
import { API } from "../api";
import Layout from "./Layout";
import { useNavigate } from "react-router-dom";
import TicketTable from "./TicketTable";

function Dashboard() {
  const [tickets, setTickets] = useState([]);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const columns = [
    { key: "id", label: "№", editable: false },
    { key: "equipment", label: "Название", editable: true },
    { key: "client", label: "Клиент", editable: true },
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
  ];

  const fetchTickets = async () => {
    try {
      const response = await API.get("/tickets?archived=false");
      setTickets(response.data.sort((a, b) => b.id - a.id));
    } catch (err) {
      console.error(err);
      setError("Ошибка при загрузке заявок");
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  return (
    <Layout>
      <div style={{ padding: "2rem" }}>
        <h2>Список заявок</h2>

        {error && <p style={{ color: "red" }}>{error}</p>}

        <button onClick={() => navigate("/create")}>➤ Создать заявку</button>

        <TicketTable
          tickets={tickets}
          fetchTickets={fetchTickets}
          columns={columns}
        />
      </div>
    </Layout>
  );
}

export default Dashboard;
