import "./styles.css";
import { auth } from "./firebase";
import { onAuthStateChanged } from "firebase/auth";
import { renderAuthUI } from "./components/auth";
import { renderMainUI } from "./components/feed";

const app = document.getElementById("app");

app.innerHTML = `
  <div class="container">
    <div class="header">
      <div class="brand">
        <div class="logo">
            <i class="fa-solid fa-comment" style="font-size: 1.6rem;"></i>
        </div>
        <div>
          <div style="font-weight:700">Private Forum</div>
          <div class="meta">A minimalistic groupchat</div>
        </div>
      </div>
      <div id="authArea" class="auth card"></div>
    </div>
    <div id="mainArea"></div>
  </div>
`;

const authArea = document.getElementById("authArea");
const mainArea = document.getElementById("mainArea");

onAuthStateChanged(auth, (user) => {
  if (user) {
    authArea.style.display = "none";
    renderMainUI(mainArea, user);
  } else {
    authArea.style.display = "block";
    renderAuthUI(authArea);
    mainArea.innerHTML = "";
  }
});
