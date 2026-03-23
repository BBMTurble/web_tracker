import { useEffect, useState } from "react";
import { API } from "../api";

function SupplierEmailModal({ isOpen, onClose }) {
  const [emails, setEmails] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchEmails = async () => {
    try {
      const res = await API.get("/suppliers/");
      setEmails(res.data);
    } catch {
      alert("Ошибка при загрузке поставщиков");
    }
  };

  useEffect(() => {
    if (isOpen) fetchEmails();
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: "10%",
        left: "20%",
        width: "60%",
        background: "white",
        border: "1px solid #ccc",
        padding: "1rem",
        zIndex: 1000,
      }}
    >
      <h3>Справочник поставщиков</h3>

      <input
        type="text"
        placeholder="Поиск..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{ marginBottom: "1rem", width: "100%" }}
      />

      <table border="1" cellPadding="8" cellSpacing="0" width="100%">
        <thead>
          <tr>
            <th>Название</th>
            <th>Email</th>
            <th>ИНН</th>
          </tr>
        </thead>
        <tbody>
          {emails
            .filter(
              (s) =>
                s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (s.email && s.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (s.inn && s.inn.includes(searchTerm))
            )
            .map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>{s.email}</td>
                <td>{s.inn}</td>
              </tr>
            ))}
        </tbody>
      </table>

      <button style={{ marginTop: "1rem" }} onClick={onClose}>
        Закрыть
      </button>
    </div>
  );
}

export default SupplierEmailModal;
