const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export class ApiError extends Error {
  constructor(message, status = 500, data = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

async function apiRequest(endpoint, options = {}) {
  const { body, headers = {}, ...rest } = options
  const url = `${API_BASE_URL}${endpoint}`

  let response
  try {
    response = await fetch(url, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      ...rest,
    })
  } catch {
    throw new ApiError(
      'Unable to reach the FocusFlow server. Please check that the backend is running.',
      0
    )
  }

  let data = null
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    data = await response.json().catch(() => null)
  }

  if (!response.ok) {
    throw new ApiError(
      data?.message || `Request failed with status ${response.status}`,
      response.status,
      data
    )
  }

  return data
}

export const authApi = {
  register(payload) {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: payload,
    })
  },
  login(payload) {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: payload,
    })
  },
  logout() {
    return apiRequest('/auth/logout', {
      method: 'POST',
    })
  },
  getMe() {
    return apiRequest('/auth/me', {
      method: 'GET',
    })
  },
}

export const userApi = {
  getProfile() {
    return apiRequest('/users/profile', {
      method: 'GET',
    })
  },
  updateProfile(payload) {
    return apiRequest('/users/profile', {
      method: 'PATCH',
      body: payload,
    })
  },
}
