import { useEffect, useState, useRef } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import Layout from "./Layout";
import API from "../api";

function ViewTicket() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [isDirty, setIsDirty] = useState(false);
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

  const rawFileRef = useRef(null);
  const formalFileRef = useRef(null);

  const safeNavigate = (to) => {
    if (isDirty) {
      const confirmLeave = window.confirm("У вас есть несохранённые изменения. Покинуть страницу?");
      if (!confirmLeave) return;
    }
    navigate(to);
  }; 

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

  const handleBeforeUnload = (e) => {
    if (isDirty) {
      e.preventDefault();
      e.returnValue = "";
    }
  };  

  useEffect(() => {
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [client, equipment, win, description, priority, status, newRawFile, newFormalFile]);
  
  const resetFiles = () => {
    setNewRawFile(null);
    setNewFormalFile(null);
    if (rawFileRef.current) rawFileRef.current.value = "";
    if (formalFileRef.current) formalFileRef.current.value = "";
  };

  const handleSaveChanges = async () => {
    try {
      const formData = new FormData();
      formData.append("client", client);
      formData.append("equipment", equipment);
      formData.append("win", win);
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
      resetFiles();
      const updated = await API.get(`/tickets/${id}`);
      setTicket(updated.data);
      setIsDirty(false);
    } catch (err) {
      console.error(err);
      alert("Ошибка при сохранении изменений");
    }
  };

  const handleSaveAndExit = async () => {
    await handleSaveChanges();
    navigate("/dashboard");
  }
  

  if (error) return <Layout><p style={{ color: "red" }}>{error}</p></Layout>;
  if (!ticket) return <Layout><p>Загрузка...</p></Layout>;

  return (
    <Layout isDirty={isDirty}>
      <h2>Редактирование заявки №{ticket.id}</h2>

      <div style={{ marginBottom: "1rem" }}>
        <label>Клиент:</label>
        <br />
        <input
          value={client}
          onChange={(e) => {
            setClient(e.target.value);
            setIsDirty(true);
          }}
        />
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <label>Название спецтехники:</label>
        <br />
        <input
          value={equipment}
          onChange={(e) => {
            setEquipment(e.target.value);
            setIsDirty(true);
          }}
        />
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <label>WIN:</label>
        <br />
        <input
          value={win}
          onChange={(e) => {
            setWin(e.target.value);
            setIsDirty(true);
          }}
        />
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <label>Описание:</label>
        <br />
        <textarea
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            setIsDirty(true);
          }}
          rows="4"
          style={{ width: "100%" }}
        ></textarea>
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <label>Приоритет:</label>
        <br />
        <select
          value={priority}
          onChange={(e) => {
            setPriority(e.target.value);
            setIsDirty(true);
          }}
        >
          <option value="низкий">Низкий</option>
          <option value="средний">Средний</option>
          <option value="высокий">Высокий</option>
        </select>
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <label>Статус:</label>
        <br />
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setIsDirty(true);
          }}
        >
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
            <img
              src={`http://localhost:5000/${ticket.raw_file_path}`}
              alt="Необработанная заявка"
              style={{
                maxWidth: "300px",
                cursor: "pointer",
                border: "1px solid #ccc",
              }}
              onClick={() =>
                window.open(
                  `http://localhost:5000/${ticket.raw_file_path}`,
                  "_blank"
                )
              }
            />
            <p style={{ fontSize: "0.9rem", color: "#666" }}>
              *Нажмите на изображение, чтобы открыть в новом окне
            </p>
          </div>

          <div>
            <label>Заменить файл:</label>
            <input
              type="file"
              accept="image/*,application/pdf"
              ref={rawFileRef}
              onChange={(e) => {
                if (e.target.files.length > 0) {
                  setNewRawFile(e.target.files[0]);
                  setIsDirty(true);
                }
              }}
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
            <button
              onClick={() => {
                window.removeEventListener("beforeunload", handleBeforeUnload);
                window.open(
                  `http://localhost:5000/${ticket.formal_file_path}`,
                  "_blank"
                );
                setTimeout(() => {
                  window.addEventListener("beforeunload", handleBeforeUnload);
                }, 1000);
              }}
            >
              Скачать формализованную заявку
            </button>
          </div>
          <div>
            <label>Заменить файл:</label>
            <input
              type="file"
              accept=".xlsx"
              ref={formalFileRef}
              onChange={(e) => {
                if (e.target.files.length > 0) {
                  setNewFormalFile(e.target.files[0]);
                  setIsDirty(true);
                }
              }}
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
          onClick={handleSaveAndExit}
          style={{ marginLeft: "1rem" }}
          >
            Сохранить и выйти
            </button>
        <button
          onClick={() => safeNavigate("/dashboard")}
          style={{ marginLeft: "1rem" }}
        >
          Назад
        </button>
      </div>
    </Layout>
  );
}

export default ViewTicket;
