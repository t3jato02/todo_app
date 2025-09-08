// DB-kyselyt (Model)
import { pool } from '../helper/db.js';

const selectAllTasks = async () => {
  return pool.query('SELECT id, description FROM tasks ORDER BY id ASC');
};

const insertTask = async (description) => {
  return pool.query(
    'INSERT INTO tasks (description) VALUES ($1) RETURNING id, description',
    [description]
  );
};

const removeTask = async (id) => {
  return pool.query('DELETE FROM tasks WHERE id = $1', [id]);
};

export { selectAllTasks, insertTask, removeTask };
