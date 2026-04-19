const NOTE_KEY = "fbi_dash_notes";

async function loadCurrentTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.url) {
    try {
      const url = new URL(tab.url);
      document.getElementById("current-url").textContent = url.hostname || tab.url;
    } catch {
      document.getElementById("current-url").textContent = tab.url;
    }
  }
}

async function loadTabCount() {
  const tabs = await chrome.tabs.query({});
  document.getElementById("tab-count").textContent = tabs.length;
}

async function loadNotes() {
  const result = await chrome.storage.local.get(NOTE_KEY);
  const notes = result[NOTE_KEY] || [];
  document.getElementById("notes-count").textContent = notes.length;
  renderNotes(notes);
}

function renderNotes(notes) {
  const list = document.getElementById("notes-list");
  list.innerHTML = "";
  notes.slice().reverse().forEach((note) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span class="note-text">${escapeHtml(note.text)}</span>
      <span class="note-time">${note.time}</span>
    `;
    list.appendChild(li);
  });
}

function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

async function saveNote() {
  const input = document.getElementById("note-input");
  const text = input.value.trim();
  if (!text) return;

  const result = await chrome.storage.local.get(NOTE_KEY);
  const notes = result[NOTE_KEY] || [];
  notes.push({
    text,
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  });
  await chrome.storage.local.set({ [NOTE_KEY]: notes });
  input.value = "";
  loadNotes();
}

async function clearNotes() {
  await chrome.storage.local.set({ [NOTE_KEY]: [] });
  loadNotes();
}

document.getElementById("save-note").addEventListener("click", saveNote);
document.getElementById("clear-notes").addEventListener("click", clearNotes);
document.getElementById("note-input").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) saveNote();
});

loadCurrentTab();
loadTabCount();
loadNotes();
