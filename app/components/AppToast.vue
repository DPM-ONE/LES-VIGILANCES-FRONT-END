<template>
  <Teleport to="body">
    <div class="toast-container">
      <TransitionGroup name="toast">
        <div
          v-for="t in toasts"
          :key="t.id"
          class="toast"
          :class="`toast-${t.type}`"
          @click="remove(t.id)"
        >
          <!-- Icône -->
          <div class="toast-icon">
            <svg
              v-if="t.type === 'success'"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="9 12 11 14 15 10" />
            </svg>
            <svg
              v-else-if="t.type === 'error'"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <svg
              v-else-if="t.type === 'warning'"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path
                d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
              />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            <svg
              v-else
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
          </div>

          <!-- Contenu -->
          <div class="toast-body">
            <div v-if="t.title" class="toast-title">{{ t.title }}</div>
            <div class="toast-message">{{ t.message }}</div>
          </div>

          <!-- Fermer -->
          <button class="toast-close" @click.stop="remove(t.id)">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>

          <!-- Barre de progression -->
          <div class="toast-progress">
            <div
              class="toast-progress-bar"
              :style="{ animationDuration: `${t.duration}ms` }"
            />
          </div>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
// Auto-import Nuxt — pas besoin d'import explicite
const { toasts, remove } = useToastStore();
</script>

<style scoped>
.toast-container {
  position: fixed;
  top: 24px;
  right: 24px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 360px;
  pointer-events: none;
}

.toast {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 12px;
  background: #fff;
  box-shadow:
    0 4px 24px rgba(0, 0, 0, 0.12),
    0 1px 4px rgba(0, 0, 0, 0.08);
  border: 1px solid transparent;
  position: relative;
  overflow: hidden;
  pointer-events: all;
  cursor: pointer;
  animation: toastIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.toast-success {
  border-color: rgba(0, 154, 68, 0.25);
}
.toast-error {
  border-color: rgba(206, 17, 38, 0.25);
}
.toast-warning {
  border-color: rgba(247, 208, 0, 0.4);
}
.toast-info {
  border-color: rgba(59, 130, 246, 0.25);
}

.toast-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  margin-top: 1px;
}
.toast-icon svg {
  width: 20px;
  height: 20px;
}

.toast-success .toast-icon {
  color: #009a44;
}
.toast-error .toast-icon {
  color: #ce1126;
}
.toast-warning .toast-icon {
  color: #c4a600;
}
.toast-info .toast-icon {
  color: #3b82f6;
}

.toast-body {
  flex: 1;
  min-width: 0;
}

.toast-title {
  font-family: "Syne", sans-serif;
  font-size: 0.875rem;
  font-weight: 700;
  color: #111827;
  margin-bottom: 2px;
}

.toast-message {
  font-size: 0.825rem;
  color: #4b5563;
  line-height: 1.4;
}

.toast-close {
  background: none;
  border: none;
  cursor: pointer;
  color: #9ca3af;
  padding: 0;
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  margin-top: 2px;
  transition: color 0.15s;
  display: flex;
  align-items: center;
  justify-content: center;
}
.toast-close:hover {
  color: #dc2626;
}
.toast-close svg {
  width: 14px;
  height: 14px;
}

.toast-progress {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: rgba(0, 0, 0, 0.06);
}

.toast-progress-bar {
  height: 100%;
  animation: toastProgress linear forwards;
  transform-origin: left;
}

.toast-success .toast-progress-bar {
  background: #009a44;
}
.toast-error .toast-progress-bar {
  background: #ce1126;
}
.toast-warning .toast-progress-bar {
  background: #f7d000;
}
.toast-info .toast-progress-bar {
  background: #3b82f6;
}

@keyframes toastProgress {
  from {
    width: 100%;
  }
  to {
    width: 0%;
  }
}

@keyframes toastIn {
  from {
    opacity: 0;
    transform: translateX(24px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

/* Transitions TransitionGroup */
.toast-enter-active {
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.toast-leave-active {
  transition: all 0.2s ease;
}
.toast-enter-from {
  opacity: 0;
  transform: translateX(100%) scale(0.9);
}
.toast-leave-to {
  opacity: 0;
  transform: translateX(60px);
  max-height: 0;
  padding: 0;
  margin: 0;
}
.toast-move {
  transition: transform 0.3s ease;
}
</style>
