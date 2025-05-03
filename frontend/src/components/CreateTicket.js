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

  const [rawFile, setRawFile] = useState(null); // вложение необработанной заявки
  const [formalFile, setFormalFile] = useState(null); // формализованная заявка Excel
  const [fileInputKey, setFileInputKey] = useState(Date.now());

  useEffect(() => {
    const now = new Date();
    setDate(now.toLocaleDateString("ru-RU"));
  }, []);

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (client || equipment || win || description || rawFile || formalFile) {
        e.preventDefault();
        e.returnValue = ""; // стандартная строка для браузера
      }
    };
  
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [client, equipment, win, description, rawFile, formalFile]);
  

  const handleCreate = async (redirectAfter = false) => {
    try {
      if (!client || !equipment || !win || !description) {
        alert("Пожалуйста, заполните все обязательные поля");
        return;
      }
      const formData = new FormData();
      formData.append("client", client);
      formData.append("equipment", equipment);
      formData.append("win", win);
      formData.append("description", description);
      formData.append("priority", priority);
      formData.append("status", status);

      if (rawFile) formData.append("raw_file", rawFile);
      if (formalFile) formData.append("formal_file", formalFile);

      await API.post("/tickets", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      alert("Заявка создана");

      if (redirectAfter) {
        navigate("/dashboard");
      } else {
        setClient("");
        setEquipment("");
        setWin("");
        setDescription("");
        setPriority("средний");
        setStatus("В обработке");
        setRawFile(null);
        setFormalFile(null);
        const now = new Date();
        setDate(now.toLocaleDateString("ru-RU"))
        setFileInputKey(Date.now());
      }
    } catch (err) {
      console.error(err);
      alert("Ошибка при создании заявки");
    }
  };
  
  

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post("/tickets", {
        client,
        equipment,
        win,
        description,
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
            type="text"
            placeholder="Название спецтехники"
            value={equipment}
            onChange={(e) => setEquipment(e.target.value)}
            required
          />
        </div>
        <div>
          <label>WIN (VIN):</label>
          <input
            type="text"
            placeholder="WIN"
            value={win}
            onChange={(e) => setWin(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Описание заявки:</label>
          <textarea
            placeholder="Описание заявки"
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
        <div style={{ marginTop: "1rem" }}>
          <label>Вложение необработанной заявки:</label>
          <input
            key={fileInputKey + "raw"}
            type="file"
            accept="image/*,application/pdf"
            onChange={(e) => setRawFile(e.target.files[0])}
          />
        </div>

        <div style={{ marginTop: "1rem" }}>
          <label>Формализованная заявка (Excel .xlsx):</label>
          <input
            key={fileInputKey + "formal"}
            type="file"
            accept=".xlsx"
            onChange={(e) => setFormalFile(e.target.files[0])}
          />
        </div>
        <div style={{ marginTop: "2rem" }}>
          <h3>Дополнительные действия:</h3>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "1rem",
              marginTop: "1rem",
            }}
          >
            <button type="button" onClick={() => alert("Поиск на складе...")}>
              Поиск на складе
            </button>
            <button
              type="button"
              onClick={() => alert("Скачать результаты поиска на складе")}
            >
              Скачать (склад)
            </button>

            <button type="button" onClick={() => alert("Быстрый поиск...")}>
              Быстрый поиск
            </button>
            <button
              type="button"
              onClick={() => alert("Скачать результаты быстрого поиска")}
            >
              Скачать (быстрый поиск)
            </button>

            <button
              type="button"
              onClick={() => alert("Поиск в интернет-магазинах...")}
            >
              Поиск в интернет-магазинах
            </button>
            <button
              type="button"
              onClick={() => alert("Скачать результаты интернет-магазинов")}
            >
              Скачать (интернет)
            </button>

            <button type="button" onClick={() => alert("Отправка заявки...")}>
              Отправить заявку
            </button>
            <button type="button" onClick={() => alert("Список почт")}>
              Список почт
            </button>
          </div>
        </div>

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
