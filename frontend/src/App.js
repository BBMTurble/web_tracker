import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./components/Login";
import Register from "./components/Register";
import Dashboard from "./components/Dashboard";
import CreateTicket from "./components/CreateTicket";
import ViewTicket from "./components/ViewTicket";
import Profile from "./components/Profile";
import Users from "./components/Users";
import ArchivedTickets from "./components/ArchivedTickets";
import Suppliers from "./components/Suppliers";
import LogPage from "./components/LogPage";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/create" element={<CreateTicket />} />
        <Route path="/ticket/:id" element={<ViewTicket />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/users" element={<Users />} />
        <Route path="/archive" element={<ArchivedTickets />} />
        <Route path="/suppliers" element={<Suppliers />} />
        <Route path="/logs" element={<LogPage />} />
      </Routes>
    </Router>
  );
}

export default App;
