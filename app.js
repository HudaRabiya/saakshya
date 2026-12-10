// app.js - makes the buttons work. Everything stays on this device.

let fileResults = [];

const fileInput = document.getElementById("file-input");
const fileList = document.getElementById("file-list");
const reportBox = document.getElementById("report");
const complaintBox = document.getElementById("complaint");

// 1. When files are chosen, make a fingerprint for each one
fileInput.addEventListener("change", async function () {
  fileList.textContent = "";
  fileResults = [];
  const files = Array.from(fileInput.files);

  if (files.length === 0) {
    fileList.textContent = "No files selected.";
    return;
  }

  for (const file of files) {
    const item = document.createElement("div");
    item.className = "file-item";
    item.textContent = "Making fingerprint for " + file.name + "...";
    fileList.appendChild(item);

    if (file.size > 100 * 1024 * 1024) {
      const warn = document.createElement("p");
      warn.className = "warning";
      warn.textContent = "Large file: this may take some time.";
      fileList.appendChild(warn);
    }

    const hash = await hashFile(file);
    const result = {
      name: file.name,
      size: formatSize(file.size),
      type: file.type || "unknown",
      modified: new Date(file.lastModified).toLocaleString() + " (device-reported)",
      hash: hash
    };
    fileResults.push(result);

    item.textContent = "";
    addLine(item, "File: " + result.name);
    addLine(item, "Size: " + result.size + " | Type: " + result.type);
    addLine(item, "Last modified: " + result.modified);
    const h = addLine(item, "SHA-256: " + result.hash);
    h.className = "hash";
  }
});

// helper: adds one safe line of text
function addLine(parent, text) {
  const p = document.createElement("p");
  p.style.margin = "4px 0";
  p.textContent = text;
  parent.appendChild(p);
  return p;
}

// 2. Make the evidence report
document.getElementById("make-report").addEventListener("click", function () {
  const info = {
    what: document.getElementById("what").value,
    when: document.getElementById("when").value,
    platform: document.getElementById("platform").value,
    links: document.getElementById("links").value
  };

  reportBox.textContent = "";
  addLine(reportBox, "Generated at (device clock, not verified): " + new Date().toLocaleString());
  addLine(reportBox, "What happened: " + (info.what || "-"));
  addLine(reportBox, "First noticed: " + (info.when || "-"));
  addLine(reportBox, "Platform: " + (info.platform || "-"));
  addLine(reportBox, "Usernames / links: " + (info.links || "-"));
  addLine(reportBox, "Number of files: " + fileResults.length);

  fileResults.forEach(function (f, i) {
    const box = document.createElement("div");
    box.className = "file-item";
    addLine(box, (i + 1) + ". " + f.name + " (" + f.size + ")");
    addLine(box, "Last modified: " + f.modified);
    const h = addLine(box, "SHA-256: " + f.hash);
    h.className = "hash";
    reportBox.appendChild(box);
  });

  const note = addLine(reportBox, "This record helps organise evidence for reporting. It is not legal advice and is not legally valid, certified or tamper-proof.");
  note.className = "warning";

  if (typeof buildComplaint === "function") {
    complaintBox.value = buildComplaint(info, fileResults);
  } else {
    complaintBox.value = "Complaint draft will appear here (templates.js coming next).";
  }
});

// 3. Print button
document.getElementById("print-btn").addEventListener("click", function () {
  window.print();
});

// 4. Copy button
document.getElementById("copy-btn").addEventListener("click", function () {
  navigator.clipboard.writeText(complaintBox.value).then(function () {
    alert("Complaint draft copied!");
  });
});

// Quick Exit: hide this page fast and clear what was typed
function quickExit() {
  document.body.textContent = "";
  window.location.replace("https://www.google.com");
}
document.getElementById("quick-exit").addEventListener("click", quickExit);
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") quickExit();
});

// 5. Privacy Proof: shows if the internet is on or off (checked only on this device)
const privacyBox = document.getElementById("privacy-section");
const netStatus = document.getElementById("net-status");
function showNetStatus() {
  if (navigator.onLine) {
    netStatus.textContent = "🌐 Internet is ON. Try switching it off: Sakshya will keep working.";
    netStatus.style.color = "#fbbf24";
    privacyBox.style.borderColor = "rgba(56, 189, 248, 0.25)";
    privacyBox.style.boxShadow = "0 10px 30px rgba(0, 0, 0, 0.45)";
  } else {
    netStatus.textContent = "✅ Internet is OFF. Your files are only on this device. Nothing can be sent anywhere.";
    netStatus.style.color = "#34d399";
    privacyBox.style.borderColor = "#34d399";
    privacyBox.style.boxShadow = "0 0 30px rgba(52, 211, 153, 0.6)";
  }
}
window.addEventListener("online", showNetStatus);
window.addEventListener("offline", showNetStatus);
showNetStatus();

// 6. Forget Everything: clears the page. Sakshya never saved anything.
document.getElementById("forget-btn").addEventListener("click", function () {
  fileResults = [];
  fileInput.value = "";
  fileList.textContent = "";
  reportBox.textContent = "";
  complaintBox.value = "";
  ["what", "when", "platform", "links"].forEach(function (id) {
    document.getElementById(id).value = "";
  });
  document.getElementById("forget-msg").textContent =
    "Done! Everything is cleared. Sakshya kept nothing. Close this page and it is all gone.";
});