import mongoose from 'mongoose';
import { TRACKS } from './User.js';

export const WAITLIST_TYPES = ['waitlist', 'info-session'];
export const SITUATIONS = {
  student: 'Student',
  graduate: 'Graduate',
  'career-changer': 'Career changer',
  'early-career': 'Early-career professional',
  other: 'Other',
};

// One row per email + request type: re-submitting updates the existing entry.
const waitlistSchema = new mongoose.Schema(
  {
    type: { type: String, enum: WAITLIST_TYPES, default: 'waitlist' },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
    track: { type: String, enum: [...Object.keys(TRACKS), 'unsure'], default: 'unsure' },
    situation: { type: String, enum: Object.keys(SITUATIONS), default: 'other' },
    message: { type: String, trim: true, maxlength: 1000 },
    consentAt: { type: Date, required: true },
    source: { type: String, trim: true, maxlength: 60 }, // which button sent them (hero, cta, track-data…)
  },
  { timestamps: true }
);
waitlistSchema.index({ email: 1, type: 1 }, { unique: true });

export default mongoose.model('WaitlistEntry', waitlistSchema);
