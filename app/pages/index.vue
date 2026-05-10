<template>
  <div class="splash" :class="{ leaving }">
    <div class="splash__bg" />
    <div class="splash__grid" />
    <div class="hex-field" ref="hexFieldRef" />

    <div class="orb orb--1" />
    <div class="orb orb--2" />
    <div class="orb orb--3" />
    <div class="scan-line" />
    <div class="scan-line scan-line--2" />

    <div class="particles" ref="particlesRef" />

    <!-- HUD corners -->
    <div class="hud-frame">
      <div class="corner corner--tl" />
      <div class="corner corner--tr" />
      <div class="corner corner--bl" />
      <div class="corner corner--br" />
    </div>

    <!-- ── CONTENT ── -->
    <div class="splash__content">
      <!-- Logo ring -->
      <div class="logo-ring">
        <div class="ring-outer" />
        <div class="ring-mid" />
        <div class="ring-flag" />
        <div class="dot-orbit dot-orbit--1" />
        <div class="dot-orbit dot-orbit--2" />
        <div class="dot-orbit dot-orbit--3" />
        <div class="logo-inner">
          <img
            src="/images/logo/android-chrome-512x512.png"
            alt="Ministère de la Santé et de la Population"
            class="logo-img"
          />
        </div>
      </div>

      <p class="splash__tag">MSP · République du Congo</p>
      <h1 class="splash__title">Les <em>Vigilances</em></h1>
      <p class="splash__sub">
        Système national de pharmacovigilance — notification des effets
        indésirables médicamenteux et des manifestations post-vaccinales
      </p>

      <!-- Frise tricolore -->
      <div class="flag-stripe">
        <span class="fs-v" /><span class="fs-y" /><span class="fs-r" />
      </div>

      <!-- Progress -->
      <div class="loader-wrap">
        <div class="loader-track">
          <div class="loader-fill" :style="{ width: pct + '%' }">
            <div class="loader-sheen" />
          </div>
        </div>
        <div class="loader-labels">
          <span class="loader-step">{{ stepLabel }}</span>
          <span class="loader-pct">{{ pct }}%</span>
        </div>
      </div>

      <div class="status-dots"><span /><span /><span /></div>
    </div>

    <p class="inst-badge">Ministère de la Santé et de la Population</p>
    <p class="ver-badge">v2.0 · <span>Actif</span></p>
  </div>
</template>
<script setup lang="ts">
definePageMeta({ layout: "auth", middleware: [] });

const router = useRouter();
const authStore = useAuthStore();

if (authStore.isAuthenticated) {
  await navigateTo('/dashboard', { replace: true });
}

const DURATION = 5000;

const pct = ref<number>(0);
const stepLabel = ref<string>("Initialisation du système…");
const leaving = ref<boolean>(false);

const steps: [number, string][] = [
  [0, "Initialisation du système…"],
  [800, "Connexion à la base de données…"],
  [1700, "Chargement des modules…"],
  [2600, "Vérification de la session…"],
  [3400, "Authentification en cours…"],
  [4400, "Système prêt"],
];

onMounted(() => {
  steps.forEach(([delay, label]) => {
    setTimeout(() => {
      stepLabel.value = label;
    }, delay);
  });

  const start = performance.now();

  const tick = (now: number): void => {
    const t = Math.min((now - start) / DURATION, 1);
    const eased = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    pct.value = Math.round(eased * 100);

    if (t < 1) {
      requestAnimationFrame(tick);
    } else {
      leaving.value = true;
      setTimeout(() => router.push(authStore.isAuthenticated ? '/dashboard' : '/login'), 650);
    }
  };

  requestAnimationFrame(tick);
});
onMounted(() => {
  const hexField = document.querySelector(".hex-field") as HTMLElement;
  const hexPos = [
    { top: "6%", left: "4%" },
    { top: "12%", left: "86%" },
    { top: "70%", left: "5%" },
    { top: "76%", left: "83%" },
    { top: "38%", left: "1%" },
    { top: "52%", left: "92%" },
    { top: "4%", left: "44%" },
    { top: "86%", left: "48%" },
    { top: "28%", left: "90%" },
    { top: "60%", left: "2%" },
    { top: "18%", left: "16%" },
    { top: "65%", left: "72%" },
  ];
  hexPos.forEach((p, i) => {
    const el = document.createElement("div");
    el.className = "hex";
    el.style.cssText = `top:${p.top};left:${p.left};--hd:${3 + (i % 4)}s;--hl:${(i * 0.35).toFixed(1)}s`;
    hexField.appendChild(el);
  });

  const particlesEl = document.querySelector(".particles") as HTMLElement;
  const colors = [
    "rgba(0,168,89,.6)",
    "rgba(0,255,178,.5)",
    "rgba(247,208,0,.4)",
    "rgba(206,17,38,.3)",
  ];
  for (let i = 0; i < 30; i++) {
    const p = document.createElement("div");
    p.className = "particle";
    const s = 1.5 + Math.random() * 2.5;
    p.style.cssText = `width:${s}px;height:${s}px;left:${10 + Math.random() * 80}%;bottom:${Math.random() * 45}%;background:${colors[Math.floor(Math.random() * colors.length)]};--pd:${4 + Math.random() * 6}s;--pl:${-Math.random() * 8}s`;
    particlesEl.appendChild(p);
  }

  /* ... progress + steps + router.push comme avant */
});
</script>

<style scoped>
.hex {
  position: absolute;
  width: 52px;
  height: 60px;
  border: 1px solid #00a859;
  clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
  animation: hexA var(--hd, 4s) var(--hl, 0s) ease-in-out infinite alternate;
}
@keyframes hexA {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.particle {
  position: absolute;
  border-radius: 50%;
  opacity: 0;
  animation: pR var(--pd, 6s) var(--pl, 0s) ease-out infinite;
}
@keyframes pR {
  0% {
    opacity: 0;
    transform: translateY(20px) scale(0);
  }
  20% {
    opacity: 0.7;
  }
  80% {
    opacity: 0.25;
  }
  100% {
    opacity: 0;
    transform: translateY(-110px) scale(1.4);
  }
}
/* ── ROOT ── */
.splash {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: #001a0f;
  font-family: "Sora", system-ui, sans-serif;
}

.splash.leaving {
  animation: splashExit 0.65s cubic-bezier(0.76, 0, 0.24, 1) forwards;
}
@keyframes splashExit {
  0% {
    opacity: 1;
    transform: scale(1);
  }
  100% {
    opacity: 0;
    transform: scale(1.05);
  }
}

/* ── BG ── */
.splash__bg {
  position: absolute;
  inset: -40%;
  background:
    radial-gradient(ellipse 80% 60% at 30% 40%, #003d22 0%, transparent 60%),
    radial-gradient(ellipse 60% 80% at 70% 70%, #004d33 0%, transparent 55%),
    radial-gradient(ellipse 100% 100% at 50% 50%, #001a0f 40%, #000d07 100%);
  animation: bgShift 8s ease-in-out infinite alternate;
}
@keyframes bgShift {
  0% {
    transform: translate(0, 0) rotate(0deg);
  }
  50% {
    transform: translate(2%, -3%) rotate(1deg);
  }
  100% {
    transform: translate(-1%, 1.5%) rotate(-0.5deg);
  }
}

/* ── GRID ── */
.splash__grid {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(
    circle,
    rgba(0, 168, 89, 0.18) 1px,
    transparent 1px
  );
  background-size: 36px 36px;
  mask-image: radial-gradient(
    ellipse 70% 70% at 50% 50%,
    black 20%,
    transparent 100%
  );
  animation: gridP 4s ease-in-out infinite;
}
@keyframes gridP {
  0%,
  100% {
    opacity: 0.35;
  }
  50% {
    opacity: 0.75;
  }
}

/* ── HEX FIELD ── */
.hex-field {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  opacity: 0.1;
}

/* ── ORBS ── */
.orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(55px);
  pointer-events: none;
}
.orb--1 {
  width: 460px;
  height: 460px;
  top: -8%;
  left: -10%;
  background: radial-gradient(
    circle,
    rgba(0, 168, 89, 0.22) 0%,
    transparent 70%
  );
  animation: oF1 9s ease-in-out infinite;
}
.orb--2 {
  width: 360px;
  height: 360px;
  bottom: -8%;
  right: -8%;
  background: radial-gradient(
    circle,
    rgba(0, 255, 178, 0.13) 0%,
    transparent 70%
  );
  animation: oF2 11s ease-in-out infinite;
}
.orb--3 {
  width: 260px;
  height: 260px;
  top: 45%;
  left: 58%;
  background: radial-gradient(
    circle,
    rgba(0, 134, 94, 0.18) 0%,
    transparent 70%
  );
  animation: oF3 7s ease-in-out infinite;
}
@keyframes oF1 {
  0%,
  100% {
    transform: translate(0, 0);
  }
  50% {
    transform: translate(7%, 5%);
  }
}
@keyframes oF2 {
  0%,
  100% {
    transform: translate(0, 0);
  }
  50% {
    transform: translate(-5%, -7%);
  }
}
@keyframes oF3 {
  0%,
  100% {
    transform: translate(-50%, -50%);
  }
  50% {
    transform: translate(-42%, -57%);
  }
}

/* ── SCAN LINES ── */
.scan-line {
  position: absolute;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(0, 255, 178, 0.05) 20%,
    rgba(0, 255, 178, 0.16) 50%,
    rgba(0, 255, 178, 0.05) 80%,
    transparent 100%
  );
  animation: scanD 6s linear infinite;
}
.scan-line--2 {
  animation-delay: -3s;
  animation-duration: 9s;
  opacity: 0.4;
}
@keyframes scanD {
  0% {
    top: -2px;
    opacity: 0;
  }
  5% {
    opacity: 1;
  }
  95% {
    opacity: 1;
  }
  100% {
    top: 100%;
    opacity: 0;
  }
}

/* ── PARTICLES ── */
.particles {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

/* ── HUD ── */
.hud-frame {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 520px;
  height: 480px;
  pointer-events: none;
  z-index: 5;
}
.hud-frame::before,
.hud-frame::after {
  content: "";
  position: absolute;
  left: 24px;
  right: 24px;
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(0, 255, 178, 0.1) 30%,
    rgba(0, 255, 178, 0.1) 70%,
    transparent
  );
}
.hud-frame::before {
  top: 0;
}
.hud-frame::after {
  bottom: 0;
}
.corner {
  position: absolute;
  width: 22px;
  height: 22px;
}
.corner::before,
.corner::after {
  content: "";
  position: absolute;
  background: #00ffb2;
  opacity: 0.55;
  animation: cP 3s ease-in-out infinite;
}
.corner::before {
  width: 2px;
  height: 100%;
}
.corner::after {
  width: 100%;
  height: 2px;
}
.corner--tl {
  top: -2px;
  left: -2px;
}
.corner--tr {
  top: -2px;
  right: -2px;
  transform: scaleX(-1);
}
.corner--bl {
  bottom: -2px;
  left: -2px;
  transform: scaleY(-1);
}
.corner--br {
  bottom: -2px;
  right: -2px;
  transform: scale(-1);
}
@keyframes cP {
  0%,
  100% {
    opacity: 0.25;
  }
  50% {
    opacity: 0.8;
  }
}

/* ── CONTENT ── */
.splash__content {
  position: relative;
  z-index: 10;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

/* ── LOGO RING ── */
.logo-ring {
  position: relative;
  width: 180px;
  height: 180px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 44px;
  animation: cFI 0.8s ease-out 0.2s both;
}
.ring-outer {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 1.5px solid transparent;
  background:
    linear-gradient(#001a0f, #001a0f) padding-box,
    conic-gradient(
        from 0deg,
        #00ffb2 0%,
        transparent 40%,
        transparent 60%,
        #00a859 100%
      )
      border-box;
  animation: ringR 3s linear infinite;
}
.ring-mid {
  position: absolute;
  inset: 11px;
  border-radius: 50%;
  border: 1px solid transparent;
  background:
    linear-gradient(#001a0f, #001a0f) padding-box,
    conic-gradient(from 180deg, transparent 0%, #00a859 30%, transparent 70%)
      border-box;
  animation: ringR 5s linear infinite reverse;
  opacity: 0.55;
}
.ring-flag {
  position: absolute;
  inset: 22px;
  border-radius: 50%;
  border: 2px solid transparent;
  background:
    linear-gradient(#001a0f, #001a0f) padding-box,
    conic-gradient(from 0deg, #009a44 0% 33%, #f7d000 33% 66%, #ce1126 66% 100%)
      border-box;
  animation: ringR 8s linear infinite;
  opacity: 0.45;
}
@keyframes ringR {
  to {
    transform: rotate(360deg);
  }
}

.dot-orbit {
  position: absolute;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #00ffb2;
  box-shadow:
    0 0 10px #00ffb2,
    0 0 22px rgba(0, 255, 178, 0.4);
  top: 50%;
  left: 50%;
  transform-origin: 0 0;
}
.dot-orbit--1 {
  animation: dotO 3s linear infinite;
}
.dot-orbit--2 {
  animation: dotO 3s linear infinite;
  animation-delay: -1s;
  opacity: 0.5;
}
.dot-orbit--3 {
  animation: dotO 3s linear infinite;
  animation-delay: -2s;
  opacity: 0.25;
}
@keyframes dotO {
  0% {
    transform: translate(-50%, calc(-85px)) rotate(0deg) translate(85px)
      rotate(0deg);
  }
  100% {
    transform: translate(-50%, calc(-85px)) rotate(360deg) translate(85px)
      rotate(-360deg);
  }
}

.logo-inner {
  position: relative;
  z-index: 2;
  width: 100px;
  height: 100px;
  border-radius: 24px;
  background: linear-gradient(145deg, #0a1e14, #071c2e);
  border: 1px solid rgba(0, 168, 89, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  animation: logoPulse 3s ease-in-out infinite;
}
@keyframes logoPulse {
  0%,
  100% {
    box-shadow: 0 0 25px rgba(0, 168, 89, 0.2);
  }
  50% {
    box-shadow: 0 0 60px rgba(0, 168, 89, 0.55);
  }
}
.logo-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

/* ── TEXT ── */
.splash__tag {
  font-family: "JetBrains Mono", monospace;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.5);
  margin-bottom: 8px;
  animation: cFI 0.7s ease-out 0.55s both;
}
.splash__title {
  font-size: 44px;
  font-weight: 800;
  letter-spacing: -0.04em;
  color: #fff;
  line-height: 1;
  margin-bottom: 10px;
  animation: cFI 0.7s ease-out 0.65s both;
}
.splash__title em {
  font-style: normal;
  background: linear-gradient(135deg, #00ffb2 0%, #00a859 55%, #7fffd4 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
.splash__sub {
  font-size: 13px;
  font-weight: 300;
  color: rgba(255, 255, 255, 0.5);
  max-width: 380px;
  line-height: 1.65;
  animation: cFI 0.7s ease-out 0.75s both;
}

/* ── FLAG ── */
.flag-stripe {
  display: flex;
  gap: 5px;
  width: 220px;
  margin: 22px 0;
  animation: cFI 0.6s ease-out 0.85s both;
}
.flag-stripe span {
  flex: 1;
  height: 3px;
  border-radius: 999px;
}
.fs-v {
  background: #009a44;
}
.fs-y {
  background: #f7d000;
}
.fs-r {
  background: #ce1126;
}

/* ── PROGRESS ── */
.loader-wrap {
  width: 300px;
  animation: cFI 0.7s ease-out 0.9s both;
}
.loader-track {
  width: 100%;
  height: 2px;
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.08);
  overflow: visible;
  position: relative;
}
.loader-fill {
  height: 100%;
  border-radius: 99px;
  background: linear-gradient(90deg, #00a859, #00ffb2);
  position: relative;
  box-shadow: 0 0 12px rgba(0, 255, 178, 0.45);
  transition: width 0.12s linear;
}
.loader-fill::after {
  content: "";
  position: absolute;
  right: -1px;
  top: 50%;
  transform: translateY(-50%);
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #00ffb2;
  box-shadow:
    0 0 0 3px rgba(0, 255, 178, 0.18),
    0 0 18px rgba(0, 255, 178, 0.8);
}
.loader-sheen {
  position: absolute;
  top: -8px;
  left: -20%;
  width: 30%;
  height: calc(100% + 16px);
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.25),
    transparent
  );
  animation: sheen 1.8s ease-in infinite;
  pointer-events: none;
}
@keyframes sheen {
  0% {
    left: -30%;
    opacity: 0;
  }
  15% {
    opacity: 1;
  }
  100% {
    left: 110%;
    opacity: 0;
  }
}
.loader-labels {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
}
.loader-step {
  font-family: "JetBrains Mono", monospace;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.5);
  letter-spacing: 0.04em;
}
.loader-pct {
  font-family: "JetBrains Mono", monospace;
  font-size: 11px;
  color: #00ffb2;
  letter-spacing: 0.04em;
  font-weight: 500;
}

/* ── STATUS DOTS ── */
.status-dots {
  display: flex;
  gap: 6px;
  margin-top: 24px;
  animation: cFI 0.5s ease-out 1s both;
}
.status-dots span {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #00a859;
  animation: sdB 1.2s ease-in-out infinite;
}
.status-dots span:nth-child(2) {
  animation-delay: 0.2s;
}
.status-dots span:nth-child(3) {
  animation-delay: 0.4s;
}
@keyframes sdB {
  0%,
  100% {
    opacity: 0.3;
    transform: scale(0.9);
  }
  50% {
    opacity: 1;
    transform: scale(1.25);
    background: #00ffb2;
  }
}

/* ── BADGES ── */
.inst-badge,
.ver-badge {
  position: absolute;
  bottom: 28px;
  font-family: "JetBrains Mono", monospace;
  font-size: 10px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.4);
  animation: cFI 0.6s ease-out 1.1s both;
}
.inst-badge {
  left: 28px;
}
.ver-badge {
  right: 28px;
}
.ver-badge span {
  color: #00a859;
}

@keyframes cFI {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
