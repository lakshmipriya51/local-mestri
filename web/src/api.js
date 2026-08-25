const BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const SHOP_ID = 1;

async function request(path, options = {}) {
  try {
    const res = await fetch(`${BASE}${path}`, {
      headers: { 'Content-Type': 'application/json', ...options.headers },
      ...options
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(err.error || `HTTP ${res.status}`);
    }
    return res.json();
  } catch (e) {
    if (e.name === 'TypeError' && e.message.includes('fetch')) {
      throw new Error('Cannot connect to server. Is the backend running?');
    }
    throw e;
  }
}

export const api = {
  getShop: () => request(`/api/shop/${SHOP_ID}`),
  updateShop: (data) => request(`/api/shop/${SHOP_ID}`, { method: 'PUT', body: JSON.stringify(data) }),
  getInventory: () => request(`/api/inventory?shop_id=${SHOP_ID}`),
  addInventoryItem: (item) => request('/api/inventory', { method: 'POST', body: JSON.stringify({ ...item, shop_id: SHOP_ID }) }),
  updateInventoryItem: (id, data) => request(`/api/inventory/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteInventoryItem: (id) => request(`/api/inventory/${id}`, { method: 'DELETE' }),
  generatePosts: (note) => request('/api/posts/generate', { method: 'POST', body: JSON.stringify({ note, shop_id: SHOP_ID }) }),
  sendChatMessage: (message) => request('/api/chat/message', { method: 'POST', body: JSON.stringify({ message, shop_id: SHOP_ID }) }),
  getChatHistory: () => request(`/api/chat/history?shop_id=${SHOP_ID}`),
};
