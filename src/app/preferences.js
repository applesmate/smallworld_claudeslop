// Small things remembered in this browser: your name and the last room you joined.
const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const put = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* ignore */ } };

export const savedName = () => get('cr_name') || '';
export const saveName = (name) => put('cr_name', String(name || '').trim().slice(0, 18));
export const lastRoom = () => get('cr_last');
export const rememberRoom = (code) => put('cr_last', code);
export const savedSkin = () => get('cr_skin') || 'classic';
export const saveSkin = (skin) => put('cr_skin', skin);
