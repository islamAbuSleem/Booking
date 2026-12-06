<script setup lang="ts">
/**
 * The primary conversion control on the site, laid out as one pill bar: destination,
 * a date range, guests, and the Search button. It stacks on mobile and sits on one
 * row from `sm` up. The state and the route it pushes to live here, so the hero
 * embeds this component rather than a second copy of the search logic.
 */
import { localToday } from '~/utils/date'
import { wholeNumber } from '~/utils/format'

const router = useRouter()
const route = useRoute()
const { t } = useI18n()

const destination = ref('')
const checkIn = ref('')
const checkOut = ref('')
const guests = ref(2)

/** Restore from the query string so a shared or reloaded URL reproduces the search. */
onMounted(() => {
  const q = route.query
  destination.value = typeof q.city === 'string' ? q.city : ''
  checkIn.value = typeof q.checkIn === 'string' ? q.checkIn : ''
  checkOut.value = typeof q.checkOut === 'string' ? q.checkOut : ''
  const g = Number.parseInt(typeof q.guests === 'string' ? q.guests : '', 10)
  if (Number.isFinite(g) && g > 0) guests.value = Math.min(g, 20)
})

/** Checkout cannot precede check-in, so it stays disabled until check-in is set. */
const checkOutEnabled = computed(() => checkIn.value.length > 0)

const rangeError = computed(() => {
  if (!checkIn.value || !checkOut.value) return ''
  return checkOut.value > checkIn.value ? '' : t('search.invalidRange')
})

const today = localToday()

const incrementGuests = (): void => {
  guests.value = Math.min(20, guests.value + 1)
}

const decrementGuests = (): void => {
  guests.value = Math.max(1, guests.value - 1)
}

const submit = async (): Promise<void> => {
  if (rangeError.value) return
  await router.push({
    path: '/hotels',
    query: {
      ...(destination.value ? { city: destination.value } : {}),
      ...(checkIn.value ? { checkIn: checkIn.value } : {}),
      ...(checkOut.value ? { checkOut: checkOut.value } : {}),
      guests: String(guests.value),
    },
  })
}
</script>

<template>
  <!--
    The container is the wrapper, not the form: `@container` styles only apply to
    descendants, so a form cannot query its own width for its own radius/padding.
  -->
  <div class="@container">
    <form
      class="border-rule bg-surface rounded-2xl border px-6 py-4 @3xl:rounded-pill @3xl:px-3 @3xl:py-3 @3xl:pl-7"
      novalidate
      @submit.prevent="submit"
    >
      <div class="flex flex-col gap-4 @3xl:flex-row @3xl:items-center @3xl:gap-3">
        <div class="flex min-w-0 flex-col gap-1 @3xl:min-w-[180px] @3xl:flex-[1.2] @3xl:pr-5">
          <label
            for="search-destination"
            class="text-fg-muted text-label uppercase"
          >
            {{ $t('search.destination') }}
          </label>
          <input
            id="search-destination"
            v-model="destination"
            type="search"
            :placeholder="$t('search.destinationPlaceholder')"
            class="text-fg placeholder:text-fg-subtle border-rule focus:border-accent w-full border-b bg-transparent pt-1 pb-2 text-sm focus:outline-none"
          >
        </div>

        <!--
        Below @3xl this wrapper is the second row: dates and guests side by side,
        then the button. From @xl the button sits beside them; from @3xl both
        wrappers dissolve so every field is a direct child of the single row.
      -->
        <div class="grid grid-cols-1 gap-4 @xl:grid-cols-[1fr_auto] @xl:items-center @xl:gap-3 @3xl:contents">
          <div class="grid min-w-0 grid-cols-1 gap-4 @md:grid-cols-2 @3xl:contents">
            <div class="flex min-w-0 flex-col gap-1 @3xl:min-w-[240px] @3xl:flex-[1.6] @3xl:border-rule @3xl:border-l @3xl:px-5">
              <span
                id="search-dates-label"
                class="text-fg-muted text-label uppercase"
              >
                {{ $t('search.dates') }}
              </span>
              <div
                role="group"
                aria-labelledby="search-dates-label"
                class="border-rule focus-within:border-accent flex items-center gap-1 border-b pb-2"
              >
                <input
                  id="search-check-in"
                  v-model="checkIn"
                  type="date"
                  :min="today"
                  :aria-label="$t('search.checkIn')"
                  class="text-fg w-full min-w-0 flex-1 bg-transparent text-sm focus:outline-none"
                >
                <span
                  aria-hidden="true"
                  class="text-fg-subtle"
                >–</span>
                <input
                  id="search-check-out"
                  v-model="checkOut"
                  type="date"
                  :min="checkIn || today"
                  :disabled="!checkOutEnabled"
                  :aria-label="$t('search.checkOut')"
                  :aria-invalid="Boolean(rangeError)"
                  :aria-describedby="rangeError ? 'search-range-error' : undefined"
                  class="text-fg w-full min-w-0 flex-1 bg-transparent text-sm focus:outline-none disabled:opacity-50"
                >
              </div>
            </div>

            <div class="flex min-w-0 flex-col gap-1 @3xl:min-w-[170px] @3xl:border-rule @3xl:border-l @3xl:px-5">
              <span
                id="search-guests-label"
                class="text-fg-muted text-label uppercase"
              >
                {{ $t('search.guests') }}
              </span>
              <div
                role="group"
                aria-labelledby="search-guests-label"
                class="border-rule focus-within:border-accent flex items-center justify-between gap-2 border-b pb-1"
              >
                <span class="tabular text-sm">
                  {{ $t('search.guestsMany', { count: wholeNumber(guests) }) }}
                </span>
                <span class="flex items-center">
                  <button
                    type="button"
                    class="text-fg-muted hover:text-fg flex h-11 w-11 items-center justify-center text-sm disabled:opacity-30"
                    :disabled="guests <= 1"
                    :aria-label="$t('search.guests') + ' −'"
                    @click="decrementGuests"
                  >
                    <span class="border-rule rounded-pill flex h-8 w-8 items-center justify-center border">
                      −
                    </span>
                  </button>
                  <button
                    type="button"
                    class="text-fg-muted hover:text-fg flex h-11 w-11 items-center justify-center text-sm disabled:opacity-30"
                    :disabled="guests >= 20"
                    :aria-label="$t('search.guests') + ' +'"
                    @click="incrementGuests"
                  >
                    <span class="border-rule rounded-pill flex h-8 w-8 items-center justify-center border">
                      +
                    </span>
                  </button>
                </span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            class="btn-pill font-narrow flex h-12 w-full shrink-0 items-center justify-center gap-2 px-7 text-sm font-medium tracking-[.06em] uppercase disabled:opacity-60 @xl:w-auto @xl:min-w-[132px]"
            :disabled="Boolean(rangeError)"
          >
            <svg
              viewBox="0 0 16 16"
              width="16"
              height="16"
              aria-hidden="true"
              focusable="false"
              class="shrink-0"
            >
              <circle
                cx="6.75"
                cy="6.75"
                r="4.25"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
              />
              <path
                d="M10 10l3.5 3.5"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
              />
            </svg>
            {{ $t('search.submit') }}
          </button>
        </div>
      </div>

      <p
        v-if="rangeError"
        id="search-range-error"
        role="alert"
        class="text-danger mt-3 text-sm"
      >
        {{ rangeError }}
      </p>
    </form>
  </div>
</template>
