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

  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emails, setEmails] = useState(["example@site.com"]);
  const [newEmail, setNewEmail] = useState("");



  useEffect(() => {
    const now = new Date();
    setDate(now.toLocaleDateString("ru-RU"));
  }, []);

  const handleCreate = async (redirectAfter = false) => {
    try {
      const fullDescription = `${equipment} | WIN: ${win} | ${description}`;
      const formData = new FormData();
      formData.append("client", client);
      formData.append("description", fullDescription);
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
            <button type="button" onClick={() => setShowEmailModal(true)}>
              Список почт
            </button>

            {showEmailModal && (
  <div style={{
    position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
    backgroundColor: "rgba(0,0,0,0.4)", display: "flex",
    alignItems: "center", justifyContent: "center", zIndex: 1000
  }}>
    <div style={{
      background: "white", padding: "1.5rem", borderRadius: "8px",
      minWidth: "400px", maxHeight: "80%", overflowY: "auto"
    }}>
      <h3>Список почт</h3>

      <ul>
        {emails.map((email, idx) => (
          <li key={idx} style={{ marginBottom: "0.5rem" }}>
            {email}
            <button
              onClick={() => {
                setEmails(emails.filter((_, i) => i !== idx));
              }}
              style={{ marginLeft: "1rem", color: "red" }}
            >
              Удалить
            </button>
          </li>
        ))}
      </ul>

      <input
        type="email"
        value={newEmail}
        onChange={(e) => setNewEmail(e.target.value)}
        placeholder="Новая почта"
        style={{ marginRight: "1rem" }}
      />
      <button
        onClick={() => {
          if (newEmail && !emails.includes(newEmail)) {
            setEmails([...emails, newEmail]);
            setNewEmail("");
          }
        }}
      >
        Добавить
      </button>

      <div style={{ marginTop: "1.5rem" }}>
        <button onClick={() => setShowEmailModal(false)}>Закрыть</button>
      </div>
    </div>
  </div>
)}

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
