const TOKEN_KEY = "bc.token";
const PROFILE_KEY = "bc.profile";

export interface Profile {
  userId: string;
  displayName: string;
  role: string;
  storeId: string;
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getProfile(): Profile | null {
  const raw = localStorage.getItem(PROFILE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Profile;
  } catch {
    return null;
  }
}

export function authHeaders(): Record<string, string> {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function clearSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(PROFILE_KEY);
}

export async function login(username: string, password: string): Promise<Profile> {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!response.ok) {
    throw new Error(response.status === 401 ? "账号或密码不正确" : `登录失败（${response.status}）`);
  }
  const data = (await response.json()) as {
    token: string;
    userId: string;
    displayName: string;
    role: string;
    storeId: string;
  };
  const profile: Profile = {
    userId: data.userId,
    displayName: data.displayName,
    role: data.role,
    storeId: data.storeId,
  };
  localStorage.setItem(TOKEN_KEY, data.token);
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  return profile;
}

export function handleUnauthorized(): void {
  clearSession();
  if (window.location.pathname !== "/login") {
    window.location.assign("/login");
  }
}