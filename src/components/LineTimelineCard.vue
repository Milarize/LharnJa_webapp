<template>
  <article v-if="trip && caregiver" class="line-timeline">
    <div class="summary">
      <div class="summary-title">{{ packageLine }}</div>
      <dl class="summary-rows">
        <div><dt>ชื่อ</dt><dd>{{ trip.elderName }}</dd></div>
        <div><dt>เบอร์โทร</dt><dd>{{ FAMILY.phone }}</dd></div>
        <div><dt>ผู้รับผิดชอบ</dt><dd>{{ caregiver.nickname }} {{ caregiver.name }}</dd></div>
      </dl>
      <div v-if="hospital" class="map-mini">
        <div class="map-mini__label">ตำแหน่งผู้ดูแล · NOSTRA</div>
        <PlaceMap
          :key="`${trip.id}-${mapKey}`"
          :hospitals="[hospital]"
          :selected-id="hospital.id"
          :user="caregiverPoint"
          :confirm="null"
        />
        <p class="map-mini__hint">{{ mapHint }}</p>
      </div>
    </div>

    <ol class="timeline">
      <li
        v-for="(step, index) in steps"
        :key="step"
        class="item"
        :class="{
          'is-done': index < activeIndex,
          'is-active': index === activeIndex,
          'is-todo': index > activeIndex,
        }"
      >
        <div class="time">{{ eventClock(step) || '—' }}</div>
        <div class="rail" aria-hidden="true"><span class="dot" /></div>
        <div class="body">
          <div class="label">{{ statusLabel(step, trip.serviceType) }}</div>
          <div v-if="eventDay(step)" class="day">{{ eventDay(step) }}</div>
        </div>
      </li>
    </ol>

    <p v-if="text" class="status-text">{{ text }}</p>
    <p v-if="caption" class="caption">{{ caption }}</p>
  </article>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import PlaceMap from '@/components/PlaceMap.vue'
  import { caregiverById, hospitalById, tripPlaceName } from '@/domain/data'
  import type { Hospital, TripStatus } from '@/domain/types'
  import { carePackage, FAMILY, statusFlow, statusLabel, viewStatus } from '@/domain/model'
  import { useCareStore } from '@/stores/care'

  const props = defineProps<{
    tripId: string
    status?: TripStatus
    text?: string
    caption?: string
  }>()

  const store = useCareStore()
  const trip = computed(() => store.trips.find(item => item.id === props.tripId))
  const caregiver = computed(() => (trip.value ? caregiverById(trip.value.caregiverId) : undefined))
  const packageLine = computed(() => {
    if (!trip.value?.packageId) return 'บริการดูแลที่โรงพยาบาล'
    const pkg = carePackage(trip.value.packageId)
    return `${pkg.name} ${pkg.lead}`
  })
  const steps = computed(() =>
    trip.value
      ? statusFlow(trip.value.serviceType, trip.value.packageId).filter(step => step !== 'requested')
      : [],
  )
  const activeIndex = computed(() => {
    if (!trip.value) return -1
    const focus = viewStatus(props.status ?? trip.value.status, trip.value.serviceType)
    return steps.value.findIndex(step => step === focus)
  })
  const hospital = computed<Hospital | null>(() => {
    if (!trip.value) return null
    return hospitalById(trip.value.hospitalId) ?? {
      id: trip.value.hospitalId,
      name: tripPlaceName(trip.value),
      short: tripPlaceName(trip.value).slice(0, 18),
      area: '',
      lat: trip.value.placeLat ?? 13.7661,
      lng: trip.value.placeLng ?? 100.5264,
    }
  })
  const focusStatus = computed(() => {
    if (!trip.value) return 'confirmed' as TripStatus
    return viewStatus(props.status ?? trip.value.status, trip.value.serviceType)
  })
  const caregiverPoint = computed(() => {
    const dest = hospital.value
    if (!dest) return { lat: 13.7661, lng: 100.5264 }
    if (focusStatus.value === 'confirmed') {
      return { lat: dest.lat - 0.014, lng: dest.lng - 0.012 }
    }
    return { lat: dest.lat, lng: dest.lng }
  })
  const mapHint = computed(() => {
    if (focusStatus.value === 'confirmed') return 'จำลองตำแหน่งผู้ดูแลระหว่างทาง'
    if (focusStatus.value === 'completed') return 'ผู้ดูแลอยู่ที่โรงพยาบาล · จบนัดแล้ว'
    return 'ผู้ดูแลอยู่ที่จุดนัดโรงพยาบาล'
  })
  const mapKey = computed(() =>
    `${caregiverPoint.value.lat.toFixed(4)},${caregiverPoint.value.lng.toFixed(4)}`,
  )

  function eventAt(status: TripStatus) {
    return trip.value?.timeline.find(item => item.status === status)?.at
  }

  function eventClock(status: TripStatus) {
    const at = eventAt(status)
    if (!at) return ''
    return new Intl.DateTimeFormat('th-TH', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(at))
  }

  function eventDay(status: TripStatus) {
    const at = eventAt(status)
    if (!at) return ''
    const date = new Date(at)
    const day = String(date.getDate()).padStart(2, '0')
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const year = date.getFullYear()
    return `${day} / ${month} / ${year}`
  }
</script>

<style scoped>
  .line-timeline {
    max-width: 100%;
    overflow: hidden;
    border-radius: 16px;
    background: #fff;
    border: 1px solid #d5e0dc;
    font-family: var(--v-font-body);
  }

  .summary {
    margin: 10px;
    padding: 12px;
    border-radius: 12px;
    background: #f3ebe3;
  }

  .summary-title {
    margin-bottom: 8px;
    color: #241c16;
    font-size: 0.95rem;
    font-weight: 700;
    line-height: 1.35;
  }

  .summary-rows {
    margin: 0;
  }

  .summary-rows > div {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    padding: 2px 0;
    font-size: 0.88rem;
  }

  .summary-rows dt {
    color: #6d6256;
  }

  .summary-rows dd {
    margin: 0;
    color: #241c16;
    font-weight: 600;
    text-align: right;
  }

  .map-mini {
    margin-top: 10px;
  }

  .map-mini__label {
    margin-bottom: 6px;
    color: #0e6b62;
    font-size: 0.8rem;
    font-weight: 700;
  }

  .map-mini__hint {
    margin: 6px 0 0;
    color: #6d6256;
    font-size: 0.75rem;
  }

  .map-mini :deep(.place-map) {
    height: 132px;
  }

  .timeline {
    margin: 0;
    padding: 4px 8px 10px;
    list-style: none;
  }

  .item {
    display: grid;
    grid-template-columns: 44px 18px 1fr;
    gap: 6px;
    align-items: start;
    min-height: 46px;
  }

  .time {
    padding-top: 2px;
    color: #6d6256;
    font-size: 0.8rem;
    font-variant-numeric: tabular-nums;
    text-align: right;
  }

  .rail {
    position: relative;
    display: flex;
    justify-content: center;
    min-height: 100%;
  }

  .rail::before {
    content: '';
    position: absolute;
    top: 11px;
    bottom: -6px;
    left: 50%;
    width: 2px;
    transform: translateX(-50%);
    background: #c9d4d0;
  }

  .item:last-child .rail::before {
    display: none;
  }

  .dot {
    position: relative;
    z-index: 1;
    width: 12px;
    height: 12px;
    margin-top: 4px;
    border-radius: 50%;
    border: 2px solid #9aaba6;
    background: #fff;
  }

  .item.is-done .dot {
    border-color: #0e6b62;
    background: #0e6b62;
  }

  .item.is-active .dot {
    border-color: #2f9e44;
    background: #2f9e44;
    box-shadow: 0 0 0 3px rgba(47, 158, 68, 0.18);
  }

  .label {
    color: #6d6256;
    font-size: 0.9rem;
    line-height: 1.3;
  }

  .item.is-active .label {
    color: #241c16;
    font-weight: 700;
  }

  .item.is-done .label {
    color: #0e6b62;
  }

  .day {
    margin-top: 1px;
    color: #8a8074;
    font-size: 0.78rem;
  }

  .status-text {
    margin: 0;
    padding: 0 12px 10px;
    color: #241c16;
    font-size: 0.9rem;
    line-height: 1.4;
  }

  .caption {
    margin: 0;
    padding: 0 12px 10px;
    color: #3f3832;
    font-size: 0.85rem;
  }
</style>
