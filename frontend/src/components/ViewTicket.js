import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Layout from "./Layout";
import API from "../api";

function ViewTicket() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTicket = async () => {
      try {
        const response = await API.get(`/tickets/${id}`);
        setTicket(response.data);
      } catch (err) {
        console.error(err);
        setError("Ошибка при загрузке заявки");
      }
    };
    fetchTicket();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm("Удалить эту заявку?")) return;
    try {
      await API.delete(`/tickets/${id}`);
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      alert("Ошибка при удалении заявки");
    }
  };

  if (error) return <Layout><p style={{ color: "red" }}>{error}</p></Layout>;
  if (!ticket) return <Layout><p>Загрузка...</p></Layout>;

  return (
    <Layout>
      <h2>Просмотр заявки №{ticket.id}</h2>
      <p><strong>Клиент:</strong> {ticket.client}</p>
      <p><strong>Описание:</strong> {ticket.description}</p>
      <p><strong>Приоритет:</strong> {ticket.priority}</p>
      <p><strong>Статус:</strong> {ticket.status}</p>
      <p><strong>Дата создания:</strong> {ticket.created_at}</p>
      <p><strong>Создано пользователем:</strong> {ticket.created_by}</p>

      <div style={{ marginTop: "2rem" }}>
        <button onClick={() => navigate("/dashboard")}>Назад</button>
        <button onClick={handleDelete} style={{ marginLeft: "1rem", color: "red" }}>
          Удалить заявку
        </button>
      </div>
    </Layout>
  );
}

export default ViewTicket;
