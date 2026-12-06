<script setup lang="ts">
const { current: user, isSignedIn, isHost, logout } = useAuth()

const nav = computed(() => [
  { to: '/', label: 'nav.stays' },
  { to: '/hotels', label: 'nav.destinations' },
  { to: '/bookings', label: 'nav.trips' },
  { to: '/messages', label: 'nav.messages' },
  ...(isHost.value ? [{ to: '/dashboard/host', label: 'nav.dashboard' }] : []),
])

/**
 * The footer links, in display order. `#` is honest for the four pages that do not
 * exist yet: a link to `/` would pretend they do.
 */
const footerLinks = [
  { label: 'footer.stays', to: '/hotels' },
  { label: 'footer.destinations', to: '/hotels' },
  { label: 'footer.help', to: '#' },
  { label: 'footer.cancellation', to: '#' },
  { label: 'footer.terms', to: '#' },
  { label: 'footer.privacy', to: '#' },
] as const

/** `LOGOUT` is a plain function so the form never renders a real submit button. */
async function onLogout(): Promise<void> {
  await logout()
  await navigateTo('/')
}

const drawerOpen = ref(false)
const drawerRef = ref<HTMLElement | null>(null)
const drawerTrigger = ref<HTMLElement | null>(null)

async function openDrawer(): Promise<void> {
  drawerOpen.value = true
  await nextTick()
  drawerRef.value?.querySelector<HTMLElement>('a[href], button:not([disabled])')?.focus()
}

async function closeDrawer(): Promise<void> {
  drawerOpen.value = false
  await nextTick()
  drawerTrigger.value?.focus()
}

/**
 * Esc closes, Tab cycles inside the panel. Both matter only while focus is in the
 * drawer, which is where `openDrawer` puts it.
 */
function onDrawerKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault()
    void closeDrawer()
    return
  }
  if (event.key !== 'Tab' || !drawerRef.value) return
  const focusable = [
    ...drawerRef.value.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
  ]
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  if (!first || !last) return
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  }
  else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}
</script>

<template>
  <div class="flex min-h-screen flex-col bg-bg text-fg">
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-accent focus:px-4 focus:py-2 focus:text-surface"
    >
      {{ $t('common.skipToContent') }}
    </a>

    <header class="border-rule bg-bg border-b">
      <div class="mx-auto flex max-w-[1280px] items-center justify-between px-6 py-5">
        <NuxtLink
          to="/"
          class="flex flex-col leading-none"
        >
          <span class="font-display text-xl">{{ $t('common.brand') }}</span>
          <span class="text-fg-muted text-label mt-1">{{ $t('common.brandSince') }}</span>
        </NuxtLink>

        <nav
          class="hidden items-center gap-8 md:flex"
          :aria-label="$t('nav.menu')"
        >
          <NuxtLink
            v-for="item in nav"
            :key="item.to"
            :to="item.to"
            class="text-fg-muted hover:text-fg text-sm transition-colors duration-150"
            active-class="text-fg"
          >
            {{ $t(item.label) }}
          </NuxtLink>
        </nav>

        <div class="flex items-center gap-3 md:gap-5">
          <button
            ref="drawerTrigger"
            type="button"
            class="border-rule text-fg hover:border-fg flex h-10 w-10 items-center justify-center border md:hidden"
            :aria-expanded="drawerOpen"
            aria-controls="mobile-nav"
            :aria-label="$t('nav.menu')"
            @click="openDrawer"
          >
            <svg
              viewBox="0 0 20 20"
              width="18"
              height="18"
              aria-hidden="true"
              focusable="false"
            >
              <path
                d="M3 5h14M3 10h14M3 15h14"
                stroke="currentColor"
                stroke-width="1.5"
              />
            </svg>
          </button>

          <template v-if="isSignedIn">
            <NuxtLink
              to="/dashboard/host/new"
              class="text-link hidden text-sm underline-offset-4 hover:underline md:inline"
            >
              {{ $t('nav.listYourProperty') }}
            </NuxtLink>
            <span class="text-fg-muted text-sm">
              {{ user?.name }}
            </span>
            <BaseButton
              variant="secondary"
              size="sm"
              @click="onLogout"
            >
              {{ $t('nav.signOut') }}
            </BaseButton>
          </template>
          <template v-else>
            <NuxtLink
              to="/dashboard/host/new"
              class="text-link hidden text-sm underline-offset-4 hover:underline md:inline"
            >
              {{ $t('nav.listYourProperty') }}
            </NuxtLink>
            <BaseButton
              variant="primary"
              size="sm"
              to="/login"
            >
              {{ $t('nav.signIn') }}
            </BaseButton>
          </template>
        </div>
      </div>
    </header>

    <!-- Mobile nav: a modal drawer below md. Esc and Tab are handled while it is open. -->
    <div
      v-if="drawerOpen"
      class="md:hidden"
    >
      <div
        class="bg-surface-inv/50 fixed inset-0 z-40"
        @click="closeDrawer"
      />
      <div
        id="mobile-nav"
        ref="drawerRef"
        role="dialog"
        aria-modal="true"
        :aria-label="$t('nav.menu')"
        class="bg-bg border-rule fixed top-0 right-0 z-50 flex h-full w-80 max-w-[85vw] flex-col border-l p-6"
        @keydown="onDrawerKeydown"
      >
        <div class="flex items-center justify-between">
          <span class="font-display text-xl">{{ $t('common.brand') }}</span>
          <button
            type="button"
            class="text-fg-muted hover:text-fg flex h-10 w-10 items-center justify-center"
            :aria-label="$t('common.close')"
            @click="closeDrawer"
          >
            <svg
              viewBox="0 0 20 20"
              width="16"
              height="16"
              aria-hidden="true"
              focusable="false"
            >
              <path
                d="M5 5l10 10M15 5L5 15"
                stroke="currentColor"
                stroke-width="1.5"
              />
            </svg>
          </button>
        </div>

        <nav
          class="mt-8 flex flex-col"
          :aria-label="$t('nav.menu')"
        >
          <NuxtLink
            v-for="item in nav"
            :key="item.to"
            :to="item.to"
            class="border-rule text-fg-muted hover:text-fg border-b py-4 text-lg"
            active-class="text-fg"
            @click="closeDrawer"
          >
            {{ $t(item.label) }}
          </NuxtLink>

          <NuxtLink
            to="/dashboard/host/new"
            class="text-link mt-6 text-sm underline-offset-4 hover:underline"
            @click="closeDrawer"
          >
            {{ $t('nav.listYourProperty') }}
          </NuxtLink>
        </nav>
      </div>
    </div>

    <main
      id="main"
      class="flex-1"
    >
      <slot />
    </main>

    <footer class="border-rule border-t">
      <nav
        class="mx-auto max-w-[1280px] px-6 py-10"
        :aria-label="$t('nav.menu')"
      >
        <ul class="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-3 lg:grid-cols-6">
          <li
            v-for="link in footerLinks"
            :key="link.label"
          >
            <NuxtLink
              :to="link.to"
              class="text-fg-muted hover:text-fg font-mono text-sm underline-offset-4 hover:underline"
            >
              {{ $t(link.label) }}
            </NuxtLink>
          </li>
        </ul>
      </nav>

      <div class="bg-surface-alt border-rule border-t">
        <div class="mx-auto flex max-w-[1280px] flex-wrap items-baseline gap-x-3 gap-y-1 px-6 py-6">
          <span class="font-display text-xl">{{ $t('common.brand') }}</span>
          <span class="text-fg-muted text-label uppercase">{{ $t('common.brandSince') }}</span>
        </div>
      </div>
    </footer>
  </div>
</template>
