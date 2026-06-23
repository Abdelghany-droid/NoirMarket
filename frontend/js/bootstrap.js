window.CONFIG = null;

function loadSupabaseScript() {
  if (window.supabase) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
    script.async = true;
    script.onload = resolve;
    script.onerror = () => reject(new Error('Failed to load Supabase client'));
    document.head.appendChild(script);
  });
}

async function initApp(pageCallback) {
  try {
    const response = await fetch('/api/config', { cache: 'no-store' });
    if (!response.ok) {
      throw new Error('Failed to load application configuration');
    }

    const data = await response.json();
    window.CONFIG = {
      API_BASE: window.location.origin,
      demoMode: data.demoMode === true,
      SUPABASE_URL: data.supabaseUrl,
      SUPABASE_ANON_KEY: data.supabaseAnonKey,
    };

    if (!window.CONFIG.demoMode) {
      await loadSupabaseScript();
    }

    initAuthNav();

    if (pageCallback) {
      await pageCallback();
    }
  } catch (err) {
    showConfigError(err.message);
  }
}

function showConfigError(message) {
  const overlay = document.createElement('div');
  overlay.className = 'config-error';
  overlay.innerHTML = `
    <div class="config-error-card">
      <h2>Configuration Error</h2>
      <p>${escapeHtml(message)}</p>
      <p class="config-error-hint">Restart the server and try again.</p>
      <button class="btn btn-primary" onclick="location.reload()">Retry</button>
    </div>
  `;
  document.body.appendChild(overlay);
}
