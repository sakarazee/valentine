// Simple Valentine prank site behavior
const card = document.querySelector('.card');
const noBtn = document.getElementById('noBtn');
const yesBtn = document.getElementById('yesBtn');
const toggle = document.getElementById('togglePrank');

const STORAGE_KEY = 'valentinePrankDisabled';

// Initialize from storage
function initToggle() {
  const disabled = localStorage.getItem(STORAGE_KEY) === 'true';
  toggle.checked = disabled;
  updatePrankState(!disabled);
}

// Enable/disable prank behavior
function updatePrankState(enabled) {
  if (!noBtn) return;
  if (!enabled) {
    // make static and focusable normally
    noBtn.style.position = 'relative';
    noBtn.style.left = '';
    noBtn.style.top = '';
    noBtn.style.transform = '';
    noBtn.removeEventListener('pointerenter', onPointerEnter);
    noBtn.removeEventListener('touchstart', onTouchStart);
    noBtn.removeEventListener('keydown', onKeyDown);
    noBtn.style.cursor = 'pointer';
  } else {
    // restore initial absolute placement inside card
    noBtn.style.position = 'absolute';
    noBtn.style.left = 'calc(50% + 60px)';
    noBtn.style.top = '50%';
    noBtn.style.transform = 'translate(-50%,-50%)';
    noBtn.addEventListener('pointerenter', onPointerEnter);
    noBtn.addEventListener('touchstart', onTouchStart, {passive:false});
    noBtn.addEventListener('keydown', onKeyDown);
    noBtn.style.cursor = 'default';
  }
}

// Movement logic: keep the button inside the card
function moveButton() {
  const containerRect = card.getBoundingClientRect();
  const btnRect = noBtn.getBoundingClientRect();
  const padding = 8;

  const maxLeft = containerRect.width - btnRect.width - padding;
  const maxTop = containerRect.height - btnRect.height - padding;

  if (maxLeft <= 0 || maxTop <= 0) {
    // center fallback
    noBtn.style.left = `50%`;
    noBtn.style.top = `50%`;
    noBtn.style.transform = 'translate(-50%,-50%)';
    return;
  }

  const left = padding + Math.random() * maxLeft;
  const top = padding + Math.random() * maxTop;

  noBtn.style.transform = 'translate(0, 0)';
  noBtn.style.left = `${left}px`;
  noBtn.style.top = `${top}px`;

  // move focus away so keyboard users aren't stuck
  noBtn.blur();
}

function onPointerEnter(e) {
  if (e.isPrimary === false) return;
  moveButton();
}

function onTouchStart(e){
  e.preventDefault(); // avoid synthesized mouse events
  moveButton();
}

function onKeyDown(e){
  if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'Enter') {
    e.preventDefault();
    moveButton();
  }
}

// Yes button: small confetti burst
function onYes(){
  confettiBurst();
  // For screen readers, move focus off button
  yesBtn.blur();
  // Optionally, keep the alert but confetti is nicer:
  setTimeout(() => alert('YAY 💕'), 300);
}

// Lightweight confetti: create small colored divs and animate them
function confettiBurst(count = 18){
  const colors = ['#ff5c8a', '#ffd166', '#9ad3bc', '#8ec5ff', '#d1a7ff'];
  for (let i=0;i<count;i++){
    const el = document.createElement('div');
    el.className = 'confetti';
    el.style.background = colors[Math.floor(Math.random()*colors.length)];
    // start near the yes button's center
    const rect = yesBtn.getBoundingClientRect();
    const startX = rect.left + rect.width/2;
    const startY = rect.top + rect.height/2;
    el.style.left = `${startX}px`;
    el.style.top = `${startY}px`;
    document.body.appendChild(el);

    // random velocity and rotation
    const angle = (Math.random()*Math.PI) - Math.PI/2; // upward spread
    const speed = 80 + Math.random()*180;
    const dx = Math.cos(angle) * speed;
    const dy = Math.sin(angle) * speed - (120 + Math.random()*120);

    const rotate = (Math.random()*720) - 360;
    const duration = 900 + Math.random()*600;

    // animate via JS (simple)
    const start = performance.now();
    requestAnimationFrame(function frame(t){
      const elapsed = t - start;
      const progress = Math.min(1, elapsed / duration);
      el.style.transform = `translate(${dx*progress}px, ${dy*progress + 0.5*600*progress*progress/1000}px) rotate(${rotate*progress}deg)`; // simple gravity
      el.style.opacity = String(1 - progress);
      if (progress < 1) requestAnimationFrame(frame);
      else el.remove();
    });
  }
}

// Wire up listeners
toggle.addEventListener('change', () => {
  const disabled = toggle.checked;
  localStorage.setItem(STORAGE_KEY, String(disabled));
  updatePrankState(!disabled);
});

yesBtn.addEventListener('click', onYes);

// Keep button inside on resize
window.addEventListener('resize', () => {
  const containerRect = card.getBoundingClientRect();
  const btnRect = noBtn.getBoundingClientRect();
  const padding = 8;
  if (btnRect.right > containerRect.right || btnRect.bottom > containerRect.bottom) {
    noBtn.style.left = `50%`;
    noBtn.style.top = `50%`;
    noBtn.style.transform = `translate(-50%,-50%)`;
  }
});

// init
initToggle();