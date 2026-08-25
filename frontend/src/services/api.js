const BASE_URL = '/api'

async function request(endpoint, options = {}) {
  const config = {
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    ...options,
  }

  const res = await fetch(`${BASE_URL}${endpoint}`, config)
  const data = await res.json()

  if (!res.ok) {
    throw new Error(data.message || 'Request failed')
  }

  return data
}

export const authAPI = {
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),
}

export const notesAPI = {
  getAll: () => request('/notes'),
  getOne: (id) => request(`/notes/${id}`),
  create: (body) => request('/notes', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => request(`/notes/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (id) => request(`/notes/${id}`, { method: 'DELETE' }),
}
