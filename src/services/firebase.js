// Firebase'e geçiş için örnek yapı.
// Firebase Console'daki Web App config değerlerini doldurduğunuzda
// admin panelindeki dosya seçimleri Firebase Storage'a otomatik yüklenir.
// Config boş bırakılırsa demo modunda görsel tarayıcı localStorage'ına kaydedilir.

export const firebaseConfig = {
  apiKey: "AIzaSyC5ZXYsfat12AYQexGj8e6S2HMe_Y6s0wM",
  authDomain: "muratogullari-f18f5.firebaseapp.com",
  projectId: "muratogullari-f18f5",
  storageBucket: "muratogullari-f18f5.firebasestorage.app",
  messagingSenderId: "174282130566",
  appId: "1:174282130566:web:8ae6a3f015af037227fd07",
  measurementId: "G-J5DCC4EN8K"
};

export const firebaseCollections = {
  slider: "slider",
  pages: "pages",
  leaders: "leaders",
  familyMembers: "familyMembers",
  news: "news",
  donation: "donation",
  contact: "contact"
};

function isFirebaseConfigured() {
  return Boolean(firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith("YOUR_"));
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function uploadImage(file, folder = "site") {
  if (!file) {
    return "";
  }

  if (!isFirebaseConfigured()) {
    return fileToDataUrl(file);
  }

  const [{ initializeApp, getApps }, { getStorage, ref, uploadBytes, getDownloadURL }] = await Promise.all([
    import("https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js"),
    import("https://www.gstatic.com/firebasejs/10.12.5/firebase-storage.js")
  ]);

  const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  const storage = getStorage(app);
  const safeName = file.name.replace(/[^\w.-]+/g, "-").toLowerCase();
  const imageRef = ref(storage, `${folder}/${Date.now()}-${safeName}`);

  await uploadBytes(imageRef, file);
  return getDownloadURL(imageRef);
}

async function getFirebaseAuth() {
  const [{ initializeApp, getApps }, { getAuth }] = await Promise.all([
    import("https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js"),
    import("https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js")
  ]);

  const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  return getAuth(app);
}

export async function signInAdmin(email, password) {
  const [{ signInWithEmailAndPassword }, auth] = await Promise.all([
    import("https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js"),
    getFirebaseAuth()
  ]);

  return signInWithEmailAndPassword(auth, email, password);
}

export async function signOutAdmin() {
  const [{ signOut }, auth] = await Promise.all([
    import("https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js"),
    getFirebaseAuth()
  ]);

  return signOut(auth);
}

export async function listenAdminAuth(callback) {
  const [{ onAuthStateChanged }, auth] = await Promise.all([
    import("https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js"),
    getFirebaseAuth()
  ]);

  return onAuthStateChanged(auth, callback);
}
