import cron from 'node-cron';
import pool from '../config/db.js';
import {
  createNotification,
  canCreateNotification,
  createDeadlineDedupeKey,
} from '../services/NotificationService.js';

let isRunning = false;
let schedulerStarted = false;

const formatDeadline = (deadline) => {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(deadline));
};

export const runDeadlineReminderJob = async () => {
  if (isRunning) return;

  isRunning = true;

  try {
    const result = await pool.query(
      `SELECT id, user_id, title, deadline
       FROM public.tasks
       WHERE status = 'pending'
         AND deadline IS NOT NULL
         AND deadline > NOW()
         AND deadline <= NOW() + INTERVAL '24 hours'
       ORDER BY deadline ASC`
    );

    for (const task of result.rows) {
      try {
        const deadlineKey = createDeadlineDedupeKey(
          task.id,
          task.deadline
        );

        const deadlineText = formatDeadline(task.deadline);

        const title = 'Deadline tugasmu semakin dekat ⏰';
        const message = `Yuk, selesaikan "${task.title}" sebelum ${deadlineText}. Kamu pasti bisa!`;

        const rule = await canCreateNotification({
          userId: task.user_id,
          title,
          message,
          type: 'deadline',
          dedupeKey: deadlineKey,
          cooldownMinutes: 10080,
        });

        if (!rule.allowed) {
          continue;
        }

        const resultNotification = await createNotification({
          userId: task.user_id,
          title,
          message,
          type: 'deadline',
          dedupeKey: deadlineKey,
        });

        if (resultNotification.skipped) {
          continue;
        }

        console.log(
          `Deadline reminder berhasil dibuat untuk tugas: ${task.id}`
        );
      } catch (error) {
        console.error(
          `Gagal membuat deadline reminder untuk tugas ${task.id}:`,
          error
        );
      }
    }
  } catch (error) {
    console.error('DEADLINE REMINDER JOB ERROR:', error);
  } finally {
    isRunning = false;
  }
};

export const startNotificationScheduler = () => {
  if (schedulerStarted) {
    console.log('Notification scheduler sudah berjalan.');
    return;
  }

  schedulerStarted = true;

  console.log('Notification scheduler berhasil dijalankan.');

  runDeadlineReminderJob();

  cron.schedule(
    '*/15 * * * *',
    () => {
      runDeadlineReminderJob();
    },
    {
      timezone: 'Asia/Jakarta',
    }
  );
};