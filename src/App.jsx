import { useEffect, useState } from 'react';
import './App.css';
import axios from 'axios';
import Row from '../components/row.jsx';
import { useUser } from './context/useUser';

const API_URL = import.meta.env.VITE_API_URL; // älä kovakoodaa

function App() {
  const [task, setTask] = useState('');
  const [tasks, setTasks] = useState([]);
  const { user } = useUser();

  const handleError = (error) => {
    const msg =
      error?.response?.data?.message ||
      error?.response?.data?.error?.message ||
      error?.message ||
      'Unknown error';
    alert(msg);
  };

  useEffect(() => {
    axios
      .get(API_URL)
      .then((res) => setTasks(res.data))
      .catch(handleError);
  }, []);

  const addTask = () => {
    const trimmed = task.trim();
    if (!trimmed) return;

    const newTask = { description: trimmed };
    const headers = { headers: { Authorization: user?.token } }; // tehtävän ohjeen mukaan

    axios
      .post(`${API_URL}/create`, { task: newTask }, headers)
      .then((res) => {
        setTasks((prev) => [...prev, res.data]);
        setTask('');
      })
      .catch(handleError);
  };

  const deleteTask = (id) => {
    const headers = { headers: { Authorization: user?.token } };

    axios
      .delete(`${API_URL}/delete/${id}`, headers)
      .then(() => setTasks((prev) => prev.filter((i) => i.id !== id)))
      .catch(handleError);
  };

  const onSubmit = (e) => {
    e.preventDefault();
    addTask();
  };

  return (
    <div id="container">
      <h3>Todos</h3>
      <form onSubmit={onSubmit}>
        <input
          placeholder="Add new task"
          value={task}
          onChange={(e) => setTask(e.target.value)}
        />
        <button type="submit">Add</button>
      </form>

      <ul>
        {tasks.map((item) => (
          <Row item={item} key={item.id} deleteTask={deleteTask} />
        ))}
      </ul>
    </div>
  );
}

export default App;
