import { useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Layout from "./Layout";
import { API, baseURL } from "../api";
import SupplierEmailModal from "./SupplierEmailModal";
import { IMaskInput } from "react-imask";

function ViewTicket() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isDirty, setIsDirty] = useState(false);
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clients, setClients] = useState([]);
  const [equipment, setEquipment] = useState("");
  const [vin, setVin] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("средний");
  const [status, setStatus] = useState("В обработке");
  const [newFormalFile, setNewFormalFile] = useState(null);
  const rawFilesInputRef = useRef(null);
  const formalFileRef = useRef(null);
  const confirmFileRef = useRef(null);
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [touched, setTouched] = useState({});
  const [showImageModal, setShowImageModal] = useState(null);
  const [deleteFormalFile, setDeleteFormalFile] = useState(false);
  const [allIds, setAllIds] = useState([]);
  const [newRawFiles, setNewRawFiles] = useState([]);
  const [activeTab, setActiveTab] = useState("main");
  const [parts, setParts] = useState([]);
  const [deliveryChecked, setDeliveryChecked] = useState(false);
  const [editableParts, setEditableParts] = useState([]);
  const [newConfirmFiles, setNewConfirmFiles] = useState([]);
  const [supplierOptions, setSupplierOptions] = useState([]);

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

  const safeNavigate = (to) => {
    if (isDirty) {
      const confirmLeave = window.confirm(
        "У вас есть несохранённые изменения. Покинуть страницу?"
      );
      if (!confirmLeave) return;
    }
    navigate(to);
  };

  useEffect(() => {
    const fetchTicket = async () => {
      try {
        const response = await API.get(`/tickets/${id}`);
        setTicket(response.data);
        setClientName(response.data.client?.name || "");
        setClientPhone(response.data.client?.phone || "");
        setEquipment(response.data.equipment);
        setVin(response.data.vin);
        setDescription(response.data.description);
        setPriority(response.data.priority);
        setStatus(response.data.status);
        setParts(
          (response.data.spare_parts || []).sort(
            (a, b) => a.line_number - b.line_number
          )
        );
        // Синхронизация editableParts с supplierOptions
        const updatedEditableParts = (response.data.spare_parts || [])
          .sort((a, b) => a.line_number - b.line_number)
          .map((part) => {
            const supplier = supplierOptions.find(s => s.id === part.supplier_id);
            return {
              ...part,
              supplier_id: part.supplier_id || null,
              supplier_name: supplier ? supplier.name : part.supplier || "",
              estimated_date: part.estimated_date || "",
              delivered: part.delivered || false,
            };
          });
        setEditableParts(updatedEditableParts);
        setDeliveryChecked(response.data.delivery_required);
        setDeleteFormalFile(false);
        setNewFormalFile(null);
        if (formalFileRef.current) formalFileRef.current.value = "";
        if (confirmFileRef.current) confirmFileRef.current.value = "";
        setIsDirty(false);
      } catch (err) {
        console.error(err);
        setError("Ошибка при загрузке заявки");
      }
    };
    fetchTicket();
  }, [id, supplierOptions]); // Добавили supplierOptions как зависимость

  useEffect(() => {
    const fetchSuppliers = async () => {
      try {
        const res = await API.get("/suppliers/");
        setSupplierOptions(res.data);
      } catch (err) {
        console.error("Ошибка при загрузке поставщиков", err);
      }
    };
    fetchSuppliers();
  }, []);

  useEffect(() => {
    const fetchIds = async () => {
      try {
        const res = await API.get("/tickets");
        const sortedIds = res.data.map((t) => t.id).sort((a, b) => a - b);
        setAllIds(sortedIds);
      } catch (err) {
        console.error("Ошибка при загрузке ID заявок", err);
      }
    };
    fetchIds();
  }, []);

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
  }, [
    clientName,
    clientPhone,
    equipment,
    vin,
    description,
    priority,
    status,
    newFormalFile,
  ]);

  const resetFiles = () => {
    setNewRawFiles([]);
    setNewFormalFile(null);
    setNewConfirmFiles([]);
    if (rawFilesInputRef.current) rawFilesInputRef.current.value = "";
    if (formalFileRef.current) formalFileRef.current.value = "";
    if (confirmFileRef.current) confirmFileRef.current.value = "";
  };

  const handleDeleteAttachment = async (attachmentId) => {
    if (!window.confirm("Удалить вложение?")) return;

    try {
      await API.delete(`/tickets/attachments/${attachmentId}`);
      const updated = await API.get(`/tickets/${id}`);
      setTicket(updated.data);
    } catch (err) {
      console.error(err);
      alert("Ошибка при удалении вложения");
    }
  };

  const handleSaveChanges = async () => {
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
      isInvalidVin(vin)
    ) {
      alert("Заполните все обязательные поля корректно");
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

      if (deleteFormalFile) {
        await API.delete(`/tickets/${id}/files/formal`);
      }

      newRawFiles.forEach((file) => {
        formData.append("raw_files", file);
      });

      newConfirmFiles.forEach((file) => {
        formData.append("confirm_files", file);
      });

      if (newFormalFile) formData.append("formal_file", newFormalFile);

      formData.append("delivery_required", deliveryChecked);
      formData.append(
        "parts",
        JSON.stringify(
          editableParts.map((part) => ({
            ...part,
            supplier: part.supplier_id,
          }))
        )
      );

      await API.put(`/tickets/${id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      resetFiles();
      const updated = await API.get(`/tickets/${id}`);
      setTicket(updated.data);
      setParts(updated.data.spare_parts || []);
      // Синхронизация editableParts с supplierOptions после сохранения
      const syncedEditableParts = (updated.data.spare_parts || [])
        .sort((a, b) => a.line_number - b.line_number)
        .map((part) => {
          const supplier = supplierOptions.find(s => s.id === part.supplier_id);
          return {
            ...part,
            supplier_id: part.supplier_id || null,
            supplier_name: supplier ? supplier.name : part.supplier || "",
            estimated_date: part.estimated_date || "",
            delivered: part.delivered || false,
          };
        });
      setEditableParts(syncedEditableParts);

      setIsDirty(false);
    } catch (err) {
      console.error(err);
      alert("Ошибка при сохранении изменений");
    }
  };

  const handleDeleteFile = (type) => {
    const confirm = window.confirm(
      "Удалить файл? Изменения вступят в силу после сохранения."
    );
    if (!confirm) return;

    if (type === "formal") setDeleteFormalFile(true);
    setIsDirty(true);
  };

  const handleSaveAndExit = async () => {
    await handleSaveChanges();
    navigate("/dashboard");
  };

  const handleBlur = (name) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const isFieldEmpty = (value) => !value.trim();
  const isInvalidVin = (value) => value.length !== 17;

  const inputStyle = (field, validator = () => true) =>
    touched[field] && (isFieldEmpty(eval(field)) || !validator(eval(field)))
      ? { border: "1px solid red" }
      : {};

  if (error)
    return (
      <Layout>
        <p style={{ color: "red" }}>{error}</p>
      </Layout>
    );
  if (!ticket)
    return (
      <Layout>
        <p>Загрузка...</p>
      </Layout>
    );

  return (
    <Layout isDirty={isDirty}>
      <div style={{ marginBottom: "1rem" }}>
        <button
          onClick={() => setActiveTab("main")}
          style={{
            backgroundColor: activeTab === "main" ? "#81c784" : "#dcedc8",
            marginRight: "1rem",
            color: activeTab === "main" ? "#fff" : "#333",
          }}
        >
          Основная
        </button>
        <button
          onClick={() => setActiveTab("parts")}
          style={{
            backgroundColor: activeTab === "parts" ? "#81c784" : "#dcedc8",
            color: activeTab === "parts" ? "#fff" : "#333",
          }}
        >
          Заказ запчастей
        </button>
      </div>
      {activeTab === "main" && (
        <>
          <h2>Редактирование заявки №{ticket.id}</h2>
          <p>
            Дата заявки: <strong>{ticket.created_at.split(" ")[0]}</strong>
          </p>
          <div style={{ marginBottom: "1rem" }}>
            <button
              style={{ backgroundColor: "#81c784", color: "white" }}
              disabled={allIds.indexOf(Number(id)) <= 0}
              onClick={() => {
                const currentIndex = allIds.indexOf(Number(id));
                const prevId = allIds[currentIndex - 1];
                if (prevId) safeNavigate(`/ticket/${prevId}`);
              }}
            >
              ⬅ Предыдущая
            </button>

            <button
              disabled={allIds.indexOf(Number(id)) === allIds.length - 1}
              onClick={() => {
                const currentIndex = allIds.indexOf(Number(id));
                const nextId = allIds[currentIndex + 1];
                if (nextId) safeNavigate(`/ticket/${nextId}`);
              }}
              style={{
                marginLeft: "1rem",
                backgroundColor: "#81c784",
                color: "white",
              }}
            >
              Следующая ➡
            </button>
          </div>
          <div className="form-grid">
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.2rem",
              }}
            >
              <label>Клиент:</label>
              <input
                list="clients"
                value={clientName}
                onChange={(e) => {
                  setClientName(e.target.value);
                  const matched = clients.find(
                    (c) => c.name === e.target.value
                  );
                  if (matched) {
                    setClientPhone(matched.phone);
                  }
                  setIsDirty(true);
                }}
                onBlur={() => handleBlur("client")}
                style={
                  touched.clientName && !clientName.trim()
                    ? { border: "1px solid red" }
                    : {}
                }
              />
              <datalist id="clients">
                {clients.map((c) => (
                  <option key={c.id} value={c.name} />
                ))}
              </datalist>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.2rem",
              }}
            >
              <label>Телефон клиента:</label>
              <IMaskInput
                mask="+7 (000) 000-00-00"
                value={clientPhone}
                onAccept={(val) => setClientPhone(val)}
                placeholder="+7 (___) ___-__-__"
                required
                style={inputStyle("clientPhone")}
              />
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.2rem",
              }}
            >
              <label>Название спецтехники:</label>
              <input
                value={equipment}
                onChange={(e) => {
                  setEquipment(e.target.value);
                  setIsDirty(true);
                }}
                onBlur={() => handleBlur("equipment")}
                style={
                  touched.equipment && isFieldEmpty(equipment)
                    ? { border: "1px solid red" }
                    : {}
                }
              />
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.2rem",
              }}
            >
              <label>VIN:</label>
              <input
                value={vin}
                maxLength={17}
                onChange={(e) => {
                  setVin(e.target.value);
                  setIsDirty(true);
                }}
                onBlur={() => handleBlur("vin")}
                style={
                  touched.vin && isInvalidVin(vin)
                    ? { border: "1px solid red" }
                    : {}
                }
              />
            </div>
            <div
              style={{
                gridColumn: "span 2",
                display: "flex",
                flexDirection: "column",
                gap: "0.2rem",
              }}
            >
              <label>Описание:</label>
              <textarea
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setIsDirty(true);
                }}
                rows="4"
              ></textarea>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.2rem",
              }}
            >
              <label>Приоритет:</label>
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
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.2rem",
              }}
            >
              <label>Статус:</label>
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
                <option value="Ожидает оплаты">Ожидает оплаты</option>
                <option value="В сборке">В сборке</option>
                <option value="Готов к выдаче">Готов к выдаче</option>
                <option value="Выдан">Выдан</option>
              </select>
            </div>
          </div>
          <div style={{ marginTop: "1rem" }}>
            <h4>Вложения:</h4>
            {ticket.attachments?.length > 0 ? (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
                {ticket.attachments.map((file) => (
                  <div key={file.id} style={{ textAlign: "center" }}>
                    <img
                      src={`${baseURL}/${file.filepath}`}
                      alt={file.filename}
                      style={{
                        width: "100px",
                        height: "100px",
                        objectFit: "cover",
                        border: "1px solid #ccc",
                        cursor: "pointer",
                      }}
                      onClick={() => setShowImageModal(file.filepath)}
                      onError={(e) => console.error("Ошибка загрузки изображения:", e)}
                    />
                    <button
                      onClick={() => handleDeleteAttachment(file.id)}
                      style={{
                        backgroundColor: "#e57373",
                        color: "white",
                        marginTop: "0.5rem",
                      }}
                    >
                      ✗
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ fontStyle: "italic", color: "#999" }}>
                Файлы не загружены
              </p>
            )}
          </div>
          <div>
            <label>Загрузить дополнительные файлы:</label>
            <input
              type="file"
              accept="image/*,application/pdf"
              multiple
              ref={rawFilesInputRef}
              onChange={(e) => {
                setNewRawFiles(Array.from(e.target.files));
                setIsDirty(true);
              }}
            />
            {newRawFiles.length > 0 && (
              <p style={{ color: "green" }}>
                Выбрано файлов: {newRawFiles.map((f) => f.name).join(", ")}
              </p>
            )}
          </div>

          {showImageModal && (
            <div
              style={{
                position: "fixed",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: "rgba(0, 0, 0, 0.7)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 1000,
              }}
              onClick={() => setShowImageModal(null)}
            >
              <img
                src={`${baseURL}/${showImageModal}`}
                alt="Просмотр"
                style={{
                  maxHeight: "80%",
                  maxWidth: "80%",
                  border: "2px solid white",
                }}
                onError={(e) => console.error("Ошибка загрузки изображения в модальном окне:", e)}
              />
            </div>
          )}

          <div style={{ marginTop: "1rem" }}>
            <h4>Формализованная заявка:</h4>
            {ticket.formal_file_path && !deleteFormalFile ? (
              <>
                <button
                  onClick={() => {
                    window.removeEventListener("beforeunload", handleBeforeUnload);
                    window.open(`${baseURL}/${ticket.formal_file_path}`, "_blank");
                    setTimeout(() => {
                      window.addEventListener("beforeunload", handleBeforeUnload);
                    }, 1000);
                  }}
                >
                  Скачать формализованную заявку
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteFile("formal")}
                  style={{
                    marginLeft: "1rem",
                    backgroundColor: "#e57373",
                    color: "white",
                  }}
                >
                  Удалить файл
                </button>
              </>
            ) : (
              <p style={{ fontStyle: "italic", color: "#999" }}>
                Файл не загружен
              </p>
            )}

            <div>
              <label>
                {ticket.formal_file_path && !deleteFormalFile
                  ? "Заменить файл:"
                  : "Загрузить файл:"}
              </label>
              <input
                type="file"
                accept=".xlsx"
                ref={formalFileRef}
                onChange={(e) => {
                  if (e.target.files.length > 0) {
                    setNewFormalFile(e.target.files[0]);
                    setDeleteFormalFile(false);
                    setStatus("Оформлено");
                    setIsDirty(true);

                    setTicket((prev) => ({
                      ...prev,
                      formal_file_path: null,
                    }));
                  }
                }}
              />
              {newFormalFile && (
                <p style={{ color: "green" }}>
                  Выбран файл: {newFormalFile.name}
                </p>
              )}
            </div>
          </div>

          <div style={{ marginTop: "1rem" }}>
            <h4>Подтверждающие документы:</h4>
            <input
              type="file"
              multiple
              accept=".pdf,.doc,.docx,.xls,.xlsx"
              ref={confirmFileRef}
              onChange={(e) => {
                setNewConfirmFiles(Array.from(e.target.files));
                setIsDirty(true);
              }}
            />
            {newConfirmFiles.length > 0 && (
              <p style={{ color: "green" }}>
                Выбрано файлов: {newConfirmFiles.map((f) => f.name).join(", ")}
              </p>
            )}
            {ticket.confirm_attachments?.length > 0 ? (
              <ul>
                {ticket.confirm_attachments.map((file) => (
                  <li key={file.id} style={{ marginBottom: "0.5rem" }}>
                    <a
                      href={`${baseURL}/${file.filepath}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onError={(e) => console.error("Ошибка загрузки файла:", e)}
                    >
                      {file.filename}
                    </a>
                    <button
                      onClick={async () => {
                        if (!window.confirm("Удалить подтверждающий документ?"))
                          return;
                        try {
                          await API.delete(`/tickets/attachments/${file.id}`);
                          const updated = await API.get(`/tickets/${id}`);
                          setTicket(updated.data);
                        } catch (err) {
                          console.error(err);
                          alert("Ошибка при удалении файла");
                        }
                      }}
                      style={{
                        marginLeft: "1rem",
                        backgroundColor: "#e57373",
                        color: "white",
                        border: "none",
                        cursor: "pointer",
                      }}
                    >
                      ✖
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ fontStyle: "italic", color: "#999" }}>
                Подтверждающие документы не загружены
              </p>
            )}
          </div>

          <div style={{ marginTop: "2rem" }}>
            <h3>Дополнительные действия:</h3>
            <div>
              <div className="button-pair-container">
                <button
                  onClick={async () => {
                    try {
                      if (!ticket.formal_file_path) {
                        alert("Нет формализованной заявки");
                        return;
                      }

                      const fileName = ticket.formal_file_path.split("/").pop();
                      const res = await fetch(`${baseURL}/${ticket.formal_file_path}`);
                      const blob = await res.blob();

                      const formData = new FormData();
                      formData.append("file", blob, fileName);

                      const externalApiUrl = "https://127.0.0.1:9000/analyze";
                      const result = await fetch(externalApiUrl, {
                        method: "POST",
                        body: formData,
                      });

                      const data = await result.json();
                      alert("Поиск завершён.");
                    } catch (err) {
                      console.error(err);
                      alert("Ошибка при отправке файла в внешнее приложение");
                    }
                  }}
                >
                  Поиск на складе
                </button>
                <button onClick={() => alert("Скачать результаты (склад)")}>
                  Скачать
                </button>
              </div>
              <div className="button-pair-container">
                <button onClick={() => alert("Быстрый поиск...")}>
                  Быстрый поиск
                </button>
                <button onClick={() => alert("Скачать результаты (быстрый)")}>
                  Скачать
                </button>
              </div>
              <div className="button-pair-container">
                <button onClick={() => alert("Поиск в интернет-магазинах...")}>
                  Поиск в интернет-магазинах
                </button>
                <button onClick={() => alert("Скачать результаты (интернет)")}>
                  Скачать
                </button>
              </div>
              <div className="button-pair-container">
                <button onClick={() => alert("Отправка заявки...")}>
                  Отправить заявку
                </button>
                <button onClick={() => setEmailModalOpen(true)}>
                  Список почт
                </button>
              </div>
              <div className="button-pair-container">
                <button
                  onClick={() => {
                    if (
                      window.confirm(
                        "Вы уверены, что хотите отменить эту заявку?"
                      )
                    ) {
                      setStatus("Отменен");
                      setIsDirty(true);
                    }
                  }}
                  style={{ backgroundColor: "#e57373", color: "white" }}
                >
                  Отменить заявку
                </button>
                <div style={{ width: "0" }}></div>
              </div>
            </div>
          </div>

          <div style={{ marginTop: "2rem" }}>
            <button onClick={handleSaveChanges}>Сохранить изменения</button>
            <button onClick={handleSaveAndExit} style={{ marginLeft: "1rem" }}>
              Сохранить и выйти
            </button>
            <button
              onClick={() => safeNavigate("/dashboard")}
              style={{ marginLeft: "1rem" }}
            >
              Назад
            </button>
            <button
              onClick={async () => {
                const confirm = window.confirm("Удалить эту заявку?");
                if (!confirm) return;
                try {
                  await API.delete(`/tickets/${ticket.id}`);
                  alert("Заявка удалена");
                  navigate("/dashboard");
                } catch (err) {
                  console.error(err);
                  alert("Ошибка при удалении заявки");
                }
              }}
              style={{
                backgroundColor: "#e57373",
                color: "white",
                marginLeft: "1rem",
              }}
            >
              Удалить заявку
            </button>
          </div>
          <SupplierEmailModal
            isOpen={emailModalOpen}
            onClose={() => setEmailModalOpen(false)}
          />
        </>
      )}
      {activeTab === "parts" && (
        <>
          <div>
            <h3>Таблица запчастей</h3>
            <div
              style={{
                marginBottom: "1rem",
                display: "flex",
                alignItems: "center",
                gap: "1rem",
              }}
            >
              <button
                onClick={() => {
                  const allDelivered = parts.every((p) => p.delivered);
                  if (allDelivered) {
                    setStatus("Готов к выдаче");
                    setIsDirty(true);
                  } else {
                    alert("Не все позиции доставлены");
                  }
                }}
                style={{ backgroundColor: "#81c784" }}
              >
                Все пришли
              </button>
              <label className="checkbox-label">
                Отправка доставкой
                <input
                  type="checkbox"
                  checked={deliveryChecked}
                  onChange={(e) => {
                    setDeliveryChecked(e.target.checked);
                    setIsDirty(true);
                  }}
                />
              </label>
            </div>

            <table border="1" cellPadding="8" cellSpacing="0">
              <thead>
                <tr>
                  <th>№</th>
                  <th>Название</th>
                  <th>Артикул</th>
                  <th>Шт.</th>
                  <th>Поставщик</th>
                  <th>Примерные сроки</th>
                  <th>Доставлено</th>
                </tr>
              </thead>
              <tbody>
                {editableParts.length === 0 ? (
                  <tr>
                    <td
                      colSpan="7"
                      style={{ textAlign: "center", fontStyle: "italic" }}
                    >
                      Пока нет данных
                    </td>
                  </tr>
                ) : (
                  editableParts.map((row, index) => (
                    <tr key={row.id || index}>
                      <td>{row.line_number}</td>
                      <td>{row.name}</td>
                      <td>{row.article}</td>
                      <td>{row.quantity}</td>
                      <td>
                        <input
                          list="suppliers"
                          value={row.supplier_name}
                          onChange={(e) => {
                            const selected = supplierOptions.find(
                              (s) => s.name === e.target.value
                            );
                            const newParts = [...editableParts];
                            newParts[index].supplier_id = selected?.id || null;
                            newParts[index].supplier_name = e.target.value;
                            setEditableParts(newParts);
                            setIsDirty(true);
                          }}
                        />
                        <datalist id="suppliers">
                          {supplierOptions.map((s) => (
                            <option key={s.id} value={s.name} />
                          ))}
                        </datalist>
                      </td>
                      <td>
                        <input
                          type="date"
                          value={row.estimated_date}
                          onChange={(e) => {
                            const newParts = [...editableParts];
                            newParts[index].estimated_date = e.target.value;
                            setEditableParts(newParts);
                            setIsDirty(true);
                          }}
                        />
                      </td>
                      <td>
                        <input
                          type="checkbox"
                          checked={row.delivered}
                          onChange={(e) => {
                            const newParts = [...editableParts];
                            newParts[index].delivered = e.target.checked;
                            setEditableParts(newParts);
                            setIsDirty(true);
                          }}
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            <button style={{ marginTop: "1rem" }} onClick={handleSaveChanges}>
              Сохранить изменения
            </button>
          </div>
        </>
      )}
    </Layout>
  );
}

export default ViewTicket;