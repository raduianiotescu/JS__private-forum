import { auth } from "../firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";

export function renderAuthUI(container) {
  container.innerHTML = `
    <div class="form">
      <input id="email" class="input" type="email" placeholder="Email" />
      <input id="password" class="input" type="password" placeholder="Password" />
      <div class="row">
        <button id="btnSignup" class="btn">Sign up</button>
        <button id="btnSignin" class="btn secondary">Sign in</button>
      </div>
      <div id="authMsg" class="meta"></div>
    </div>
  `;

  document.getElementById("btnSignup").addEventListener("click", async () => {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      document.getElementById("authMsg").textContent =
        "Account created, signing in...";
    } catch (err) {
      document.getElementById("authMsg").textContent = err.message;
    }
  });

  document.getElementById("btnSignin").addEventListener("click", async () => {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      document.getElementById("authMsg").textContent = err.message;
    }
  });
}
