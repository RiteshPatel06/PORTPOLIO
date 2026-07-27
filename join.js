import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, collection, addDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-analytics.js";

const firebaseConfig = {
  apiKey: "AIzaSyBWDtpzUNgMJ6spE8syvA6sxWO8k-afVAM",
  authDomain: "portpolip-data.firebaseapp.com",
  projectId: "portpolip-data",
  storageBucket: "portpolip-data.firebasestorage.app",
  messagingSenderId: "1035081476534",
  appId: "1:1035081476534:web:ee218abe9522961fecb917",
  measurementId: "G-44V8979Z55"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);

const form = document.getElementById("myForm");
if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const phone = document.getElementById("phone").value;

    try {
      await addDoc(collection(db, "users"), {
        name,
        email,
        phone,
        createdAt: new Date()
      });

      alert("Saved! Your message has been sent.");
      form.reset();
    } catch (error) {
      console.error("Error adding document: ", error);
      alert("Error saving your message. Please try again.");
    }
  });
}