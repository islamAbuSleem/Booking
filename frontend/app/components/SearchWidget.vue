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
  <form
    class="border-rule bg-surface rounded-md border px-6 py-5 md:rounded-pill sm:px-3 sm:py-3 sm:pl-7"
    novalidate
    @submit.prevent="submit"
  >
    <div class="flex flex-col gap-5 sm:flex-row sm:items-end sm:gap-0">
      <div class="flex min-w-0 flex-1 flex-col gap-1 sm:pr-5">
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

      <div class="flex min-w-0 flex-[1.6] flex-col gap-1 sm:min-w-[280px] sm:border-rule sm:border-l sm:px-5">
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
            class="text-fg min-w-[7.5rem] flex-1 bg-transparent text-sm focus:outline-none"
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
            class="text-fg min-w-[7.5rem] flex-1 bg-transparent text-sm focus:outline-none disabled:opacity-50"
          >
        </div>
      </div>

      <div class="flex flex-col gap-1 sm:min-w-[140px] sm:border-rule sm:border-l sm:px-5">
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
              −
            </button>
            <button
              type="button"
              class="text-fg-muted hover:text-fg flex h-11 w-11 items-center justify-center text-sm disabled:opacity-30"
              :disabled="guests >= 20"
              :aria-label="$t('search.guests') + ' +'"
              @click="incrementGuests"
            >
              +
            </button>
          </span>
        </div>
      </div>

      <button
        type="submit"
        class="btn-pill flex shrink-0 items-center justify-center text-sm font-medium disabled:opacity-60 sm:ml-4"
        :disabled="Boolean(rangeError)"
      >
        {{ $t('search.submit') }}
      </button>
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
</template>
