import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { TRACKS } from '../models/User.js';
import WaitlistEntry, { SITUATIONS, WAITLIST_TYPES } from '../models/WaitlistEntry.js';
import { checkSignupEmail, normalizeEmail } from '../utils/validateEmail.js';
import { pushSubmission } from '../utils/sheetSync.js';

const router = Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false });

const clip = (v, n) => String(v ?? '').trim().slice(0, n);

// POST /api/waitlist — join the waitlist or request an info session
router.post('/', limiter, async (req, res, next) => {
  try {
    const body = req.body || {};
    // Honeypot: real visitors never see or fill this field. Pretend success so bots learn nothing.
    if (body.website) return res.status(201).json({ ok: true });

    const type = WAITLIST_TYPES.includes(body.type) ? body.type : 'waitlist';
    const name = clip(body.name, 120);
    const email = normalizeEmail(body.email);
    const track = TRACKS[body.track] ? body.track : 'unsure';
    const situation = SITUATIONS[body.situation] ? body.situation : 'other';
    const message = clip(body.message, 1000);
    const source = clip(body.source, 60).replace(/[^\w-]/g, '');

    if (!name) return res.status(400).json({ message: 'Please enter your name' });
    const emailError = await checkSignupEmail(email);
    if (emailError) return res.status(400).json({ message: emailError });
    if (body.consent !== true) {
      return res.status(400).json({ message: 'Please agree to be contacted about CareerLeap' });
    }

    // Upsert so a repeat submission refreshes details instead of erroring (and never reveals
    // whether an email was already on the list).
    const now = new Date();
    const result = await WaitlistEntry.findOneAndUpdate(
      { email, type },
      { $set: { name, track, situation, message, source, consentAt: now } },
      { upsert: true, runValidators: true, setDefaultsOnInsert: true, includeResultMetadata: true }
    );
    res.status(201).json({ ok: true });

    // After responding: copy to the Google Sheet and email the team. Never blocks or fails the
    // visitor's submission — it's already safely in MongoDB.
    pushSubmission({
      type,
      submittedAt: now.toISOString(),
      name,
      email,
      track: TRACKS[track] || 'Not sure yet',
      situation: situation === 'other' && !SITUATIONS[body.situation] ? '' : SITUATIONS[situation],
      message,
      source,
      repeat: Boolean(result?.lastErrorObject?.updatedExisting),
    }).catch((err) => console.error(`[sheet] could not sync ${type} submission:`, err.message));
  } catch (err) { next(err); }
});

export default router;
