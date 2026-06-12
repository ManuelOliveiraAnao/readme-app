/**
 * Password strength scoring — same rules for frontend and backend
 * Returns: { score: 0-5, label: 'empty'|'weak'|'medium'|'strong', strong: bool }
 */
export function scorePassword(pw) {
  if (!pw) return { score: 0, label: 'empty', strong: false }

  let points = 0
  if (pw.length >= 8) points++
  if (pw.length >= 12) points++
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) points++
  if (/\d/.test(pw)) points++
  if (/[^A-Za-z0-9]/.test(pw)) points++

  if (points <= 2) return { score: points, label: 'weak', strong: false }
  if (points <= 3) return { score: points, label: 'medium', strong: false }
  return { score: points, label: 'strong', strong: true }
}
