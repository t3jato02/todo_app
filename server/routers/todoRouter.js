import { Router } from 'express';
import { auth } from '../helper/auth.js';
import { getTasks, postTask, deleteTask } from '../controllers/TaskController.js';

const router = Router();

// Health-check
router.get('/health', (_req, res) => res.json({ ok: true }));

// Lista ei suojattu
router.get('/', getTasks);

// Luonti ja poisto suojattuja
router.post('/create', auth, postTask);
router.delete('/delete/:id', auth, deleteTask);

export default router;
