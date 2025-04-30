import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Layout from "./Layout";
import API from "../api";

function ViewTicket() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState("");

  const [client, setClient] = useState("");
  const [equipment, setEquipment] = useState("");
  const [win, setWin] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("средний");
  const [status, setStatus] = useState("В обработке");

  const [newRawFile, setNewRawFile] = useState(null);
  const [newFormalFile, setNewFormalFile] = useState(null);


  useEffect(() => {
    const fetchTicket = async () => {
      try {
        const response = await API.get(`/tickets/${id}`);
        setTicket(response.data);
        setClient(response.data.client);
        setEquipment(response.data.equipment);
        setWin(response.data.win);
        setDescription(response.data.description);
        setPriority(response.data.priority);
        setStatus(response.data.status);
      } catch (err) {
        console.error(err);
        setError("Ошибка при загрузке заявки");
      }
    };
    fetchTicket();
  }, [id]);

  const handleSaveChanges = async () => {
    try {
      const formData = new FormData();
      formData.append("client", client);
      formData.append("description", description);
      formData.append("priority", priority);
      formData.append("status", status);
  
      if (newRawFile) formData.append("raw_file", newRawFile);
      if (newFormalFile) formData.append("formal_file", newFormalFile);
  
      await API.put(`/tickets/${id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });
  
      alert("Изменения сохранены!");
      const updated = await API.get(`/tickets/${id}`);
      setTicket(updated.data);
    } catch (err) {
      console.error(err);
      alert("Ошибка при сохранении изменений");
    }
  };
  

  if (error) return <Layout><p style={{ color: "red" }}>{error}</p></Layout>;
  if (!ticket) return <Layout><p>Загрузка...</p></Layout>;

  return (
    <Layout>
      <h2>Редактирование заявки №{ticket.id}</h2>

      <div style={{ marginBottom: "1rem" }}>
        <label>Клиент:</label>
        <br />
        <input value={client} onChange={(e) => setClient(e.target.value)} />
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <label>Название спецтехники:</label>
        <br />
        <input value={equipment} onChange={(e) => setEquipment(e.target.value)} />
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <label>WIN:</label>
        <br />
        <input value={win} onChange={(e) => setWin(e.target.value)} />
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <label>Описание:</label>
        <br />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows="4"
          style={{ width: "100%" }}
        ></textarea>
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <label>Приоритет:</label>
        <br />
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="низкий">Низкий</option>
          <option value="средний">Средний</option>
          <option value="высокий">Высокий</option>
        </select>
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <label>Статус:</label>
        <br />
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

      {ticket.raw_file_path && (
        <>
          <div style={{ marginTop: "1rem" }}>
            <h4>Необработанная заявка:</h4>
            <iframe
              src={`http://localhost:5000/${ticket.raw_file_path}`}
              width="400"
              height="300"
              title="Raw File"
            ></iframe>
          </div>
          <div>
            <label>Заменить файл:</label>
            <input
              type="file"
              onChange={(e) => setNewRawFile(e.target.files[0])}
            />
            {newRawFile && (
              <p style={{ color: "green" }}>Выбран файл: {newRawFile.name}</p>
            )}
          </div>
        </>
      )}

      {ticket.formal_file_path && (
        <>
          <div style={{ marginTop: "1rem" }}>
            <h4>Формализованная заявка:</h4>
            <a
              href={`http://localhost:5000/${ticket.formal_file_path}`}
              download
            >
              Скачать файл
            </a>
          </div>
          <div>
            <label>Заменить файл:</label>
            <input
              type="file"
              onChange={(e) => setNewFormalFile(e.target.files[0])}
            />
            {newFormalFile && (
              <p style={{ color: "green" }}>
                Выбран файл: {newFormalFile.name}
              </p>
            )}
          </div>
        </>
      )}

      <div style={{ marginTop: "2rem" }}>
        <h3>Дополнительные действия:</h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
          <button onClick={() => alert("Поиск на складе...")}>
            Поиск на складе
          </button>
          <button onClick={() => alert("Скачать результаты (склад)")}>
            Скачать (склад)
          </button>
          <button onClick={() => alert("Быстрый поиск...")}>
            Быстрый поиск
          </button>
          <button onClick={() => alert("Скачать результаты (быстрый)")}>
            Скачать (быстрый)
          </button>
          <button onClick={() => alert("Поиск в интернет-магазинах...")}>
            Поиск в интернет-магазинах
          </button>
          <button onClick={() => alert("Скачать результаты (интернет)")}>
            Скачать (интернет)
          </button>
          <button onClick={() => alert("Отправка заявки...")}>
            Отправить заявку
          </button>
          <button onClick={() => alert("Список почт")}>Список почт</button>
        </div>
      </div>

      <div style={{ marginTop: "2rem" }}>
        <button onClick={handleSaveChanges}>Сохранить изменения</button>
        <button
          onClick={() => navigate("/dashboard")}
          style={{ marginLeft: "1rem" }}
        >
          Назад
        </button>
      </div>
    </Layout>
  );
}

export default ViewTicket;
