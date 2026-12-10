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
    netStatus.textContent = t("🌐 Internet is ON. Try switching it off: Sakshya will keep working.");
    netStatus.style.color = "#fbbf24";
    privacyBox.style.borderColor = "rgba(56, 189, 248, 0.25)";
    privacyBox.style.boxShadow = "0 10px 30px rgba(0, 0, 0, 0.45)";
  } else {
    netStatus.textContent = t("✅ Internet is OFF. Your files are only on this device. Nothing can be sent anywhere.");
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
  document.getElementById("scam-text").value = "";
  scamResult.textContent = "";
  ["what", "when", "platform", "links"].forEach(function (id) {
    document.getElementById(id).value = "";
  });
  document.getElementById("forget-msg").textContent =
    t("Done! Everything is cleared. Sakshya kept nothing. Close this page and it is all gone.");
});

// 7. Scam Message Checker: simple rules, runs only on this device
const scamRules = [
  { sign: "Asks for OTP, PIN or password", why: "Banks and real companies never ask for your OTP, PIN or password.",
    test: /\b(otp|pin|password|cvv)\b/i },
  { sign: "Says your account will be blocked or suspended", why: "Scammers scare you so you act fast without thinking.",
    test: /(block|blocked|suspend|suspended|deactivat|freeze|frozen|closed)/i },
  { sign: "Pushes you to hurry", why: "Words like 'urgent' or 'today only' are used to rush you.",
    test: /(urgent|immediately|right now|within 24|today only|last chance|act now|expire)/i },
  { sign: "Prize, lottery or cashback you did not ask for", why: "If you did not enter, you did not win. Free money offers are a common trick.",
    test: /(lottery|prize|winner|\bwon\b|cashback|reward|gift|lucky draw|jackpot)/i },
  { sign: "Asks you to update KYC", why: "KYC update messages with links are a very common scam.",
    test: /\bkyc\b/i },
  { sign: "Asks you to pay a fee to get money", why: "You should never have to pay money to receive money.",
    test: /(processing fee|registration fee|pay .*(fee|charge)|fee to (get|receive|claim)|tax to (get|receive|claim))/i },
  { sign: "Asks you to scan a QR code or approve a UPI request to receive money", why: "Scanning a QR or entering a UPI PIN sends money out. It never brings money in.",
    test: /(scan|qr code|upi|collect request|enter.*pin)/i },
  { sign: "Has a link that is not secure or looks odd", why: "Links starting with http:// or with strange names can steal your details.",
    test: /(http:\/\/|bit\.ly|tinyurl|\.xyz|\.top|\.click|\.info)/i },
  { sign: "Asks you to install an app or share your screen", why: "Screen-sharing apps let a stranger see and control your phone.",
    test: /(anydesk|teamviewer|quicksupport|screen share|install (this|the) app|download (this|the) app|\.apk)/i }
];

const scamResult = document.getElementById("scam-result");
document.getElementById("scam-btn").addEventListener("click", function () {
  const text = document.getElementById("scam-text").value;
  scamResult.textContent = "";

  if (text.trim() === "") {
    addLine(scamResult, "Please paste a message first.");
    return;
  }

  const found = scamRules.filter(function (rule) { return rule.test.test(text); });

  const verdict = addLine(scamResult, "");
  verdict.style.fontWeight = "700";
  verdict.style.fontSize = "1.15rem";
  if (found.length >= 2) {
    verdict.textContent = "⚠️ " + found.length + " warning signs found. This looks like a scam. Do not click links, reply or share any codes.";
    verdict.style.color = "#f87171";
  } else if (found.length === 1) {
    verdict.textContent = "⚠️ 1 warning sign found. Be careful. Check with the company directly using their official number.";
    verdict.style.color = "#fbbf24";
  } else {
    verdict.textContent = "✅ No common scam signs found. Still be careful. This checker cannot catch every scam.";
    verdict.style.color = "#34d399";
  }

  found.forEach(function (rule) {
    const box = document.createElement("div");
    box.className = "file-item";
    const title = addLine(box, "🚩 " + rule.sign);
    title.style.fontWeight = "700";
    addLine(box, rule.why);
    scamResult.appendChild(box);
  });

  const note = addLine(scamResult, "This is a helper, not a guarantee. If you lost money, call 1930 (see section 6).");
  note.className = "hint";
});