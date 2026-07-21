import { initializeApp }                         from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, set, get, remove, child }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
  apiKey:            "AIzaSyAO8FZxBzKvQ-MufLpP-eumCxCz7LaZOMM",
  authDomain:        "smart-library-management-7a6db.firebaseapp.com",
  databaseURL:       "https://smart-library-management-7a6db-default-rtdb.firebaseio.com",
  projectId:         "smart-library-management-7a6db",
  storageBucket:     "smart-library-management-7a6db.firebasestorage.app",
  messagingSenderId: "18685073872",
  appId:             "1:18685073872:web:3977da35e6c2a6939741d5",
  measurementId:     "G-JETPRYSQVJ"
};

const app = initializeApp(firebaseConfig);
const db  = getDatabase(app);

// ---- Realtime Database helpers ----
async function fbGet(key) {
  try {
    const snap = await get(ref(db, 'slms/' + key));
    return snap.exists() ? snap.val() : null;
  } catch(e) { return null; }
}
async function fbSet(key, value) {
  try { await set(ref(db, 'slms/' + key), value); } catch(e) {}
}
async function fbDel(key) {
  try { await remove(ref(db, 'slms/' + key)); } catch(e) {}
}

// ---- Expose to global scope ----
window._fb = { fbGet, fbSet, fbDel };
window._fbReady = true;
window.dispatchEvent(new Event('firebase-ready'));
