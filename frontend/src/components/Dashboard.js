import { useEffect, useState } from "react";
import API from "../api";
import Layout from "./Layout";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const [tickets, setTickets] = useState([]);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState([]);
  const [selectedAll, setSelectedAll] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingField, setEditingField] = useState("");
  const [editValue, setEditValue] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [columnFilters, setColumnFilters] = useState({});
  const [sortField, setSortField] = useState("id");
  const [sortDirection, setSortDirection] = useState("asc");
  const [filterMenuOpen, setFilterMenuOpen] = useState(null);
  const [anchorPoint, setAnchorPoint] = useState({ x: 0, y: 0 });
  const navigate = useNavigate();

  const columns = [
    { key: "id", label: "ID", editable: false },
    { key: "equipment", label: "Название", editable: true },
    { key: "client", label: "Клиент", editable: true },
    {
      key: "priority",
      label: "Приоритет",
      options: ["низкий", "средний", "высокий"],
      editable: true
    },
    {
      key: "status",
      label: "Статус",
      options: [
        "В обработке",
        "Оформлено",
        "В поиске",
        "Отменен",
        "Не оплачен",
        "В сборке",
        "Готов к выдаче",
        "Выдан",
      ],
      editable: true
    },
    { key: "created_at", label: "Дата", type: "date", editable: false },
    { key: "created_by", label: "Кем создано", editable: false },
  ];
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

  useEffect(() => {
    const closeMenu = () => setFilterMenuOpen(null);
    document.addEventListener("click", closeMenu);
    return () => document.removeEventListener("click", closeMenu);
  }, []);

  const saveEdit = async (ticketId) => {
    if (!editingField || editingId === null) return;
  
    try {
      const formData = new FormData();
      formData.append(editingField, editValue);
  
      await API.put(`/tickets/${ticketId}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
  
      const updated = await API.get("/tickets");
      setTickets(updated.data);
    } catch (err) {
      console.error("Ошибка при сохранении:", err);
      alert("Ошибка при сохранении");
    } finally {
      setEditingId(null);
      setEditingField("");
      setEditValue("");
    }
  };
  
  
  
  

  const toggleSelected = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const deleteTicket = async (id) => {
    if (!window.confirm("Удалить заявку?")) return;
    await API.delete(`/tickets/${id}`);
    fetchTickets();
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
    setSelectedAll(selected.length > 0 && selected.length === tickets.length);
  }, [selected, tickets]);

  const filteredTickets = tickets
    .filter((t) =>
      `${t.id} ${t.client} ${t.equipment}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    )
    .filter((ticket) =>
      Object.entries(columnFilters).every(([key, val]) => {
        if (!val) return true;
        if (columns.find((col) => col.key === key)?.type === "date") {
          const [start, end] = val;
          const date = new Date(ticket[key]);
          return (
            (!start || date >= new Date(start)) &&
            (!end || date <= new Date(end))
          );
        }
        return String(ticket[key]).toLowerCase().includes(val.toLowerCase());
      })
    )
    .sort((a, b) => {
      if (!sortField) return 0;
      const fieldA = a[sortField];
      const fieldB = b[sortField];
      if (fieldA < fieldB) return sortDirection === "asc" ? -1 : 1;
      if (fieldA > fieldB) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  return (
    <Layout>
      <div style={{ padding: "2rem" }}>
        <h2>Список заявок</h2>

        {error && <p style={{ color: "red" }}>{error}</p>}

        <div style={{ marginBottom: "1rem" }}>
          <input
            type="text"
            placeholder="Поиск..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ marginRight: "1rem" }}
          />
          <button onClick={() => navigate("/create")}>➕ Создать заявку</button>
        </div>

        {selected.length > 0 && (
          <button onClick={deleteSelected} style={{ marginBottom: "1rem" }}>
            Удалить выбранные ({selected.length})
          </button>
        )}

        <table border="1" cellPadding="8" cellSpacing="0">
          <thead>
            <tr>
              <th>
                <input
                  type="checkbox"
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setSelected(checked ? tickets.map((t) => t.id) : []);
                  }}
                  checked={selectedAll}
                />
              </th>
              {columns.map((col) => (
                <th
                  key={col.key}
                  onClick={(e) => {
                    e.stopPropagation();
                    setAnchorPoint({ x: e.clientX, y: e.clientY });
                    setFilterMenuOpen(
                      filterMenuOpen === col.key ? null : col.key
                    );
                  }}
                  style={{ cursor: "pointer" }}
                >
                  {col.label} {columnFilters[col.key] ? "🔍" : "▼"}
                </th>
              ))}
              <th>Удалить</th>
            </tr>
          </thead>

          <tbody>
            {filteredTickets.map((ticket) => (
              <tr key={ticket.id}>
                <td>
                  <input
                    type="checkbox"
                    checked={selected.includes(ticket.id)}
                    onChange={() => toggleSelected(ticket.id)}
                  />
                </td>
                {columns.map((col) => (
                  <td
                    key={col.key}
                    onDoubleClick={() => {
                      if (col.editable === false) return;
                      setEditingId(ticket.id);
                      setEditingField(col.key);
                      setEditValue(ticket[col.key]);
                    }}
                    style={
                      col.key === "equipment"
                        ? { color: "blue", cursor: "pointer" }
                        : {}
                    }
                    onClick={
                      col.key === "equipment"
                        ? () =>
                            setTimeout(() => {
                              navigate(`/ticket/${ticket.id}`);
                            }, 200)
                        : undefined
                    }
                  >
                    {editingId === ticket.id && editingField === col.key ? (
                      col.options ? (
                        <select
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onBlur={() => saveEdit(ticket.id)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") saveEdit(ticket.id);
                            else if (e.key === "Escape") {
                              setEditingId(null);
                              setEditingField("");
                              setEditValue("");
                            }
                          }}
                          autoFocus
                        >
                          {col.options.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          value={editValue}
                          onChange={(e) => {
                            setEditValue(e.target.value);
                          }}
                          onBlur={() => {
                            saveEdit(ticket.id);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              saveEdit(ticket.id);
                            }
                            else if (e.key === "Escape") {
                              setEditingId(null);
                              setEditingField("");
                              setEditValue("");
                            }
                          }}
                          autoFocus
                        />
                      )
                    ) : (
                      ticket[col.key]
                    )}
                  </td>
                ))}
                <td>
                  <button onClick={() => deleteTicket(ticket.id)}>✖️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Меню фильтра/сортировки */}
        {filterMenuOpen && (
          <div
            style={{
              position: "absolute",
              top: anchorPoint.y,
              left: anchorPoint.x,
              background: "white",
              border: "1px solid #ccc",
              padding: "1rem",
              zIndex: 1000,
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
              minWidth: "200px",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <strong>Сортировка:</strong>
            <select
              value={sortField === filterMenuOpen ? sortDirection : ""}
              onChange={(e) => {
                setSortField(filterMenuOpen);
                setSortDirection(e.target.value);
              }}
            >
              <option value="">-</option>
              <option value="asc">А-Я</option>
              <option value="desc">Я-А</option>
            </select>

            <div style={{ marginTop: "1rem" }}>
              <strong>Фильтр:</strong>
              {columns.find((col) => col.key === filterMenuOpen)?.options ? (
                <select
                  value={columnFilters[filterMenuOpen] || ""}
                  onChange={(e) =>
                    setColumnFilters((prev) => ({
                      ...prev,
                      [filterMenuOpen]: e.target.value,
                    }))
                  }
                >
                  <option value="">Все</option>
                  {columns
                    .find((col) => col.key === filterMenuOpen)
                    .options.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                </select>
              ) : filterMenuOpen === "created_at" ? (
                <>
                  <div>
                    <label>От:</label>
                    <input
                      type="date"
                      value={columnFilters[filterMenuOpen]?.[0] || ""}
                      onChange={(e) =>
                        setColumnFilters((prev) => ({
                          ...prev,
                          [filterMenuOpen]: [
                            e.target.value,
                            prev[filterMenuOpen]?.[1] || "",
                          ],
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label>До:</label>
                    <input
                      type="date"
                      value={columnFilters[filterMenuOpen]?.[1] || ""}
                      onChange={(e) =>
                        setColumnFilters((prev) => ({
                          ...prev,
                          [filterMenuOpen]: [
                            prev[filterMenuOpen]?.[0] || "",
                            e.target.value,
                          ],
                        }))
                      }
                    />
                  </div>
                </>
              ) : (
                <input
                  type="text"
                  value={columnFilters[filterMenuOpen] || ""}
                  onChange={(e) =>
                    setColumnFilters((prev) => ({
                      ...prev,
                      [filterMenuOpen]: e.target.value,
                    }))
                  }
                />
              )}
            </div>

            <div style={{ marginTop: "1rem" }}>
              <button
                onClick={() =>
                  setColumnFilters((prev) => ({
                    ...prev,
                    [filterMenuOpen]: "",
                  }))
                }
              >
                Сбросить фильтр
              </button>
              <button
                onClick={() => setFilterMenuOpen(null)}
                style={{ marginLeft: "1rem" }}
              >
                Закрыть
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

export default Dashboard;
