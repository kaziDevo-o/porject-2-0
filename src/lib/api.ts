import type {
  Alert,
  Animal,
  AnimalHistory,
  AnimalStatus,
  AnimalType,
  DashboardSummary,
  FeedLog,
  FeedType,
  HealthRecord,
  MonthlyReportData,
  Production,
  ProductType,
  User,
  UserRole,
  Vaccination,
  WasteEstimate,
} from '../types/livestock';

const TOKEN_STORAGE_KEY = 'smart_farm_auth_token';
const USER_STORAGE_KEY = 'smart_farm_auth_user';

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function getStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function saveAuthSession(token: string, user: User) {
  try {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } catch {
    // ignore storage quota errors
  }
}

export function clearAuthSession() {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    // ignore
  }
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, { ...options, headers });
  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!res.ok) {
    const msg = data?.error || `Request failed (${res.status})`;
    const err = new Error(msg) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  return data as T;
}

export const api = {
  login(email: string, password: string) {
    return request<{ token: string; user: User }>('/api/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },
  logout() {
    return request<{ success: boolean }>('/api/logout', { method: 'POST' });
  },
  getMe() {
    return request<{ user: User }>('/api/me');
  },
  getDashboardSummary() {
    return request<DashboardSummary>('/api/dashboard/summary');
  },
  getAnimals() {
    return request<Animal[]>('/api/animals');
  },
  createAnimal(payload: {
    tag_no: string;
    type: AnimalType;
    breed: string;
    birth_date: string;
    weight_kg: number;
    acquired_on: string;
    status: AnimalStatus;
  }) {
    return request<Animal>('/api/animals', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  updateAnimal(id: number, payload: Partial<Animal>) {
    return request<Animal>(`/api/animals/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
  updateAnimalWeight(id: number, weight_kg: number) {
    return request<Animal>(`/api/animals/${id}/weight`, {
      method: 'PATCH',
      body: JSON.stringify({ weight_kg }),
    });
  },
  getAnimalHistory(id: number) {
    return request<AnimalHistory>(`/api/animals/${id}/history`);
  },
  getHealthRecords() {
    return request<HealthRecord[]>('/api/health-records');
  },
  createHealthRecord(payload: {
    animal_id: number;
    checkup_date: string;
    illness: string;
    treatment: string;
    vet_name: string;
  }) {
    return request<{ record: HealthRecord; alertCreated: boolean; alert: Alert | null }>(
      '/api/health-records',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
  },
  getVaccinations() {
    return request<Vaccination[]>('/api/vaccinations');
  },
  createVaccination(payload: {
    animal_id: number;
    vaccine_name: string;
    given_on: string;
    next_due: string;
  }) {
    return request<{ record: Vaccination; alertCreated: boolean; alert: Alert | null }>(
      '/api/vaccinations',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
  },
  getFeedTypes() {
    return request<FeedType[]>('/api/feed-types');
  },
  createFeedType(payload: { name: string; cost_per_kg: number }) {
    return request<FeedType>('/api/feed-types', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  getFeedLogs() {
    return request<FeedLog[]>('/api/feed-logs');
  },
  createFeedLog(payload: {
    animal_id: number;
    feed_id: number;
    fed_on: string;
    quantity_kg: number;
  }) {
    return request<{ record: FeedLog; alertCreated: boolean; alert: Alert | null }>(
      '/api/feed-logs',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
  },
  getProductionLogs() {
    return request<Production[]>('/api/production');
  },
  createProductionLog(payload: {
    animal_id: number;
    prod_date: string;
    product_type: ProductType;
    quantity: number;
  }) {
    return request<{ record: Production; alertCreated: boolean; alert: Alert | null }>(
      '/api/production',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
  },
  getWasteEstimates() {
    return request<WasteEstimate[]>('/api/waste-estimates');
  },
  createWasteEstimate(payload: {
    animal_id: number;
    calc_date: string;
    manure_kg?: number;
  }) {
    return request<WasteEstimate>('/api/waste-estimates', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  getAlerts() {
    return request<Alert[]>('/api/alerts');
  },
  markAlertRead(id: number) {
    return request<Alert>(`/api/alerts/${id}/read`, { method: 'PATCH' });
  },
  markAllAlertsRead() {
    return request<{ success: boolean }>('/api/alerts/read-all', { method: 'PATCH' });
  },
  getUsers() {
    return request<User[]>('/api/users');
  },
  createUser(payload: { name: string; email: string; password: string; role: UserRole }) {
    return request<User>('/api/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  deleteUser(id: number) {
    return request<{ success: boolean }>(`/api/users/${id}`, { method: 'DELETE' });
  },
  getReportData(month: number, year: number) {
    return request<MonthlyReportData>(`/api/report-data?month=${month}&year=${year}`);
  },
};
