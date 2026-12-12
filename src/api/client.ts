const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export class ApiClient {
  private baseUrl: string;
  private token: string | null = null;

  constructor(baseUrl: string = BASE_URL) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    if (typeof localStorage !== 'undefined') {
      this.token = localStorage.getItem('lexpro_auth_token');
    }
  }

  public setToken(token: string | null): void {
    this.token = token;
    if (typeof localStorage !== 'undefined') {
      if (token) {
        localStorage.setItem('lexpro_auth_token', token);
      } else {
        localStorage.removeItem('lexpro_auth_token');
      }
    }
  }

  public getToken(): string | null {
    return this.token;
  }

  private getUrl(path: string, params?: Record<string, any>): string {
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    const url = new URL(`${this.baseUrl}${cleanPath}`);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          url.searchParams.append(key, String(value));
        }
      });
    }
    return url.toString();
  }

  private getHeaders(customHeaders?: Record<string, string>): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...customHeaders,
    };
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
      headers['X-Session-Token'] = this.token;
    }
    return headers;
  }

  async get<T = any>(path: string, params?: Record<string, any>): Promise<{ success: boolean; data?: T; error?: any }> {
    try {
      const res = await fetch(this.getUrl(path, params), {
        method: 'GET',
        headers: this.getHeaders(),
      });
      const json = await res.json();
      return json;
    } catch (err: any) {
      console.error(`[API Client Error] GET ${path}:`, err);
      return { success: false, error: err.message || 'Network request failed' };
    }
  }

  async post<T = any>(path: string, body?: any): Promise<{ success: boolean; data?: T; error?: any }> {
    try {
      const isFormData = body instanceof FormData;
      const headers = this.getHeaders();
      if (isFormData) {
        delete headers['Content-Type'];
      }
      
      const res = await fetch(this.getUrl(path), {
        method: 'POST',
        headers,
        body: body !== undefined ? (isFormData ? body : JSON.stringify(body)) : undefined,
      });
      const json = await res.json();
      return json;
    } catch (err: any) {
      console.error(`[API Client Error] POST ${path}:`, err);
      return { success: false, error: err.message || 'Network request failed' };
    }
  }

  async put<T = any>(path: string, body?: any): Promise<{ success: boolean; data?: T; error?: any }> {
    try {
      const res = await fetch(this.getUrl(path), {
        method: 'PUT',
        headers: this.getHeaders(),
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
      const json = await res.json();
      return json;
    } catch (err: any) {
      console.error(`[API Client Error] PUT ${path}:`, err);
      return { success: false, error: err.message || 'Network request failed' };
    }
  }

  async delete<T = any>(path: string, params?: Record<string, any>): Promise<{ success: boolean; data?: T; error?: any }> {
    try {
      const res = await fetch(this.getUrl(path, params), {
        method: 'DELETE',
        headers: this.getHeaders(),
      });
      const json = await res.json();
      return json;
    } catch (err: any) {
      console.error(`[API Client Error] DELETE ${path}:`, err);
      return { success: false, error: err.message || 'Network request failed' };
    }
  }
}

export const apiClient = new ApiClient();
