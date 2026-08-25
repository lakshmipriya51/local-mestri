const BACKEND_URL = 'http://192.168.29.54:4000';
const SHOP_ID = 1;

async function request(path, options = {}) {
  try {
    const res = await fetch(`${BACKEND_URL}${path}`, {
      headers: { 'Content-Type': 'application/json', ...options.headers },
      ...options,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(err.error || `HTTP ${res.status}`);
    }
    return res.json();
  } catch (e) {
    if (e.message.includes('Network request failed')) {
      throw new Error('Cannot connect to server. Is the backend running?');
    }
    throw e;
  }
}

export const api = {
  getInventory: () => request(`/api/inventory?shop_id=${SHOP_ID}`),
  addInventoryItem: (item) =>
    request('/api/inventory', {
      method: 'POST',
      body: JSON.stringify({ ...item, shop_id: SHOP_ID }),
    }),
  updateInventoryItem: (id, data) =>
    request(`/api/inventory/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteInventoryItem: (id) =>
    request(`/api/inventory/${id}`, { method: 'DELETE' }),
  generatePosts: (note) =>
    request('/api/posts/generate', {
      method: 'POST',
      body: JSON.stringify({ note, shop_id: SHOP_ID }),
    }),
  getChatHistory: () => request(`/api/chat/history?shop_id=${SHOP_ID}`),
};
