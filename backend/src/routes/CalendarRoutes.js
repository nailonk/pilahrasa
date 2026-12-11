import express from 'express';

import { verifySupabaseToken } from '../middleware/verifySupabaseToken.js';

import {
  connectGoogleCalendar,
  googleCalendarCallback,
  getCalendarStatus,
  testCalendarConnection,
} from '../controller/CalendarController.js';

const router = express.Router();

router.get(
  '/google/connect',
  verifySupabaseToken,
  connectGoogleCalendar
);

router.get(
  '/google/callback',
  googleCalendarCallback
);

router.get(
  '/status',
  verifySupabaseToken,
  getCalendarStatus
);

router.get(
  '/test',
  verifySupabaseToken,
  testCalendarConnection
);

export default router;
