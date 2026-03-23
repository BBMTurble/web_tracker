import { useEffect, useState } from "react";
import Layout from "./Layout";
import { API } from "../api";
import TicketTable from "./TicketTable";

function ArchivedTickets() {
  const [tickets, setTickets] = useState([]);
  const [error, setError] = useState("");

  const fetchTickets = async () => {
    try {
      const response = await API.get("/tickets?archived=true");
      setTickets(response.data);
    } catch (err) {
      console.error("Ошибка при загрузке архива:", err);
      setError("Не удалось загрузить архив");
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const columns = [
    { key: "id", label: "№", editable: false },
    { key: "equipment", label: "Название", editable: false },
    { key: "client", label: "Клиент", editable: false },
    {
      key: "priority",
      label: "Приоритет",
      options: ["низкий", "средний", "высокий"],
      editable: false,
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
      editable: false,
    },
    { key: "created_at", label: "Дата", type: "date", editable: false },
    { key: "created_by", label: "Кем создано", editable: false },
  ];

  return (
    <Layout>
      <div className="table-wrapper" style={{ padding: "2rem", display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
        <h2>Архив удалённых заявок</h2>
        {error && <p style={{ color: "red" }}>{error}</p>}
        <TicketTable
          tickets={tickets}
          fetchTickets={fetchTickets}
          columns={columns}
          isArchiveView={true}
        />
      </div>
    </Layout>
  );
}

export default ArchivedTickets;