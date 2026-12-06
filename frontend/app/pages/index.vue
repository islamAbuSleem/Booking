<script setup lang="ts">
import { HOTELS } from '~/utils/mock'
import { fetchHotels, isApiFailure } from '~/utils/api'
import type { ApiHotelCard } from '~/utils/api'
import { mockHotelToCard } from '~/utils/hotelAdapters'

const requestUrl = useRequestURL()

useSeoMeta({
  title: () => $t('common.brand'),
  description: () => $t('home.subtitle'),
  ogTitle: () => $t('common.brand'),
  ogDescription: () => $t('home.subtitle'),
  ogType: 'website',
})

// The home page has no query state, so its own origin root is the canonical URL.
useHead({ link: [{ rel: 'canonical', href: `${requestUrl.origin}/` }] })

const HOME_PAGE_SIZE = 6

/**
 * Real list endpoint first. A transport failure means no backend is running, so
 * the page degrades to the mock fixtures; a real API error is rethrown and
 * surfaces instead of being hidden behind fixtures.
 */
const { data: cards } = await useAsyncData<ApiHotelCard[]>(
  'home:featured',
  async () => {
    try {
      const live = await fetchHotels({ page: 1, pageSize: HOME_PAGE_SIZE })
      return live.items
    }
    catch (error: unknown) {
      if (isApiFailure(error)) throw error
      return HOTELS
        .filter(hotel => hotel.status === 'PUBLISHED')
        .slice(0, HOME_PAGE_SIZE)
        .map(mockHotelToCard)
    }
  },
)

const featured = computed(() => (cards.value ?? []).slice(0, 3))

/** Unequal on purpose. A 1:1:1 strip is the generic look this system is arguing with. */
const destinations = computed(() => {
  const seen = new Set<string>()
  const picks: ApiHotelCard[] = []
  for (const card of cards.value ?? []) {
    if (seen.has(card.city)) continue
    seen.add(card.city)
    picks.push(card)
    if (picks.length >= 3) break
  }
  return picks
})

const heroImage = computed(() => featured.value[0]?.coverImage ?? null)
const heroAlt = computed(() => heroImage.value?.altText ?? featured.value[0]?.name ?? '')

/** Trust strip copy keys, in display order. */
const trustItems = [
  'bestPrice',
  'freeCancellation',
  'verifiedReviews',
  'transparentPricing',
] as const

/**
 * Three editorial collections, hardcoded until the API models them. The photography
 * borrows the first featured stays so the tiles are never empty.
 */
const collections = computed(() =>
  ([
    { key: 'winterSun', stays: 12 },
    { key: 'dogFriendly', stays: 12 },
    { key: 'cityWeekends', stays: 12 },
  ] as const).map((collection, index) => ({
    ...collection,
    image: cards.value?.[index]?.coverImage ?? null,
  })),
)

/**
 * The four most-reviewed stays, standing in for "recently" until the API carries review
 * dates. A card with no reviews sorts last and hides its rating line.
 */
const recentlyReviewed = computed(() =>
  [...(cards.value ?? [])]
    .sort((a, b) => b.rating.totalReviews - a.rating.totalReviews)
    .slice(0, 4),
)

/** The three claims below the stays, in display order. */
const valueProps = [
  { index: '01', title: 'valueProps.reviewedTitle', body: 'valueProps.reviewedBody' },
  { index: '02', title: 'valueProps.pricesTitle', body: 'valueProps.pricesBody' },
  { index: '03', title: 'valueProps.flexibleTitle', body: 'valueProps.flexibleBody' },
] as const

const newsletterEmail = ref('')
const newsletterError = ref(false)
const subscribed = ref(false)

/**
 * Front-end only for now: nothing is sent anywhere. `type="email"` is a hint, not a
 * check, so the same rule is applied here before acknowledging.
 */
function subscribe(): void {
  const email = newsletterEmail.value.trim()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    newsletterError.value = true
    return
  }
  newsletterError.value = false
  subscribed.value = true
}
</script>

<template>
  <div>
    <!-- Two-column split: the rule between the columns is the only divider. -->
    <section class="mx-auto max-w-[1280px] px-6 pt-12 pb-20 lg:pt-16 lg:pb-28">
      <div class="grid grid-cols-1 lg:grid-cols-12">
        <div class="order-last flex flex-col justify-center py-10 lg:order-none lg:col-span-7 lg:py-0 lg:pr-10">
          <p class="eyebrow">
            {{ $t('home.eyebrow') }}
          </p>

          <i18n-t
            keypath="home.title"
            tag="h1"
            class="font-display mt-5 text-[clamp(4rem,6vw,4.75rem)] leading-[1.02] font-light tracking-[-0.02em]"
          >
            <template #accent>
              <em class="text-accent italic">{{ $t('home.titleAccent') }}</em>
            </template>
          </i18n-t>

          <p class="text-fg-muted mt-6 max-w-[52ch] text-[18px] leading-relaxed">
            {{ $t('home.subtitle') }}
          </p>

          <!-- The primary conversion control, given the room it needs. -->
          <div class="mt-10">
            <SearchWidget />
          </div>
        </div>

        <div class="order-first lg:order-none lg:col-span-5 lg:border-l lg:border-rule lg:pl-10">
          <figure
            v-if="heroImage"
            class="relative aspect-[4/3] lg:aspect-auto lg:h-full"
          >
            <img
              :src="heroImage.url"
              :alt="heroAlt"
              :width="heroImage.width"
              :height="heroImage.height"
              fetchpriority="high"
              decoding="async"
              class="h-full w-full object-cover"
            >
            <figcaption class="bg-surface border-rule absolute bottom-4 left-4 max-w-[260px] border p-4">
              <p class="text-fg-muted text-label uppercase">
                {{ $t('home.editorsPick') }}
              </p>
              <p class="font-display mt-1 text-lg leading-snug">
                {{ featured[0]?.name }}
              </p>
            </figcaption>
          </figure>
          <div
            v-else
            class="bg-surface-alt aspect-[4/3] lg:aspect-auto lg:h-full"
            aria-hidden="true"
          />
        </div>
      </div>
    </section>

    <!-- Trust strip: the four claims in one line, ruled top and bottom. -->
    <section class="bg-surface border-rule border-y">
      <ul
        class="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-8 gap-y-2 px-6 py-4 sm:justify-between"
      >
        <li
          v-for="item in trustItems"
          :key="item"
          class="font-narrow text-label text-fg-muted uppercase"
        >
          {{ $t(`trust.${item}`) }}
        </li>
      </ul>
    </section>

    <section class="mx-auto max-w-[1280px] px-6 py-20 lg:py-24">
      <p class="eyebrow">
        {{ $t('collections.eyebrow') }}
      </p>
      <h2 class="font-display text-display-l mt-3">
        {{ $t('collections.heading') }}
      </h2>

      <div class="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-[1.4fr_1fr_1fr]">
        <NuxtLink
          v-for="collection in collections"
          :key="collection.key"
          to="/hotels"
          class="relative block h-[340px] overflow-hidden"
        >
          <img
            v-if="collection.image"
            :src="collection.image.url"
            alt=""
            :width="collection.image.width"
            :height="collection.image.height"
            loading="lazy"
            decoding="async"
            class="h-full w-full object-cover"
          >
          <div
            v-else
            class="bg-surface-alt h-full w-full"
          />

          <div
            class="absolute inset-0"
            style="background-image: var(--gradient-photo-overlay)"
          />

          <div class="absolute right-0 bottom-0 left-0 p-5">
            <p class="font-mono text-fg-inv text-xs tracking-[0.04em] uppercase">
              {{ $t('collections.stays', { count: collection.stays }) }}
            </p>
            <p class="font-display text-fg-inv mt-1 text-[28px] leading-tight">
              {{ $t(`collections.${collection.key}`) }}
            </p>
          </div>
        </NuxtLink>
      </div>
    </section>

    <section class="mx-auto max-w-[1280px] px-6 pb-24">
      <p class="eyebrow">
        {{ $t('home.recentlyReviewedEyebrow') }}
      </p>
      <h2 class="font-display text-display-l mt-3">
        {{ $t('home.recentlyReviewed') }}
      </h2>

      <div class="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <HotelCard
          v-for="hotel in recentlyReviewed"
          :key="hotel.id"
          :hotel="hotel"
          variant="recent"
        />
      </div>
    </section>

    <section class="mx-auto max-w-[1280px] px-6 pb-24">
      <div class="border-rule mb-8 flex items-end justify-between gap-6 border-b pb-4">
        <div>
          <h2 class="font-display text-display-l">
            {{ $t('home.featured') }}
          </h2>
          <p class="text-fg-muted mt-2 text-sm">
            {{ $t('home.featuredHint') }}
          </p>
        </div>
        <NuxtLink
          to="/hotels"
          class="text-link shrink-0 text-sm underline-offset-4 hover:underline"
        >
          {{ $t('home.browseAll') }}
        </NuxtLink>
      </div>

      <div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        <HotelCard
          v-for="hotel in featured"
          :key="hotel.id"
          :hotel="hotel"
        />
      </div>
    </section>

    <section class="mx-auto max-w-[1280px] px-6 pb-24">
      <div class="mb-8">
        <h2 class="font-display text-display-l">
          {{ $t('home.destinations') }}
        </h2>
        <p class="prose-70 text-fg-muted mt-3 text-sm">
          {{ $t('home.destinationsHint') }}
        </p>
      </div>

      <div class="grid grid-cols-1 gap-6 md:grid-cols-5">
        <NuxtLink
          v-for="(hotel, index) in destinations"
          :key="hotel.id"
          :to="`/hotels?city=${encodeURIComponent(hotel.city)}`"
          class="group relative block overflow-hidden"
          :class="index === 0 ? 'md:col-span-3' : 'md:col-span-1'"
        >
          <img
            v-if="hotel.coverImage"
            :src="hotel.coverImage.url"
            :alt="`${hotel.city}, ${hotel.country}`"
            :width="hotel.coverImage.width"
            :height="hotel.coverImage.height"
            loading="lazy"
            decoding="async"
            class="aspect-[4/3] w-full object-cover"
          >
          <div class="absolute inset-0 bg-surface-inv/75" />
          <div class="absolute right-0 bottom-0 left-0 p-5 text-white">
            <p class="text-label uppercase">{{ hotel.country }}</p>
            <p class="font-display mt-1 text-2xl">{{ hotel.city }}</p>
          </div>
        </NuxtLink>
      </div>
    </section>

    <!-- Value props: three claims divided by hairlines, not boxed as cards. -->
    <section class="mx-auto max-w-[1280px] px-6 pb-24">
      <div class="grid grid-cols-1 md:grid-cols-3">
        <div
          v-for="(item, index) in valueProps"
          :key="item.index"
          class="py-6 md:py-0 md:pr-8"
          :class="index > 0 ? 'border-rule border-t md:border-t-0 md:border-l md:pl-8' : ''"
        >
          <p class="font-mono text-fg-muted text-xs">
            {{ item.index }}
          </p>
          <h3 class="font-display mt-3 text-[22px] leading-snug">
            {{ $t(item.title) }}
          </h3>
          <p class="text-fg-muted mt-2 text-sm">
            {{ $t(item.body) }}
          </p>
        </div>
      </div>
    </section>

    <!-- Newsletter: dark ink band. Front-end only, no request is made. -->
    <section class="bg-surface-inv text-fg-inv">
      <div class="mx-auto grid max-w-[1280px] grid-cols-1 gap-8 px-6 py-16 lg:grid-cols-2 lg:items-end lg:py-20">
        <h2 class="font-display text-display-l">
          {{ $t('newsletter.heading') }}
        </h2>

        <div>
          <form
            v-if="!subscribed"
            class="flex flex-col gap-3"
            novalidate
            @submit.prevent="subscribe"
          >
            <div class="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div class="flex-1">
                <label
                  for="newsletter-email"
                  class="text-label text-fg-muted uppercase"
                >
                  {{ $t('newsletter.emailLabel') }}
                </label>
                <input
                  id="newsletter-email"
                  v-model="newsletterEmail"
                  type="email"
                  :placeholder="$t('newsletter.emailPlaceholder')"
                  :aria-invalid="newsletterError"
                  :aria-describedby="newsletterError ? 'newsletter-error' : undefined"
                  class="text-fg-inv placeholder:text-fg-subtle mt-2 w-full border-b bg-transparent pb-2 text-sm focus:outline-none"
                  :class="newsletterError ? 'border-danger' : 'border-rule focus:border-fg-inv'"
                >
              </div>
              <button
                type="submit"
                class="btn-pill shrink-0 text-sm font-medium"
              >
                {{ $t('newsletter.subscribe') }}
              </button>
            </div>

            <p
              v-if="newsletterError"
              id="newsletter-error"
              role="alert"
              class="text-danger-wash text-sm"
            >
              {{ $t('newsletter.invalid') }}
            </p>
          </form>

          <p
            v-else
            role="status"
            class="text-fg-inv"
          >
            {{ $t('newsletter.thanks') }}
          </p>

          <p class="text-fg-muted mt-3 text-xs">
            {{ $t('newsletter.demoNote') }}
          </p>
        </div>
      </div>
    </section>
  </div>
</template>
