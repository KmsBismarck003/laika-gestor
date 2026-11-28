/**
 * ApiClient - Base class for HTTP requests
 */

const isLocalHost = typeof window !== 'undefined' && window.location &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
const envBase = import.meta.env.VITE_PILGRIM_API_URL || import.meta.env.VITE_API_URL || '';
const rawBase = envBase || (isLocalHost ? 'http://localhost:8000/api' : '/api');
export const API_BASE_URL = rawBase.replace(/\/+$/, '').endsWith('/api')
    ? rawBase.replace(/\/+$/, '')
    : `${rawBase.replace(/\/+$/, '')}/api`;
export const API_HOST = API_BASE_URL.replace(/\/api\/?$/, '');
export const WS_BASE_URL = (import.meta.env.VITE_PILGRIM_WS_URL ||
    (isLocalHost ? 'ws://localhost:8000/api' : 'wss://laikaclub-yxdb1q.northcentralus.cloudapp.azure.com/api')).replace(/\/+$/, '');

class ApiClient {
    constructor(baseURL) {
        this.baseURL = baseURL
    }

    getHeaders() {
        const token = localStorage.getItem('token') || sessionStorage.getItem('token')
        const headers = {
            'Content-Type': 'application/json'
        }
        if (token && token !== 'undefined' && token !== 'null') {
            headers['Authorization'] = `Bearer ${token}`
        }
        return headers
    }

    async handleResponse(response) {
        const contentType = response.headers.get('content-type')
        const rawText = await response.text()
        let data = rawText
        if (contentType && contentType.includes('application/json') && rawText) {
            try {
                data = JSON.parse(rawText)
            } catch {
                data = { message: rawText }
            }
        }
        if (!response.ok) {
            let errorMessage = 'Error en la petición'
            if (data) {
                if (typeof data.message === 'string') {
                    errorMessage = data.message
                } else if (typeof data.detail === 'string') {
                    errorMessage = data.detail
                } else if (Array.isArray(data.detail)) {
                    errorMessage = data.detail
                        .map(err => {
                            const field = Array.isArray(err.loc) ? err.loc[err.loc.length - 1] : ''
                            return field ? `${field}: ${err.msg}` : err.msg
                        })
                        .join(', ')
                } else if (data.detail && typeof data.detail === 'object') {
                    errorMessage = data.detail.message || JSON.stringify(data.detail)
                } else if (typeof data === 'string') {
                    errorMessage = data
                }
            }

            throw {
                status: response.status,
                message: errorMessage,
                data
            }
        }
        return data
    }

    async get(endpoint, params = {}) {
        const cleanParams = Object.fromEntries(
            Object.entries(params).filter(([_, v]) => v != null)
        )
        const queryString = new URLSearchParams(cleanParams).toString()
        const url = `${this.baseURL}${endpoint}${queryString ? `?${queryString}` : ''}`
        const response = await fetch(url, {
            method: 'GET',
            headers: this.getHeaders()
        })
        return this.handleResponse(response)
    }

    async post(endpoint, data = {}) {
        const response = await fetch(`${this.baseURL}${endpoint}`, {
            method: 'POST',
            headers: this.getHeaders(),
            body: JSON.stringify(data)
        })
        return this.handleResponse(response)
    }

    async put(endpoint, data = {}) {
        const response = await fetch(`${this.baseURL}${endpoint}`, {
            method: 'PUT',
            headers: this.getHeaders(),
            body: JSON.stringify(data)
        })
        return this.handleResponse(response)
    }

    async patch(endpoint, data = {}) {
        const response = await fetch(`${this.baseURL}${endpoint}`, {
            method: 'PATCH',
            headers: this.getHeaders(),
            body: JSON.stringify(data)
        })
        return this.handleResponse(response)
    }

    async delete(endpoint) {
        const response = await fetch(`${this.baseURL}${endpoint}`, {
            method: 'DELETE',
            headers: this.getHeaders()
        })
        return this.handleResponse(response)
    }

    async upload(endpoint, file) {
        const formData = new FormData()
        formData.append('file', file)

        const token = localStorage.getItem('token') || sessionStorage.getItem('token')
        const headers = {}
        if (token) {
            headers['Authorization'] = `Bearer ${token}`
        }

        const response = await fetch(`${this.baseURL}${endpoint}`, {
            method: 'POST',
            headers: headers,
            body: formData
        })
        return this.handleResponse(response)
    }
}

export const apiClient = new ApiClient(API_BASE_URL)
export default ApiClient
