import pool from '../config/db.js';

export const startSession = async (req, res) => {
  res.json({ message: 'startSession terhubung' });
};