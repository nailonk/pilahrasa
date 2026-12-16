
import cron from 'node-cron';
import { runDeadlineReminderJob } from '../jobs/DeadlineReminderJob.js';

let schedulerStarted = false;

export const startNotificationScheduler = () => {
  if (schedulerStarted) {
    console.log('Notification scheduler sudah berjalan.');
    return;
  }

  schedulerStarted = true;

  console.log('Notification scheduler berhasil dijalankan.');

  // Jalankan pemeriksaan pertama saat server mulai.
  runDeadlineReminderJob();

  // Periksa deadline setiap 15 menit.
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
