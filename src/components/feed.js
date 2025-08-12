import { auth, db } from "../firebase";
import { signOut } from "firebase/auth";
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { escapeHtml } from "./helpers";

export function renderMainUI(container, user) {
  container.innerHTML = `
    <div class="card">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:24px;">
        <div style="display:flex;gap:12px;align-items:center;margin-right: 24px;">
          <div class="avatar">${
            user.displayName
              ? user.displayName.charAt(0).toUpperCase()
              : user.email.charAt(0).toUpperCase()
          }</div>
          <div>
            <div style="font-weight:700">${user.displayName || user.email}</div>
            <div class="meta">Logged in</div>
          </div>
        </div>
        <div>
          <button id="btnLogout" class="btn secondary" style="margin-left:auto;">Log out</button>
        </div>
      </div>

      <div style="margin-top:12px">
        <div style="display:flex;gap:8px">
          <input id="postInput" class="input" placeholder="Write something..." />
          <button id="postBtn" class="btn">Post</button>
        </div>
        <div id="postMsg" class="meta" style="margin-top:8px"></div>
      </div>
    </div>

    <div id="feedArea" class="feed"></div>
  `;

  document.getElementById("btnLogout").addEventListener("click", async () => {
    try {
      await signOut(auth);
    } catch (err) {
      alert("Logout error: " + err.message);
    }
  });

  document.getElementById("postBtn").addEventListener("click", async () => {
    const text = document.getElementById("postInput").value.trim();
    const postMsg = document.getElementById("postMsg");
    if (!text) {
      postMsg.textContent = "Write something before posting.";
      return;
    }
    try {
      await addDoc(collection(db, "posts"), {
        uid: user.uid,
        author: user.displayName || user.email,
        text,
        createdAt: serverTimestamp(),
      });
      document.getElementById("postInput").value = "";
      postMsg.textContent = "Posted!";
      setTimeout(() => (postMsg.textContent = ""), 1200);
    } catch (err) {
      postMsg.textContent = err.message;
    }
  });

  setupFeed();
}

function setupFeed() {
  const postsQuery = query(
    collection(db, "posts"),
    orderBy("createdAt", "desc")
  );
  const feedArea = document.getElementById("feedArea");
  onSnapshot(
    postsQuery,
    (snapshot) => {
      if (snapshot.empty) {
        feedArea.innerHTML = `<div class="card empty">No posts yet :(</div>`;
        return;
      }
      const html = [];
      snapshot.forEach((doc) => {
        const d = doc.data();
        const createdAt = d.createdAt
          ? new Date(d.createdAt.seconds * 1000).toLocaleString()
          : "just now";
        html.push(`
        <div class="card post">
          <div class="avatar">${(d.author || "U").charAt(0).toUpperCase()}</div>
          <div class="post-body">
            <div style="font-weight:700">${d.author || "Unknown"}</div>
            <div>${escapeHtml(d.text)}</div>
            <div class="post-time">${createdAt}</div>
          </div>
        </div>
      `);
      });
      feedArea.innerHTML = html.join("");
    },
    (err) => {
      feedArea.innerHTML = `<div class="card empty">Feed error: ${err.message}</div>`;
    }
  );
}
