import { useState, useEffect } from "react";
import UserInfoModal from "./UserInfoModal";
import ClientInfoModal from "./ClientInfoModal";
import { useNavigate } from "react-router-dom";
import { API } from "../api";

function TicketTable({
  tickets,
  fetchTickets,
  columns,
  currentUser,
  isArchiveView = false,
}) {
  const [selected, setSelected] = useState([]);
  const [selectedAll, setSelectedAll] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingField, setEditingField] = useState("");
  const [editValue, setEditValue] = useState("");
  const [columnFilters, setColumnFilters] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("created_at");
  const [sortDirection, setSortDirection] = useState("desc");
  const [filterMenuOpen, setFilterMenuOpen] = useState(null);
  const [anchorPoint, setAnchorPoint] = useState({ x: 0, y: 0 });
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedClient, setSelectedClient] = useState(null);
  const navigate = useNavigate();
  const userRole = localStorage.getItem("role");

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await API.get("/auth/users");
        setUsers(res.data);
      } catch (err) {
        console.error("Ошибка при загрузке пользователей:", err);
      }
    };
    fetchUsers();
  }, []);

  const toggleSelected = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const deleteTicket = async (id) => {
    if (!window.confirm("Отправить заявку в архив?")) return;
    await API.delete(`/tickets/${id}`);
    fetchTickets();
  };

  const restoreTicket = async (id) => {
    if (!window.confirm("Восстановить заявку?")) return;
    try {
      await API.post(`/tickets/${id}/restore`);
      fetchTickets();
    } catch (err) {
      alert("Ошибка при восстановлении");
    }
  };

  const hardDeleteTicket = async (id) => {
    if (!window.confirm("Удалить заявку?")) return;
    try {
      await API.delete(`/tickets/${id}/hard_delete`);
      fetchTickets();
    } catch (err) {
      alert("Ошибка при удалении");
    }
  };

  const deleteSelected = async () => {
    if (!window.confirm("Удалить выбранные заявки?")) return;
    for (const id of selected) {
      await API.delete(
        isArchiveView ? `/tickets/${id}/hard_delete` : `/tickets/${id}`
      );
    }
    setSelected([]);
    fetchTickets();
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setFilterMenuOpen(null);
      }
    };

    const handleClickOutside = (e) => {
      if (!e.target.closest(".filter-menu")) {
        setFilterMenuOpen(null);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        setSelectedUser(null);
      }
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, []);

  const saveEdit = async (ticketId) => {
    if (!editingField || editingId === null) return;

    if (
      (editingField === "equipment" || editingField === "client") &&
      !editValue.trim()
    ) {
      alert("Поле не может быть пустым");
      setEditingId(null);
      setEditingField("");
      setEditValue("");
      return;
    }

    try {
      const formData = new FormData();
      formData.append(
        editingField === "client" ? "client_name" : editingField,
        editValue
      );
      formData.append(editingField, editValue);

      await API.put(`/tickets/${ticketId}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      fetchTickets();
    } catch (err) {
      console.error("Ошибка при сохранении:", err);
      alert("Ошибка при сохранении");
    } finally {
      setEditingId(null);
      setEditingField("");
      setEditValue("");
    }
  };

  const activeFiltersCount = Object.values(columnFilters).filter(
    (v) => v && (Array.isArray(v) ? v.some(Boolean) : v.trim() !== "")
  ).length;

  const filteredTickets = tickets
    .filter((t) => !currentUser || t.created_by === currentUser.full_name)
    .filter((t) =>
      `${t.id} ${t.client?.name || ""} ${t.equipment}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    )
    .filter((ticket) =>
      Object.entries(columnFilters).every(([key, val]) => {
        if (!val) return true;
        if (columns.find((col) => col.key === key)?.type === "date") {
          const [start, end] = val;
          const ticketDate = new Date(ticket[key]);
          const ticketDateOnly = new Date(
            ticketDate.getFullYear(),
            ticketDate.getMonth(),
            ticketDate.getDate()
          );

          const startDate = start ? new Date(start + "T00:00:00") : null;
          const endDate = end ? new Date(end + "T23:59:59") : null;

          return (
            (!startDate || ticketDateOnly >= startDate) &&
            (!endDate || ticketDateOnly <= endDate)
          );
        }
        let value = ticket[key];
        if (key === "client") value = ticket.client?.name || "";
        return String(value).toLowerCase().includes(val.toLowerCase());
      })
    )
    .sort((a, b) => {
      if (!sortField) return 0;
      let fieldA = a[sortField];
      let fieldB = b[sortField];
      if (sortField === "client") {
        fieldA = a.client?.name || "";
        fieldB = b.client?.name || "";
      }
      if (fieldA < fieldB) return sortDirection === "asc" ? -1 : 1;
      if (fieldA > fieldB) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });

  useEffect(() => {
    setSelectedAll(
      selected.length > 0 &&
        selected.every((id) => filteredTickets.map((t) => t.id).includes(id)) &&
        filteredTickets.every((t) => selected.includes(t.id))
    );
  }, [selected, filteredTickets]);

  const totalPages = Math.ceil(filteredTickets.length / itemsPerPage);
  const paginatedTickets =
    itemsPerPage === Infinity
      ? filteredTickets
      : filteredTickets.slice(
          (currentPage - 1) * itemsPerPage,
          currentPage * itemsPerPage
        );

  return (
    <>
      <div
        className="search-controls"
        style={{
          marginBottom: "1rem",
          display: "flex",
          alignItems: "center",
          gap: "1rem",
        }}
      >
        <input
          type="text"
          placeholder="Поиск..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            padding: "0.5rem",
            width: "300px",
            borderRadius: "8px",
            border: "1px solid #c8e6c9",
          }}
        />
        {selected.length > 0 && (
          <button onClick={deleteSelected}>
            Удалить выбранные ({selected.length})
          </button>
        )}
        {isArchiveView && selected.length > 0 && (
          <button
            onClick={async () => {
              if (!window.confirm("Восстановить выбранные заявки?")) return;
              for (const id of selected) {
                try {
                  await API.post(`/tickets/${id}/restore`);
                } catch (err) {
                  console.error("Ошибка восстановления заявки:", id, err);
                }
              }
              setSelected([]);
              fetchTickets();
            }}
            style={{ marginLeft: "1rem" }}
          >
            Восстановить выбранные ({selected.length})
          </button>
        )}
        {activeFiltersCount > 1 && (
          <button
            onClick={() => setColumnFilters({})}
            style={{ marginLeft: "1rem" }}
          >
            Сбросить все фильтры
          </button>
        )}
      </div>

      <table border="1" cellPadding="8" cellSpacing="0">
        <thead>
          <tr>
            <th>
              <input
                type="checkbox"
                checked={selectedAll}
                onChange={(e) =>
                  setSelected(
                    e.target.checked ? filteredTickets.map((t) => t.id) : []
                  )
                }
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
                style={{
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  paddingRight: "1.2rem",
                  verticalAlign: "middle",
                }}
              >
                {col.label} {columnFilters[col.key] ? "🔍" : "▽"}
              </th>
            ))}
            <th>{isArchiveView ? "Действия" : "В архив"}</th>
          </tr>
        </thead>
        <tbody>
          {paginatedTickets.map((ticket) => (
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
                    setEditValue(
                      col.key === "client"
                        ? ticket.client?.name || ""
                        : ticket[col.key]
                    );
                  }}
                  style={
                    col.key === "id"
                      ? {
                          color: "blue",
                          cursor: "pointer",
                          textDecoration: "underline",
                        }
                      : {}
                  }
                  onClick={
                    col.key === "id"
                      ? () => navigate(`/ticket/${ticket.id}`)
                      : col.key === "created_by"
                      ? () => {
                          const user = users.find(
                            (u) => u.full_name === ticket[col.key]
                          );
                          if (user) setSelectedUser(user);
                        }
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
                      />
                    )
                  ) : col.key === "created_by" ? (
                    <span
                      style={{
                        color: "blue",
                        cursor: "pointer",
                        textDecoration: "underline",
                      }}
                    >
                      {ticket[col.key]}
                    </span>
                  ) : col.key === "client" ? (
                    <span
                      style={{
                        color: "blue",
                        cursor: "pointer",
                        textDecoration: "underline",
                      }}
                      onClick={() => {
                        if (ticket.client) setSelectedClient(ticket.client);
                      }}
                    >
                      {ticket.client?.name || ""}
                    </span>
                  ) : (
                    ticket[col.key]
                  )}
                </td>
              ))}
              <td>
                {isArchiveView ? (
                  <>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <button
                        style={{ backgroundColor: "#81c784", color: "white" }}
                        onClick={() => restoreTicket(ticket.id)}
                      >
                        Восстановить
                      </button>
                      {userRole === "admin" && (
                        <button
                          onClick={() => hardDeleteTicket(ticket.id)}
                          style={{
                            backgroundColor: "#e57373",
                            color: "white",
                          }}
                        >
                          Удалить
                        </button>
                      )}
                    </div>
                  </>
                ) : (
                  <button onClick={() => deleteTicket(ticket.id)}>✗</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="pagination-controls">
        <div className="items-per-page">
          <label>Показать на странице: </label>
          <select
            value={itemsPerPage === Infinity ? "all" : itemsPerPage}
            onChange={(e) => {
              const value =
                e.target.value === "all" ? Infinity : parseInt(e.target.value);
              setItemsPerPage(value);
              setCurrentPage(1);
            }}
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value="all">Все</option>
          </select>
        </div>

        <div className="pagination-buttons">
          <button
            onClick={() => setCurrentPage(1)}
            disabled={currentPage === 1}
          >
            &lt;&lt;
          </button>
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
          >
            &lt;
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              style={{
                fontWeight: currentPage === page ? "bold" : "normal",
              }}
            >
              {page}
            </button>
          ))}
          <button
            onClick={() =>
              setCurrentPage((prev) => Math.min(prev + 1, totalPages))
            }
            disabled={currentPage === totalPages}
          >
            &gt;
          </button>
          <button
            onClick={() => setCurrentPage(totalPages)}
            disabled={currentPage === totalPages}
          >
            &gt;&gt;
          </button>
        </div>
      </div>

      {filterMenuOpen && (
        <div
          className="filter-menu"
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
                <div style={{ marginTop: "0.5rem" }}>
                  <button
                    onClick={() => {
                      const today = new Date().toISOString().split("T")[0];
                      setColumnFilters((prev) => ({
                        ...prev,
                        [filterMenuOpen]: [today, today],
                      }));
                    }}
                  >
                    Сегодня
                  </button>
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

      <UserInfoModal
        user={selectedUser}
        onClose={() => setSelectedUser(null)}
      />
      <ClientInfoModal
        client={selectedClient}
        onClose={() => setSelectedClient(null)}
      />
    </>
  );
}

export default TicketTable;
