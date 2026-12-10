// nav.js - sidebar menu: shows one section at a time. Works only on this device.

const navButtons = document.querySelectorAll(".nav-btn");
const allSections = document.querySelectorAll("main > section");
const infoBoxes = document.querySelectorAll(".info");
let currentSection = "overview-section";

function showSection(id) {
  currentSection = id;
  allSections.forEach(function (sec) {
    sec.style.display = sec.id === id ? "block" : "none";
  });
  infoBoxes.forEach(function (box) {
    box.style.display = box.dataset.for === id ? "block" : "none";
  });
  navButtons.forEach(function (btn) {
    btn.classList.toggle("active", btn.dataset.target === id && !btn.classList.contains("start-btn"));
  });
  refreshPageTitle();
  window.scrollTo(0, 0);
}

// The title at the top shows the name of the open section
function refreshPageTitle() {
  const btn = document.querySelector('.sidebar .nav-btn[data-target="' + currentSection + '"]');
  if (btn) document.getElementById("page-title").textContent = btn.textContent;
}

navButtons.forEach(function (btn) {
  btn.addEventListener("click", function () { showSection(btn.dataset.target); });
});

// After making the report, jump to the report so the user sees it
document.getElementById("make-report").addEventListener("click", function () {
  showSection("report-section");
});

showSection("overview-section");
