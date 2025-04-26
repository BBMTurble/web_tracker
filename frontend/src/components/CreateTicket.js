import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "./Layout";
import API from "../api";

function CreateTicket() {
  const navigate = useNavigate();
  const [client, setClient] = useState("");
  const [equipment, setEquipment] = useState("");
  const [win, setWin] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("средний");
  const [status, setStatus] = useState("В обработке");
  const [date, setDate] = useState("");

  useEffect(() => {
    const now = new Date();
    setDate(now.toLocaleDateString("ru-RU"));
  }, []);

  const handleCreate = async (redirectAfter = false) => {
    try {
      const fullDescription = `${equipment} | WIN: ${win} | ${description}`;
      await API.post("/tickets", {
        client,
        description: fullDescription,
        priority,
        status
      });
      alert("Заявка создана");
  
      if (redirectAfter) {
        navigate("/dashboard");
      } else {
        // Очистить форму для создания новой заявки
        setClient("");
        setEquipment("");
        setWin("");
        setDescription("");
        setPriority("средний");
        setStatus("В обработке");
        const now = new Date();
        setDate(now.toLocaleDateString("ru-RU"));
      }
    } catch (err) {
      console.error(err);
      alert("Ошибка при создании заявки");
    }
  };
  

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const fullDescription = `${equipment} | WIN: ${win} | ${description}`;
      await API.post("/tickets", {
        client,
        description: fullDescription,
        priority,
        status
      });
      alert("Заявка создана");
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      alert("Ошибка при создании");
    }
  };

  return (
    <Layout>
      <h2>Создание заявки</h2>
      <p>
        Дата заявки: <strong>{date}</strong>
      </p>
      <form onSubmit={handleSubmit} style={{ maxWidth: "500px" }}>
        <div>
          <label>Клиент:</label>
          <input
            value={client}
            onChange={(e) => setClient(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Название спецтехники:</label>
          <input
            value={equipment}
            onChange={(e) => setEquipment(e.target.value)}
            required
          />
        </div>
        <div>
          <label>WIN (VIN):</label>
          <input
            value={win}
            onChange={(e) => setWin(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Описание заявки:</label>
          <textarea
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
        {/* Вложение добавим позже */}
        <div style={{ marginTop: "1rem" }}>
          <button type="button" onClick={() => handleCreate(false)}>
            Создать
          </button>
          <button
            type="button"
            onClick={() => handleCreate(true)}
            style={{ marginLeft: "1rem" }}
          >
            Создать и выйти
          </button>
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            style={{ marginLeft: "1rem" }}
          >
            Отменить
          </button>
        </div>
      </form>
    </Layout>
  );
}

export default CreateTicket;
