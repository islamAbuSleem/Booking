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

        <div class="flex items-center gap-5">
          <template v-if="isSignedIn">
            <NuxtLink
              to="/dashboard/host/new"
              class="text-link text-sm underline-offset-4 hover:underline"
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
              class="text-link text-sm underline-offset-4 hover:underline"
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
