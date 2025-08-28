export interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  role: string;
  initials: string;
}

export interface AuthState {
  user: User | null;
  sessionId: string | null;
}

class AuthService {
  private authState: AuthState = {
    user: null,
    sessionId: localStorage.getItem('sessionId')
  };

  private listeners: ((state: AuthState) => void)[] = [];

  constructor() {
    // Initialize auth state from localStorage on startup
    this.initializeAuth();
  }

  private async initializeAuth() {
    const sessionId = localStorage.getItem('sessionId');
    if (sessionId) {
      try {
        const response = await fetch('/api/auth/me', {
          headers: {
            'Authorization': `Bearer ${sessionId}`
          }
        });

        if (response.ok) {
          const user = await response.json();
          this.authState = { user, sessionId };
          this.notifyListeners();
        } else {
          // Invalid session, clear it
          localStorage.removeItem('sessionId');
          this.authState = { user: null, sessionId: null };
          this.notifyListeners();
        }
      } catch (error) {
        console.error('Failed to initialize auth:', error);
        localStorage.removeItem('sessionId');
        this.authState = { user: null, sessionId: null };
        this.notifyListeners();
      }
    }
  }

  async login(username: string, password: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password })
      });

      if (response.ok) {
        const { sessionId, user } = await response.json();
        localStorage.setItem('sessionId', sessionId);
        this.authState = { user, sessionId };
        this.notifyListeners();
        return { success: true };
      } else {
        const { message } = await response.json();
        return { success: false, error: message };
      }
    } catch (error) {
      return { success: false, error: 'Network error' };
    }
  }

  async logout(): Promise<void> {
    if (this.authState.sessionId) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.authState.sessionId}`
          }
        });
      } catch (error) {
        console.error('Logout error:', error);
      }
    }

    localStorage.removeItem('sessionId');
    this.authState = { user: null, sessionId: null };
    this.notifyListeners();
  }

  getAuthState(): AuthState {
    return this.authState;
  }

  isAuthenticated(): boolean {
    return this.authState.user !== null;
  }

  isAdmin(): boolean {
    return this.authState.user?.role === 'admin';
  }

  getAuthHeaders(): Record<string, string> {
    if (this.authState.sessionId) {
      return {
        'Authorization': `Bearer ${this.authState.sessionId}`
      };
    }
    return {};
  }

  subscribe(listener: (state: AuthState) => void): () => void {
    this.listeners.push(listener);
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  private notifyListeners() {
    this.listeners.forEach(listener => listener(this.authState));
  }
}

export const authService = new AuthService();
