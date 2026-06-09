
function toggleMobileMenu() {
  const navLinks = document.getElementById('navLinks');
  const navToggle = document.getElementById('navToggle');

  if (!navLinks || !navToggle) return;
  navLinks.classList.toggle('active');
  navToggle.classList.toggle('active');
}

// Theme toggle functionality
function initThemeToggle() {
  const themeToggle = document.getElementById('themeToggle');
  if (!themeToggle) return;
  
  // Check saved preference or default to 'light'
  const savedTheme = localStorage.getItem('theme') || 'light';
  applyTheme(savedTheme);
  
  themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    applyTheme(newTheme);
    localStorage.setItem('theme', newTheme);
  });
}

function applyTheme(theme) {
  if (theme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
  updateHeroVideo(theme);
}

function updateHeroVideo(theme) {
  const heroVideo = document.querySelector('.hero-video-box video');
  if (!heroVideo) return;
  // Theme-specific video controls can be added here if needed.
}

const slider = document.getElementById("slider");
const afterImage = document.getElementById("afterImage");
const divider = document.getElementById("divider");
const handle = document.getElementById("dividerHandle");
let isDragging = false;

function updateSlider(e) {
  if (!isDragging || !slider || !afterImage || !divider || !handle) return;
  const clientX = e.type.includes("mouse") ? e.clientX : e.touches[0].clientX;
  const rect = slider.getBoundingClientRect();
  let x = clientX - rect.left;
  let percentage = (x / rect.width) * 100;
  percentage = Math.max(0, Math.min(percentage, 100));
  divider.style.left = percentage + "%";
  handle.style.left = percentage + "%";
  afterImage.style.clipPath = `inset(0 0 0 ${percentage}%)`;
}

slider.addEventListener("mousedown", function(e) {
  isDragging = true;
  updateSlider(e);
});
window.addEventListener("mouseup", () => isDragging = false);
window.addEventListener("mousemove", updateSlider);

slider.addEventListener("touchstart", function(e) {
  isDragging = true;
  updateSlider(e);
}, { passive: false });
window.addEventListener("touchend", () => isDragging = false);
window.addEventListener("touchmove", updateSlider, { passive: false });

// initialize position to 50%
divider.style.left = "50%";
handle.style.left = "50%";
afterImage.style.clipPath = "inset(0 0 0 50%)";

window.addEventListener('DOMContentLoaded', initThemeToggle);
