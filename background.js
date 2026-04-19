chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get("fbi_dash_notes", (result) => {
    if (!result.fbi_dash_notes) {
      chrome.storage.local.set({ fbi_dash_notes: [] });
    }
  });
});
