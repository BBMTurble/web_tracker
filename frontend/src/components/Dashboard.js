import { useEffect, useState } from "react";
import API from "../api";
import Layout from "./Layout";
import { useNavigate } from "react-router-dom";

function Dashboard() {
    const [tickets, setTickets] = useState([]);
    const [error, setError] = useState("");
    
    const [client, setClient] = useState("");
    const [description, setDescription] = useState("");
    const [priority, setPriority] = useState("средний");
    const [status, setStatus] = useState("В обработке");

    const [selected, setSelected] = useState([]);
    const [selectedAll, setSelectedAll] = useState(false);

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const navigate = useNavigate();

    const toggleSelected = (id) => {
        setSelected((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        );
    };

    const deleteTicket = async (id) => {
        if (!window.confirm("Удалить заявку?")) return;
        try {
          await API.delete(`/tickets/${id}`);
          fetchTickets();
        } catch (err) {
          alert("Ошибка при удалении");
        }
      };

      const deleteSelected = async () => {
        if (!window.confirm("Удалить выбранные заявки?")) return;
        for (const id of selected) {
          await API.delete(`/tickets/${id}`);
        }
        setSelected([]);
        fetchTickets();
      };
      
      useEffect(() => {
        if (selectedAll) {
          setSelected(tickets.map((t) => t.id));
        } else {
          setSelected([]);
        }
      }, [selectedAll, tickets]);
      
      
    
    const fetchTickets = async () => {
      try {
        const response = await API.get("/tickets");
        setTickets(response.data);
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
        <div style={{ marginBottom: "1rem" }}>
          <button
            onClick={() => {
              localStorage.removeItem("token");
              window.location.href = "/";
            }}
          >
            Выйти
          </button>
        </div>

        {error && <p style={{ color: "red" }}>{error}</p>}

        {selected.length > 0 && (
          <button onClick={deleteSelected} style={{ marginBottom: "1rem" }}>
            Удалить выбранные ({selected.length})
          </button>
        )}

        <div style={{ marginBottom: "1rem" }}>
          <input
            type="text"
            placeholder="Поиск..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ marginRight: "1rem" }}
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">Все статусы</option>
            <option value="В обработке">В обработке</option>
            <option value="Оформлено">Оформлено</option>
            <option value="В поиске">В поиске</option>
            <option value="Отменен">Отменен</option>
            <option value="Не оплачен">Не оплачен</option>
            <option value="В сборке">В сборке</option>
            <option value="Готов к выдаче">Готов к выдаче</option>
            <option value="Выдан">Выдан</option>
          </select>

          <button
            onClick={() => navigate("/create")}
            style={{ marginLeft: "1rem" }}
          >
            ➕ Создать заявку
          </button>
        </div>

        <table border="1" cellPadding="8" cellSpacing="0">
          <thead>
            <tr>
              <th>
                <input
                  type="checkbox"
                  onChange={(e) => setSelectedAll(e.target.checked)}
                  checked={selectedAll}
                />
              </th>
              <th>ID</th>
              <th>Название</th>
              <th>Клиент</th>
              <th>Приоритет</th>
              <th>Статус</th>
              <th>Дата</th>
              <th>Кем создано</th>
              <th>Удалить</th>
            </tr>
          </thead>

          <tbody>
            {tickets
              .filter((ticket) =>
                `${ticket.client} ${ticket.description}`
                  .toLowerCase()
                  .includes(searchTerm.toLowerCase())
              )
              .filter((ticket) =>
                statusFilter ? ticket.status === statusFilter : true
              )
              .map((ticket) => (
                <tr key={ticket.id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selected.includes(ticket.id)}
                      onChange={() => toggleSelected(ticket.id)}
                    />
                  </td>
                  <td>{ticket.id}</td>
                  <td
                    style={{ cursor: "pointer", color: "blue" }}
                    onClick={() => navigate(`/ticket/${ticket.id}`)}
                  >
                    {ticket.equipment}
                  </td>
                  <td>{ticket.client}</td>
                  <td>{ticket.priority}</td>
                  <td>{ticket.status}</td>
                  <td>{ticket.created_at}</td>
                  <td>{ticket.created_by}</td>
                  <td>
                    <button onClick={() => deleteTicket(ticket.id)}>✖️</button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
        <h3 style={{ marginTop: "2rem" }}>Создать новую заявку</h3>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              const response = await API.post("/tickets", {
                client,
                description,
                priority,
                status,
              });
              alert("Заявка успешно создана!");
              setClient("");
              setDescription("");
              setPriority("средний");
              fetchTickets(); // обновим таблицу
            } catch (err) {
              console.error(err);
              alert("Ошибка при создании заявки");
            }
          }}
        >
          <div>
            <label>Клиент:</label>
            <input
              type="text"
              value={client}
              onChange={(e) => setClient(e.target.value)}
              required
            />
          </div>
          <div>
            <label>Описание:</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>
          <div>
            <label>Приоритет:</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="низкий">Низкий</option>
              <option value="средний">Средний</option>
              <option value="высокий">Высокий</option>
            </select>
          </div>
          <div>
            <label>Статус:</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="В обработке">В обработке</option>
              <option value="Оформлено">Оформлено</option>
              <option value="В поиске">В поиске</option>
              <option value="Отменен">Отменен</option>
              <option value="Не оплачен">Не оплачен</option>
              <option value="В сборке">В сборке</option>
              <option value="Готов к выдаче">Готов к выдаче</option>
              <option value="Выдан">Выдан</option>
            </select>
          </div>

          <button type="submit" style={{ marginTop: "1rem" }}>
            Отправить заявку
          </button>
        </form>
      </div>
    </Layout>
  );
}

export default Dashboard;
