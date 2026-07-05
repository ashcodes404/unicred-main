// src/api/announcements.api.js
//
// This file talks to the backend's /api/announcements routes.
// It does NOT contain any UI code — it only sends requests and hands back
// the response. Components never call this file directly; they go through
// the hooks in hooks/useAnnouncements.js instead (same pattern as
// achievements.api.js / useAchievements.js).
//
// Every function here returns `response.data`, the backend's standard
// envelope: { success, message, data }. The hooks are the ones that unwrap
// `.data` to get the actual payload.
//
// Audience targeting (who receives an announcement) is decided ENTIRELY by
// the backend from the sender's role — this file never sends a "target" or
// "audience" field, because the frontend is never allowed to choose one.

import client from "./client"; // shared axios instance (adds the auth token, handles 401 refresh)

/**
 * createAnnouncement
 * Admin/HOD/Faculty: post a new announcement. The backend derives WHO
 * receives it purely from the sender's role — school-wide for admin,
 * department-wide for HOD, or "students I currently teach" for faculty.
 *
 * @param {Object} payload
 * @param {string} payload.title - required
 * @param {string} payload.content - required
 * @param {string} [payload.expiresAt] - optional ISO date string
 * @returns {Promise<Object>} the standard { success, message, data } envelope
 */
export const createAnnouncement = (payload) =>
  client.post("/api/announcements", payload).then((res) => res.data);

/**
 * getAnnouncements
 * Any role: their own visible announcements — sent + received for
 * admin/hod/faculty, received-only for students (the backend decides this,
 * not the frontend).
 *
 * @param {Object} [params]
 * @param {number} [params.page=1]
 * @param {number} [params.limit=20]
 */
export const getAnnouncements = (params = {}) =>
  client.get("/api/announcements", { params }).then((res) => res.data);

/**
 * getAnnouncementById
 * Any role: one announcement's full detail, only if they're the sender or
 * a recipient (backend 404s otherwise — see announcement.repository.js).
 *
 * @param {number} id
 */
export const getAnnouncementById = (id) =>
  client.get(`/api/announcements/${id}`).then((res) => res.data);
