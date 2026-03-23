import { useEffect, useState } from "react";
import { API } from "../api";
import Layout from "./Layout";

function LogPage() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await API.get("/logs");
        setLogs(res.data);
      } catch (err) {
        console.error("Ошибка при загрузке логов", err);
      }
    };
    fetchLogs();
  }, []);

  return (
    <Layout>
      <h2>Журнал действий</h2>
      <table border="1" cellPadding="8" cellSpacing="0">
        <thead>
          <tr>
            <th>ID</th>
            <th>Пользователь</th>
            <th>Действие</th>
            <th>Дата и время</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log.id}>
              <td>{log.id}</td>
              <td>{log.user}</td>
              <td>{log.action}</td>
              <td>{log.timestamp}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Layout>
  );
}

export default LogPage;
