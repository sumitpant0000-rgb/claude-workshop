/**
 * PrintVault API client.
 * Set PRINTVAULT_API in localStorage (or window._API_BASE) to override the default.
 */
const API_BASE = window._API_BASE
  || localStorage.getItem('PRINTVAULT_API')
  || 'http://localhost:8000';

async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.status === 204 ? null : res.json();
}

// ── Models ────────────────────────────────────────────────────────────────────

export const Models = {
  list:   (limit = 20, offset = 0) => apiFetch(`/models/?limit=${limit}&offset=${offset}`),
  get:    (id)                      => apiFetch(`/models/${id}`),
  create: (body)                    => apiFetch('/models/', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body)                => apiFetch(`/models/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: (id)                      => apiFetch(`/models/${id}`, { method: 'DELETE' }),
};

// ── Search ────────────────────────────────────────────────────────────────────

export const Search = {
  query:  (q, limit = 20) => apiFetch(`/search/?q=${encodeURIComponent(q)}&limit=${limit}`),
  byTag:  (tag, limit = 20) => apiFetch(`/search/tag/${encodeURIComponent(tag)}?limit=${limit}`),
};

// ── Users ─────────────────────────────────────────────────────────────────────

export const Users = {
  getProfile:    (id)       => apiFetch(`/users/${id}`),
  upsertProfile: (id, body) => apiFetch(`/users/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
};

// ── Upload ────────────────────────────────────────────────────────────────────

export async function uploadModel(formData, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${API_BASE}/upload/`);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload  = () => xhr.status < 300 ? resolve(JSON.parse(xhr.responseText)) : reject(new Error(xhr.responseText));
    xhr.onerror = () => reject(new Error('Network error'));
    xhr.send(formData);
  });
}

// ── MOCK fallback (used when API is unreachable) ──────────────────────────────

export const MOCK_MODELS = [
  { id:'1',  title:'Benchy Tugboat',      author:'PrintMaster',  tags:['test','boat'],        preview_url:'https://placehold.co/400x400/1e1b4b/a78bfa?text=Benchy',   likes:412,  downloads:9800  },
  { id:'2',  title:'Cable Organizer',     author:'MakerJane',    tags:['utility','desk'],     preview_url:'https://placehold.co/400x400/0c4a6e/06b6d4?text=Cable',    likes:208,  downloads:4100  },
  { id:'3',  title:'Vase Mode Spiral',    author:'VaseKing',     tags:['vase','decor'],       preview_url:'https://placehold.co/400x400/1e1b4b/a78bfa?text=Vase',     likes:180,  downloads:3300  },
  { id:'4',  title:'Phone Stand v2',      author:'DesktopGuru',  tags:['utility','desk'],     preview_url:'https://placehold.co/400x400/0c4a6e/06b6d4?text=Stand',    likes:95,   downloads:2100  },
  { id:'5',  title:'Articulated Dragon',  author:'DragonsRule',  tags:['toy','articulated'],  preview_url:'https://placehold.co/400x400/1e1b4b/a78bfa?text=Dragon',   likes:731,  downloads:18000 },
  { id:'6',  title:'Planter Pot',         author:'GreenThumb',   tags:['decor','garden'],     preview_url:'https://placehold.co/400x400/0c4a6e/06b6d4?text=Planter',  likes:142,  downloads:3900  },
  { id:'7',  title:'Lithophane Frame',    author:'LightPrinter', tags:['decor','photo'],      preview_url:'https://placehold.co/400x400/1e1b4b/a78bfa?text=Litho',    likes:56,   downloads:1200  },
  { id:'8',  title:'Rocket Nozzle',       author:'SpaceMaker',   tags:['functional','space'], preview_url:'https://placehold.co/400x400/0c4a6e/06b6d4?text=Rocket',   likes:320,  downloads:6700  },
  { id:'9',  title:'Fidget Spinner',      author:'FidgetFan',    tags:['toy','spinner'],      preview_url:'https://placehold.co/400x400/1e1b4b/a78bfa?text=Fidget',   likes:445,  downloads:11000 },
  { id:'10', title:'Wall Hook Set',       author:'HomeHacker',   tags:['utility','home'],     preview_url:'https://placehold.co/400x400/0c4a6e/06b6d4?text=Hook',     likes:67,   downloads:1800  },
  { id:'11', title:'Gear Cube',           author:'GearHead',     tags:['mechanical','toy'],   preview_url:'https://placehold.co/400x400/1e1b4b/a78bfa?text=Gear',     likes:289,  downloads:7400  },
  { id:'12', title:'Mini Succulent Pot',  author:'GreenThumb',   tags:['decor','garden'],     preview_url:'https://placehold.co/400x400/0c4a6e/06b6d4?text=Succulent',likes:193,  downloads:5100  },
];
