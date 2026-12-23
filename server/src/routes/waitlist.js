import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { TRACKS } from '../models/User.js';
import WaitlistEntry, { SITUATIONS, WAITLIST_TYPES } from '../models/WaitlistEntry.js';
import { checkSignupEmail, normalizeEmail } from '../utils/validateEmail.js';
import { pushSubmission } from '../utils/reportSync.js';

const router = Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false });

const clip = (v, n) => String(v ?? '').trim().slice(0, n);
const LIST_LIMIT = 2000; // most recent entries included in the emailed PDF

/** Everyone who has submitted, oldest first, in the shape the team-email script expects. */
async function allEntries() {
  const rows = await WaitlistEntry.find({}, 'type name email track situation message source createdAt updatedAt')
    .sort({ createdAt: -1 }).limit(LIST_LIMIT).lean();
  return rows.reverse().map((r) => ({
    type: r.type,
    name: r.name,
    email: r.email,
    track: TRACKS[r.track] || 'Not sure yet',
    situation: r.situation === 'other' ? '' : SITUATIONS[r.situation] || '',
    message: r.message || '',
    source: r.source || '',
    firstAt: r.createdAt,
    updatedAt: r.updatedAt,
  }));
}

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

    // After responding: email the team, with the full list of everyone so far (oldest first) so
    // the attached PDF is cumulative. Never blocks or fails the visitor's submission — it's
    // already safely in MongoDB.
    const repeat = Boolean(result?.lastErrorObject?.updatedExisting);
    allEntries()
      .catch((err) => { console.error('[report] could not load the full list:', err.message); return null; })
      .then((list) => pushSubmission({
        type,
        submittedAt: now.toISOString(),
        name,
        email,
        track: TRACKS[track] || 'Not sure yet',
        situation: situation === 'other' && !SITUATIONS[body.situation] ? '' : SITUATIONS[situation],
        message,
        source,
        repeat,
        ...(list ? { list } : {}),
      }))
      .catch((err) => console.error(`[report] could not sync ${type} submission:`, err.message));
  } catch (err) { next(err); }
});

export default router;
