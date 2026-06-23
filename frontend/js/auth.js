const DEMO_TOKEN_KEY = 'aurum_demo_token';
const DEMO_USER_KEY = 'aurum_demo_user';
const LAST_EMAIL_KEY = 'aurum_last_email';

let supabaseClient = null;

function isDemoMode() {
  return window.CONFIG?.demoMode === true;
}

function getSupabase() {
  if (isDemoMode()) {
    throw new Error('Supabase is not used in demo mode');
  }
  if (!window.CONFIG?.SUPABASE_URL || !window.CONFIG?.SUPABASE_ANON_KEY) {
    throw new Error('Supabase is not configured');
  }
  if (!supabaseClient) {
    supabaseClient = window.supabase.createClient(
      window.CONFIG.SUPABASE_URL,
      window.CONFIG.SUPABASE_ANON_KEY
    );
  }
  return supabaseClient;
}

function getDemoUser() {
  try {
    const raw = localStorage.getItem(DEMO_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function setDemoSession(user, token) {
  localStorage.setItem(DEMO_USER_KEY, JSON.stringify(user));
  localStorage.setItem(DEMO_TOKEN_KEY, token);
  if (user?.email) {
    localStorage.setItem(LAST_EMAIL_KEY, user.email);
  }
}

function clearDemoSession() {
  localStorage.removeItem(DEMO_USER_KEY);
  localStorage.removeItem(DEMO_TOKEN_KEY);
}

function getLastEmail() {
  return localStorage.getItem(LAST_EMAIL_KEY) || '';
}

async function getSession() {
  if (isDemoMode()) {
    const user = getDemoUser();
    const token = localStorage.getItem(DEMO_TOKEN_KEY);
    return user && token ? { user, access_token: token } : null;
  }
  const { data } = await getSupabase().auth.getSession();
  return data.session;
}

async function getCurrentUser() {
  if (isDemoMode()) {
    const user = getDemoUser();
    const token = localStorage.getItem(DEMO_TOKEN_KEY);
    if (user && token) return user;
    return null;
  }
  const session = await getSession();
  return session?.user ?? null;
}

async function getAuthToken() {
  if (isDemoMode()) {
    return localStorage.getItem(DEMO_TOKEN_KEY);
  }
  const session = await getSession();
  return session?.access_token ?? null;
}

async function signUp(email, password) {
  if (isDemoMode()) {
    const response = await fetch('/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: email.trim(),
        password: String(password),
      }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Registration failed');
    setDemoSession(data.user, data.token);
    return { user: data.user, session: { access_token: data.token } };
  }

  const { data, error } = await getSupabase().auth.signUp({ email, password });
  if (error) throw error;
  if (data.user?.email) localStorage.setItem(LAST_EMAIL_KEY, data.user.email);
  return data;
}

async function signIn(email, password) {
  if (isDemoMode()) {
    const response = await fetch('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: email.trim(),
        password: String(password),
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      const err = new Error(data.error || 'Login failed');
      err.code = data.code;
      throw err;
    }
    setDemoSession(data.user, data.token);
    return { user: data.user, session: { access_token: data.token } };
  }

  const { data, error } = await getSupabase().auth.signInWithPassword({ email, password });
  if (error) throw error;
  if (data.user?.email) localStorage.setItem(LAST_EMAIL_KEY, data.user.email);
  return data;
}

async function signOut() {
  if (isDemoMode()) {
    clearDemoSession();
    return;
  }
  const { error } = await getSupabase().auth.signOut();
  if (error) throw error;
}

async function refreshDemoSession() {
  if (!isDemoMode()) return null;

  const token = localStorage.getItem(DEMO_TOKEN_KEY);
  if (!token) return null;

  try {
    const response = await fetch('/auth/session', {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      clearDemoSession();
      return null;
    }

    const data = await response.json();
    setDemoSession(data.user, data.token);
    return data.user;
  } catch {
    return getDemoUser();
  }
}

async function requireAuth(redirectTo = '/login.html') {
  const user = await getCurrentUser();
  if (!user) {
    const returnUrl = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.href = `${redirectTo}?return=${returnUrl}`;
    return null;
  }
  return user;
}

function initAuthNav() {
  const updateNav = (user) => {
    const authLinks = document.getElementById('auth-links');
    const userMenu = document.getElementById('user-menu');
    if (!authLinks || !userMenu) return;

    if (user) {
      authLinks.style.display = 'none';
      userMenu.style.display = 'flex';
      const emailEl = document.getElementById('user-email');
      if (emailEl) emailEl.textContent = user.email;
    } else {
      authLinks.style.display = 'flex';
      userMenu.style.display = 'none';
    }
  };

  if (isDemoMode()) {
    refreshDemoSession().then(updateNav);
  } else {
    getCurrentUser().then(updateNav);
  }

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn && !logoutBtn.dataset.bound) {
    logoutBtn.dataset.bound = 'true';
    logoutBtn.addEventListener('click', async () => {
      try {
        await signOut();
        window.location.href = '/index.html';
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  }
}
