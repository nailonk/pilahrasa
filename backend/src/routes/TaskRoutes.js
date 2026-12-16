import express from 'express';
import {
  addTask,
  getTasks,
  updateTask,
  updateTaskStatus,
  deleteTask,
} from '../controller/TaskController.js';


import { verifySupabaseToken } from '../middleware/verifySupabaseToken.js';

const router = express.Router();

router.use(verifySupabaseToken);

router.get('/', getTasks);
router.post('/tambah', addTask);
router.patch('/:id/status', updateTaskStatus);
router.put('/:id', updateTask);
router.patch('/:id', updateTask);
router.delete('/:id', deleteTask);

export default router;
