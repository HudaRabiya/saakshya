// templates.js - writes the complaint draft. Runs only in this browser.

function buildComplaint(info, files) {
  const lines = [];
  lines.push("To,");
  lines.push("The Cyber Crime Officer");
  lines.push("[Write the name of your local police station or cyber cell here - Not verified]");
  lines.push("");
  lines.push("Subject: Complaint about online harassment on " + (info.platform || "[platform]"));
  lines.push("");
  lines.push("Respected Sir/Madam,");
  lines.push("");
  lines.push("I want to report the following incident:");
  lines.push(info.what || "[Describe what happened]");
  lines.push("");
  lines.push("I first noticed it on: " + (info.when || "[date and time]"));
  lines.push("Platform: " + (info.platform || "[platform]"));
  lines.push("Accounts / links involved: " + (info.links || "[usernames or links]"));
  lines.push("");
  lines.push("I have attached " + files.length + " evidence file(s). Their SHA-256 fingerprints are:");
  files.forEach(function (f, i) {
    lines.push((i + 1) + ". " + f.name + " - " + f.hash);
  });
  lines.push("");
  lines.push("I request you to kindly look into this matter and take the necessary action.");
  lines.push("");
  lines.push("Yours sincerely,");
  lines.push("[Your name]");
  lines.push("[Your phone number / email]");
  lines.push("");
  lines.push("Draft generated at (device clock, not verified): " + new Date().toLocaleString());
  lines.push("Note: This is only a draft to help you. It is not legal advice.");
  return lines.join("\n");
}