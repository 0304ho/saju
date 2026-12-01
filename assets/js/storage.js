const K = 'saju-profile-v1';
export function getProfile() {
  try { return JSON.parse(localStorage.getItem(K)); } catch (e) { return null; }
}
export function setProfile(p) {
  try { localStorage.setItem(K, JSON.stringify(p)); } catch (e) { /* 저장 불가 환경 */ }
}
export function clearProfile() {
  try { localStorage.removeItem(K); } catch (e) {}
}
