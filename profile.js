'use strict';

const projectUrl = 'https://ofanmqengsxufzwrkrls.supabase.co';
const publishableKey = 'sb_publishable_txzxl_BEEM11u_Og38SEMg_EBvBkZB8';
const ownerId = '4f25dc1e-59d1-4602-94a5-9f03b2ca90bb';
const loginPanel = document.querySelector('#profile-login');
const loginForm = document.querySelector('#login');
const loginButton = loginForm.querySelector('button');
const loginStatus = document.querySelector('#login-status');
const privateSheet = document.querySelector('#private-sheet');
const syncStatus = document.querySelector('#sync-status');
const retrySync = document.querySelector('#retry-sync');
const loadCloud = document.querySelector('#load-cloud');
const signOut = document.querySelector('#sign-out');
const cloudClient = window.supabase?.createClient(projectUrl, publishableKey);
const localSeed = structuredClone(state);

let active = false;
let busy = false;
let conflicted = false;
let revision = 0;
let pending = null;
let timer;

function table() {
  return cloudClient.from('character_sheets');
}

async function fetchSheet() {
  const { data, error } = await table().select('sheet,revision').eq('owner_id', ownerId).maybeSingle();
  if (error) throw error;
  return data;
}

function acceptSheet(remote) {
  const sheet = remote ? upgrade(remote.sheet) : structuredClone(localSeed);
  if (!sheet) throw new Error('Invalid sheet');
  state = sheet;
  revision = remote?.revision ?? 0;
  latestRoll = null;
  render();
}

async function openProfile(user) {
  if (user?.id !== ownerId) {
    if (user) await cloudClient.auth.signOut({ scope: 'local' });
    loginStatus.textContent = user ? 'Esta cuenta no tiene acceso a la ficha.' : '';
    return;
  }
  acceptSheet(await fetchSheet());
  active = true;
  loginPanel.hidden = true;
  privateSheet.hidden = false;
  privateSheet.inert = false;
  syncStatus.textContent = revision ? 'Ficha sincronizada' : 'Primer acceso · guardando ficha';
  if (!revision) scheduleCloudSave();
  page.focus();
}

function scheduleCloudSave() {
  if (!active) return;
  pending = structuredClone(state);
  if (conflicted) return;
  syncStatus.textContent = 'Cambios pendientes…';
  clearTimeout(timer);
  timer = setTimeout(flushCloudSave, 350);
}

async function flushCloudSave() {
  if (!active || busy || conflicted || !pending) return;
  const snapshot = pending;
  busy = true;
  retrySync.hidden = true;
  try {
    const nextRevision = revision + 1;
    const fields = { sheet: snapshot, revision: nextRevision };
    const request = revision
      ? table().update(fields).eq('owner_id', ownerId).eq('revision', revision)
      : table().insert({ ...fields, owner_id: ownerId });
    const { data, error } = await request.select('revision').maybeSingle();
    if (error && error.code !== '23505') throw error;
    if (!active) return;
    if (!data) {
      conflicted = true;
      loadCloud.hidden = false;
      syncStatus.textContent = 'Hay cambios de otro dispositivo. Exporta una copia desde Diario antes de cargar la versión guardada.';
      return;
    }
    revision = data.revision;
    if (pending === snapshot) pending = null;
    syncStatus.textContent = pending ? 'Cambios pendientes…' : 'Ficha sincronizada';
  } catch {
    if (active) {
      retrySync.hidden = false;
      syncStatus.textContent = 'No se guardaron los cambios. Reintenta o exporta una copia desde Diario.';
    }
  } finally {
    busy = false;
    if (active && pending && !conflicted && retrySync.hidden) {
      clearTimeout(timer);
      timer = setTimeout(flushCloudSave, 350);
    }
  }
}

function lockProfile() {
  active = false;
  clearTimeout(timer);
  pending = null;
  conflicted = false;
  revision = 0;
  privateSheet.inert = true;
  privateSheet.hidden = true;
  loginPanel.hidden = false;
  page.replaceChildren();
  status.textContent = '';
  retrySync.hidden = true;
  loadCloud.hidden = true;
  state = structuredClone(initial);
}

async function refreshCloud() {
  if (!active || busy || pending || conflicted || document.visibilityState === 'hidden' ||
      page.querySelector('form :focus, textarea:focus, details[open] form')) return;
  const startingRevision = revision;
  try {
    const remote = await fetchSheet();
    if (active && !busy && !pending && !conflicted && revision === startingRevision &&
        remote?.revision > revision && !page.querySelector('form :focus, textarea:focus, details[open] form')) {
      acceptSheet(remote);
      syncStatus.textContent = 'Actualizada desde otro dispositivo';
    }
  } catch {
    if (active && !pending) syncStatus.textContent = 'No se pudo comprobar si hay cambios en otro dispositivo.';
  }
}

retrySync.addEventListener('click', flushCloudSave);
loadCloud.addEventListener('click', async () => {
  if (!confirm('¿Descartar los cambios sin sincronizar de este dispositivo y cargar la versión guardada?')) return;
  loadCloud.disabled = true;
  try {
    const remote = await fetchSheet();
    if (!active || !remote) return;
    acceptSheet(remote);
    conflicted = false;
    pending = null;
    loadCloud.hidden = true;
    syncStatus.textContent = 'Ficha sincronizada';
  } catch {
    syncStatus.textContent = 'No se pudo cargar la versión guardada. Puedes volver a intentarlo.';
  } finally {
    loadCloud.disabled = false;
  }
});

loginForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (!cloudClient || loginButton.disabled) return;
  const fields = new FormData(loginForm);
  loginButton.disabled = true;
  loginStatus.textContent = 'Iniciando sesión…';
  try {
    const { data, error } = await cloudClient.auth.signInWithPassword({
      email: fields.get('email').trim(), password: fields.get('password')
    });
    if (error) {
      loginStatus.textContent = 'No se pudo iniciar sesión. Revisa el correo y la contraseña.';
      return;
    }
    await openProfile(data.user);
  } catch {
    loginStatus.textContent = 'No se pudo cargar la ficha. Inténtalo de nuevo.';
  } finally {
    loginForm.elements.password.value = '';
    loginButton.disabled = false;
  }
});

signOut.addEventListener('click', async () => {
  if (pending || busy) {
    syncStatus.textContent = 'Guarda los cambios pendientes o resuelve el conflicto antes de cerrar sesión.';
    return;
  }
  signOut.disabled = true;
  privateSheet.inert = true;
  try {
    const { error } = await cloudClient.auth.signOut({ scope: 'local' });
    if (error) throw error;
    lockProfile();
    loginStatus.textContent = 'Sesión cerrada.';
  } catch {
    privateSheet.inert = false;
    syncStatus.textContent = 'No se pudo cerrar la sesión. Inténtalo de nuevo.';
  } finally {
    signOut.disabled = false;
  }
});

window.addEventListener('focus', refreshCloud);
window.addEventListener('online', flushCloudSave);
window.addEventListener('beforeunload', event => {
  if (!pending) return;
  event.preventDefault();
  event.returnValue = '';
});
document.addEventListener('visibilitychange', refreshCloud);
setInterval(refreshCloud, 15000);

async function restoreProfile() {
  if (!cloudClient) {
    loginStatus.textContent = 'No se pudo cargar el inicio de sesión. Recarga la página.';
    return;
  }
  cloudClient.auth.onAuthStateChange(event => {
    if (event === 'SIGNED_OUT') lockProfile();
  });
  try {
    const { data } = await cloudClient.auth.getUser();
    await openProfile(data.user);
  } catch {
    loginStatus.textContent = 'No se pudo recuperar la sesión. Puedes iniciar sesión de nuevo.';
  } finally {
    loginButton.disabled = false;
  }
}

restoreProfile();
