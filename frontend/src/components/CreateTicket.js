import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "./Layout";
import { API } from "../api";
import { IMaskInput } from "react-imask";


function CreateTicket() {
  const navigate = useNavigate();
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clients, setClients] = useState([]);
  const [equipment, setEquipment] = useState("");
  const [vin, setVin] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("средний");
  const [status, setStatus] = useState("В обработке");
  const [date, setDate] = useState("");
  const [rawFiles, setRawFiles] = useState([]);
  const [touched, setTouched] = useState({});
  const [fileInputKey, setFileInputKey] = useState(Date.now());

  useEffect(() => {
    const now = new Date();
    setDate(now.toLocaleDateString("ru-RU"));
  }, []);

  useEffect(() => {
  const fetchClients = async () => {
    try {
      const res = await API.get("/clients");
      setClients(res.data);
    } catch (err) {
      console.error("Ошибка при загрузке клиентов", err);
    }
  };
  fetchClients();
}, []);


  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (clientName || clientPhone || equipment || vin || description || rawFiles) {
        e.preventDefault();
        e.returnValue = "";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [clientName || clientPhone, equipment, vin, description, rawFiles]);

  const isFieldEmpty = (field) => !field.trim();
  const isVinValid = (vin) => vin.length === 17;

  const handleCreate = async (redirectAfter = false) => {
    setTouched({
      clientName: true,
      clientPhone: true,
      equipment: true,
      vin: true,
    });

    if (
      isFieldEmpty(clientName) ||
      isFieldEmpty(clientPhone) ||
      isFieldEmpty(equipment) ||
      isFieldEmpty(vin) ||
      !isVinValid(vin)
    ) {
      alert("Пожалуйста, заполните все поля корректно");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("client_name", clientName);
      formData.append("client_phone", clientPhone);
      formData.append("equipment", equipment);
      formData.append("vin", vin);
      formData.append("description", description);
      formData.append("priority", priority);
      formData.append("status", status);
      rawFiles.forEach((file) => formData.append("raw_files", file));

      console.log("client_phone:", clientPhone); // должна быть строка

      const response = await API.post("/tickets", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      
      navigate(`/ticket/${response.data.ticket_id}`);
      if (redirectAfter) {
        navigate("/dashboard");
      } else {
        setClientName("");
        setClientPhone("");
        setEquipment("");
        setVin("");
        setDescription("");
        setPriority("средний");
        setStatus("В обработке");
        setRawFiles([]);
        setTouched({});
        setFileInputKey(Date.now());
      }
    } catch (err) {
      console.error(err);
      alert("Ошибка при создании заявки");
    }
  };
  
  const inputStyle = (field, validator = () => true) =>
    touched[field] && (isFieldEmpty(eval(field)) || !validator(eval(field)))
      ? { border: "1px solid red" }
      : {};

      return (
        <Layout>
          <h2>Создание заявки</h2>
          <p>
            Дата заявки: <strong>{date}</strong>
          </p>
          <form style={{ maxWidth: "500px" }}>
            <div>
              <label>Клиент* </label>
              <input
                list="clients"
                value={clientName}
                onChange={(e) => {
                  const val = e.target.value;
                  setClientName(val);
                  const existing = clients.find((c) => c.name === val);
                  if (existing) {
                    setClientPhone(existing.phone || "");
                  } else {
                    setClientPhone("");
                  }
                }}
                onBlur={() => setTouched((t) => ({ ...t, clientName: true }))}
                required
                placeholder="ООО Ромашка..."
                style={inputStyle("clientName")}
              />
              <datalist id="clients">
                {clients.map((c) => (
                  <option key={c.id} value={c.name} />
                ))}
              </datalist>
            </div>

            {!clients.find((c) => c.name === clientName) && (
              <div>
                <label>Телефон клиента* </label>
                <IMaskInput
                  mask="+7 (000) 000-00-00"
                  value={clientPhone}
                  onBlur={() => setTouched((prev) => ({ ...prev, clientPhone: true }))}
                  onAccept={(val) => setClientPhone(val)}
                  placeholder="+7 (___) ___-__-__"
                  required
                  style={inputStyle("clientPhone")}
                />
              </div>
            )}

            <div>
              <label>Название спецтехники* </label>
              <input
                value={equipment}
                onChange={(e) => setEquipment(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, equipment: true }))}
                required
                placeholder="CAT..."
                style={inputStyle("equipment")}
              />
            </div>
            <div>
              <label>VIN* </label>
              <input
                value={vin}
                onChange={(e) => setVin(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, vin: true }))}
                required
                placeholder="123ABC..."
                maxLength={17}
                style={inputStyle("vin", isVinValid)}
              />
            </div>
            <div>
              <label>Описание заявки </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                // onBlur={() => setTouched((t) => ({ ...t, description: true }))}
                style={inputStyle("description")}
                placeholder="Комментарии..."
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
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="В обработке">В обработке</option>
                <option value="Оформлено">Оформлено</option>
                <option value="В поиске">В поиске</option>
                <option value="Отменен">Отменен</option>
                <option value="Ожидает оплаты">Ожидает оплаты</option>
                <option value="В сборке">В сборке</option>
                <option value="Готов к выдаче">Готов к выдаче</option>
                <option value="Выдан">Выдан</option>
              </select>
            </div>

            <div style={{ marginTop: "1rem" }}>
              <label>Вложения:</label>
              <input
                key={fileInputKey}
                type="file"
                accept="image/*,application/pdf"
                multiple
                onChange={(e) => setRawFiles(Array.from(e.target.files))}
              />
            </div>
            {rawFiles.length > 0 && (
              <ul style={{ marginTop: "0.5rem" }}>
                {rawFiles.map((file, index) => (
                  <li key={index} style={{ color: "green" }}>
                    {file.name}
                  </li>
                ))}
              </ul>
            )}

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
    