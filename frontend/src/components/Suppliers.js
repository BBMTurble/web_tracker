import { useEffect, useState } from "react";
import Layout from "./Layout";
import { API } from "../api";

function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [newSupplier, setNewSupplier] = useState({ name: "", email: "", inn: "" });
  const isValidEmail = (email) => /^[\w.%+-]+@[\w.-]+\.[A-Za-z]{2,}$/.test(email);


  const fetchSuppliers = async () => {
    try {
      const res = await API.get("/suppliers/");
      setSuppliers(res.data);
    } catch {
      alert("Ошибка при загрузке поставщиков");
    }
  };

  const handleAddSupplier = async () => {
    if (!newSupplier.name.trim() || !newSupplier.email.trim() || !newSupplier.inn.trim()) {
      alert("Заполните все поля");
      return;
    }

    if (!isValidEmail(newSupplier.email)) {
    alert("Введите корректный email");
    return;
  }

    try {
      await API.post("/suppliers/", newSupplier);
      setNewSupplier({ name: "", email: "", inn: "" });
      fetchSuppliers();
    } catch {
      alert("Ошибка при добавлении поставщика");
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  return (
    <Layout>
      <h2>Справочник поставщиков</h2>

      <div style={{ marginBottom: "1rem" }}>
        <input
          type="text"
          placeholder="Поиск..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ width: "100%", padding: "0.5rem", marginBottom: "1rem" }}
        />
      </div>

      <table border="1" cellPadding="8" cellSpacing="0">
        <thead>
          <tr>
            <th>Название</th>
            <th>Email</th>
            <th>ИНН</th>
          </tr>
        </thead>
        <tbody>
          {suppliers
            .filter(
              (s) =>
                s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                s.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                s.inn.includes(searchTerm)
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

      <h3 style={{ marginTop: "2rem" }}>Добавить нового поставщика</h3>
      <div style={{ display: "flex", gap: "1rem", marginTop: "0.5rem" }}>
        <input
          placeholder="Название"
          value={newSupplier.name}
          onChange={(e) =>
            setNewSupplier((prev) => ({ ...prev, name: e.target.value }))
          }
        />
        <input
          placeholder="Email"
          value={newSupplier.email}
          onChange={(e) =>
            setNewSupplier((prev) => ({ ...prev, email: e.target.value }))
          }
        />
        <input
          placeholder="ИНН"
          value={newSupplier.inn}
          maxLength={10}
          onChange={(e) => {
            const value = e.target.value;
            if (/^\d*$/.test(value)) {
              setNewSupplier((prev) => ({ ...prev, inn: value }));
            }
          }}
        />
        <button onClick={handleAddSupplier}>Добавить</button>
      </div>
    </Layout>
  );
}

export default Suppliers;
