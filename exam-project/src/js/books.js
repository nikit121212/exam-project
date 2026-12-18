import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDoc,
} from "firebase/firestore";
import { auth, db } from "./firebase-config.js";

const booksBody = document.querySelector("#books-body");
const bookForm = document.querySelector("#book-form");
const messageEl = document.querySelector("#book-message");
const logoutBtn = document.querySelector("#logout-btn");

function showMessage(text) {
  if (!messageEl) return;
  messageEl.textContent = text;
  messageEl.classList.remove("hidden");
}

logoutBtn?.addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "./index.html";
});

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "./index.html";
    return;
  }

  const userSnap = await getDoc(doc(db, "users", user.uid));
  if (!userSnap.exists() || userSnap.data().role !== "admin") {
    await signOut(auth);
    window.location.href = "./index.html";
    return;
  }

  loadBooks();
});

async function loadBooks() {
  const snapshot = await getDocs(collection(db, "books"));
  booksBody.innerHTML = "";
  snapshot.forEach((docSnap) => {
    const data = docSnap.data();
    const tr = document.createElement("tr");
    tr.className = "border-t border-accent";
    tr.dataset.id = docSnap.id;
    tr.innerHTML = `
      <td class="p-3" data-field="title">${data.title}</td>
      <td class="p-3" data-field="author">${data.author}</td>
      <td class="p-3" data-field="year">${data.year}</td>
      <td class="p-3" data-field="genre">${data.genre}</td>
      <td class="p-3 flex gap-2">
        <button class="edit-btn px-3 py-1 bg-primary text-surface rounded cursor-pointer">✎</button>
        <button class="save-btn hidden px-3 py-1 bg-green-600 text-surface rounded cursor-pointer">✓</button>
        <button class="delete-btn px-3 py-1 bg-danger text-surface rounded cursor-pointer">✕</button>
      </td>
    `;
    booksBody.appendChild(tr);
  });
}

booksBody?.addEventListener("click", async (e) => {
  const tr = e.target.closest("tr");
  if (!tr) return;
  const id = tr.dataset.id;

  if (e.target.classList.contains("edit-btn")) {
    tr.querySelectorAll("td[data-field]").forEach((td) => {
      td.setAttribute("contenteditable", "true");
      td.classList.add("bg-bg");
    });
    tr.querySelector(".edit-btn").classList.add("hidden");
    tr.querySelector(".save-btn").classList.remove("hidden");
  }

  if (e.target.classList.contains("save-btn")) {
    const title = tr.querySelector('[data-field="title"]').textContent.trim();
    const author = tr.querySelector('[data-field="author"]').textContent.trim();
    const year = parseInt(tr.querySelector('[data-field="year"]').textContent.trim(), 10);
    const genre = tr.querySelector('[data-field="genre"]').textContent.trim();

    await updateDoc(doc(db, "books", id), { title, author, year, genre });
    tr.querySelectorAll("td[data-field]").forEach((td) => {
      td.setAttribute("contenteditable", "false");
      td.classList.remove("bg-bg");
    });
    tr.querySelector(".edit-btn").classList.remove("hidden");
    tr.querySelector(".save-btn").classList.add("hidden");
  }

  if (e.target.classList.contains("delete-btn")) {
    if (confirm("Удалить книгу?")) {
      await deleteDoc(doc(db, "books", id));
      tr.remove();
    }
  }
});

bookForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = bookForm.title.value.trim();
  const author = bookForm.author.value.trim();
  const year = parseInt(bookForm.year.value, 10);
  const genre = bookForm.genre.value.trim();

  try {
    await addDoc(collection(db, "books"), { title, author, year, genre });
    bookForm.reset();
    loadBooks();
  } catch (err) {
    showMessage("Ошибка добавления: " + err.message);
  }
});