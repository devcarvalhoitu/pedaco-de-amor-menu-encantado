import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

let app: FirebaseApp | undefined;

function firebaseApp(): FirebaseApp {
  if (app) return app;

  const config = {
    apiKey: import.meta.env['VITE_FIREBASE_API_KEY'],
    authDomain: import.meta.env['VITE_FIREBASE_AUTH_DOMAIN'],
    projectId: import.meta.env['VITE_FIREBASE_PROJECT_ID'],
    storageBucket: import.meta.env['VITE_FIREBASE_STORAGE_BUCKET'],
    messagingSenderId: import.meta.env['VITE_FIREBASE_MESSAGING_SENDER_ID'],
    appId: import.meta.env['VITE_FIREBASE_APP_ID'],
    measurementId: import.meta.env['VITE_FIREBASE_MEASUREMENT_ID'],
  };

  const missing = Object.entries(config)
    .filter(([key, value]) => key !== 'measurementId' && !value)
    .map(([key]) => key);

  if (missing.length) {
    throw new Error(`Configuração do Firebase incompleta: ${missing.join(', ')}`);
  }

  app = getApps().length ? getApp() : initializeApp(config);
  return app;
}

/** Use only in browser-side code; never expose service-account credentials. */
export const firebaseAuth = () => getAuth(firebaseApp());
export const firestore = () => getFirestore(firebaseApp());
