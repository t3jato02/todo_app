// Pyyntölogiikka + validointi (Controller)
import { selectAllTasks, insertTask, removeTask } from '../models/Task.js';
import { ApiError } from '../helper/ApiError.js';

const getTasks = async (_req, res, next) => {
  try {
    const result = await selectAllTasks();
    return res.status(200).json(result.rows || []);
  } catch (err) {
    return next(err);
  }
};

const postTask = async (req, res, next) => {
  try {
    const desc = req.body?.task?.description?.trim();
    if (!desc) {
      return next(new ApiError('Task description required', 400));
    }
    const result = await insertTask(desc);
    return res.status(201).json(result.rows[0]);
  } catch (err) {
    return next(err);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return next(new ApiError('Invalid id', 400));
    }
    const result = await removeTask(id);
    if (result.rowCount === 0) {
      return next(new ApiError('Task not found', 404));
    }
    return res.status(200).json({ id });
  } catch (err) {
    return next(err);
  }
};

export { getTasks, postTask, deleteTask };
