<template>
  <article v-if="trip && caregiver" class="line-care-team">
    <header class="head">
      <div class="head-title">Care Team</div>
      <div class="head-sub">เพื่อนดูแล</div>
    </header>

    <div class="body">
      <h2 class="section">ข้อมูลเพื่อนดูแล</h2>
      <div class="photo-wrap">
        <img class="photo" :alt="caregiver.nickname" :src="caregiver.photo">
      </div>
      <div class="identity">
        <div class="nick">
          {{ caregiver.nickname }}
          <VerifiedMark v-if="caregiverVerified(caregiver.badges)" class="ms-1" />
        </div>
        <div class="name">{{ caregiver.name }}</div>
        <div class="tel">{{ phone }}</div>
        <div class="meta">{{ place }}</div>
        <div class="meta">{{ trip.department }}</div>
      </div>

      <hr class="rule">

      <h2 class="section">Onsite Details</h2>
      <p class="package">{{ packageLine }}</p>
      <dl class="rows">
        <div><dt>วันนัด</dt><dd>{{ dmy(trip.date) }}</dd></div>
        <div><dt>เวลานัด</dt><dd>{{ trip.time }}</dd></div>
        <div><dt>ผู้สูงอายุ</dt><dd>{{ trip.elderName }}</dd></div>
        <div><dt>เบอร์ผู้จอง</dt><dd>{{ FAMILY.phone }}</dd></div>
      </dl>

      <div v-if="hospital" class="map-block">
        <div class="map-label">ตำแหน่งผู้ดูแลตอนนี้ · NOSTRA</div>
        <PlaceMap
          :key="`${trip.id}-${mapKey}`"
          :hospitals="[hospital]"
          :selected-id="hospital.id"
          :user="caregiverPoint"
          :confirm="null"
        />
        <p class="map-hint">{{ mapHint }}</p>
      </div>
    </div>

    <footer class="foot">
      <span>JOBID</span>
      <span>#{{ trip.id }}</span>
    </footer>
    <p v-if="caption" class="caption">{{ caption }}</p>
  </article>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import PlaceMap from '@/components/PlaceMap.vue'
  import VerifiedMark from '@/components/VerifiedMark.vue'
  import { caregiverById, hospitalById, tripPlaceName } from '@/domain/data'
  import type { Hospital } from '@/domain/types'
  import { carePackage, caregiverVerified, FAMILY, viewStatus } from '@/domain/model'
  import { useCareStore } from '@/stores/care'

  const props = defineProps<{
    tripId: string
    caption?: string
  }>()

  const store = useCareStore()
  const trip = computed(() => store.trips.find(item => item.id === props.tripId))
  const caregiver = computed(() => (trip.value ? caregiverById(trip.value.caregiverId) : undefined))
  const place = computed(() => (trip.value ? tripPlaceName(trip.value) : ''))
  const phone = '082-495-0536'
  const packageLine = computed(() => {
    if (!trip.value?.packageId) return 'บริการดูแลที่โรงพยาบาล'
    const pkg = carePackage(trip.value.packageId)
    return `${pkg.name} ${pkg.lead}`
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
  const caregiverPoint = computed(() => {
    const dest = hospital.value
    if (!dest || !trip.value) return { lat: 13.7661, lng: 100.5264 }
    const status = viewStatus(trip.value.status, trip.value.serviceType)
    if (status === 'confirmed') {
      return { lat: dest.lat - 0.014, lng: dest.lng - 0.012 }
    }
    return { lat: dest.lat, lng: dest.lng }
  })
  const mapHint = computed(() => {
    if (!trip.value) return ''
    const status = viewStatus(trip.value.status, trip.value.serviceType)
    if (status === 'confirmed') return 'จำลองตำแหน่งผู้ดูแลระหว่างทางไปโรงพยาบาล'
    if (status === 'completed') return 'ผู้ดูแลอยู่ที่โรงพยาบาล · จบนัดแล้ว'
    return 'ผู้ดูแลอยู่ที่จุดนัดโรงพยาบาล'
  })
  const mapKey = computed(() =>
    `${caregiverPoint.value.lat.toFixed(4)},${caregiverPoint.value.lng.toFixed(4)}`,
  )

  function dmy(isoDate: string) {
    const [year, month, day] = isoDate.split('-')
    return `${day}-${month}-${year}`
  }
</script>

<style scoped>
  .line-care-team {
    max-width: 100%;
    overflow: hidden;
    border-radius: 16px;
    background: #fff;
    border: 1px solid #d5e0dc;
    font-family: var(--v-font-body);
  }

  .head {
    padding: 12px 12px 10px;
    background: #0e6b62;
    text-align: center;
  }

  .head-title {
    color: #f0d58c;
    font-size: 1.15rem;
    font-weight: 700;
  }

  .head-sub {
    margin-top: 2px;
    color: #f7e7b4;
    font-size: 0.88rem;
  }

  .body {
    padding: 12px;
  }

  .section {
    margin: 0 0 8px;
    color: #0e6b62;
    font-size: 1rem;
    font-weight: 700;
    text-align: center;
  }

  .photo-wrap {
    display: flex;
    justify-content: center;
    margin-bottom: 8px;
  }

  .photo {
    width: min(100%, 168px);
    aspect-ratio: 4 / 3;
    object-fit: cover;
    border-radius: 8px;
    border: 1px solid #d5e0dc;
    background: #e7f3f1;
  }

  .identity {
    text-align: center;
  }

  .nick {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 1.02rem;
    font-weight: 700;
    color: #241c16;
  }

  .name,
  .meta {
    color: #5b534a;
    font-size: 0.9rem;
    line-height: 1.4;
  }

  .tel {
    margin: 3px 0;
    color: #0e6b62;
    font-weight: 700;
  }

  .rule {
    margin: 12px 0;
    border: 0;
    border-top: 1px solid #d9e5e1;
  }

  .package {
    margin: 0 0 8px;
    color: #241c16;
    font-size: 0.92rem;
    font-weight: 600;
    text-align: center;
    line-height: 1.35;
  }

  .rows {
    margin: 0;
  }

  .rows > div {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    padding: 4px 0;
    font-size: 0.9rem;
  }

  .rows dt {
    color: #5b534a;
  }

  .rows dd {
    margin: 0;
    color: #241c16;
    font-weight: 600;
    text-align: right;
  }

  .map-block {
    margin-top: 12px;
  }

  .map-label {
    margin-bottom: 6px;
    color: #0e6b62;
    font-size: 0.82rem;
    font-weight: 700;
    text-align: center;
  }

  .map-hint {
    margin: 6px 0 0;
    color: #6d6256;
    font-size: 0.78rem;
    text-align: center;
  }

  .map-block :deep(.place-map) {
    height: 150px;
  }

  .foot {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    padding: 8px 10px;
    background: #0e6b62;
    color: #f0d58c;
    font-size: 0.78rem;
    font-weight: 700;
    word-break: break-all;
  }

  .caption {
    margin: 0;
    padding: 8px 12px 10px;
    color: #3f3832;
    font-size: 0.85rem;
  }
</style>
