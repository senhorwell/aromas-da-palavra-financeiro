// ⚠️ SUBSTITUA as configurações abaixo pelas suas do Firebase Console
// Vá em: console.firebase.google.com > Seu projeto > Configurações > Adicionar app web

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCQy7-oOg4ZLY8XxJ_fbsVx0FT4WTIO4pE",
  authDomain: "aromas-da-palavra-financeiro.firebaseapp.com",
  projectId: "aromas-da-palavra-financeiro",
  storageBucket: "aromas-da-palavra-financeiro.firebasestorage.app",
  messagingSenderId: "217617981081",
  appId: "1:217617981081:web:61f0e5baf03d0d4ffaa208",
  measurementId: "G-K96Z4E3L9V"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
