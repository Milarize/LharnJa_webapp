<template>
  <div class="status-demo">
    <header class="demo-head">
      <div>
        <p class="eyebrow">เดโมหน้ากำลังดูแล</p>
        <h1>พี่แอนอัปเดตสถานะ · ลูกหลานเห็น Care Team และไทม์ไลน์ใน LINE</h1>
        <p class="lead">ซ้ายคือหน้ากำลังดูแลจริง กดเดินสถานะ ขวาคือแจ้งเตือน LINE ของครอบครัวที่อัปเดตเรื่อย ๆ</p>
      </div>
      <div class="actions">
        <v-btn color="primary" prepend-icon="mdi-play" rounded="lg" @click="prepare">
          เตรียมเดโม
        </v-btn>
        <v-btn prepend-icon="mdi-chat" rounded="lg" variant="outlined" :to="{ name: 'line' }">
          กลับแชท
        </v-btn>
      </div>
    </header>

    <div class="stage" :class="{ 'has-note': showNoteForm }">
      <section class="pane">
        <div class="pane-label">ผู้ให้บริการ · กำลังดูแล</div>
        <div class="phone phone-tall" aria-label="หน้ากำลังดูแลของพี่แอน">
          <div class="phone-status">{{ clock }}</div>
          <div class="phone-bar phone-bar-app">
            <v-icon color="white" icon="mdi-heart-pulse" size="18" />
            <strong>กำลังดูแล</strong>
          </div>
          <div class="phone-screen app-screen">
            <article v-if="live" class="live-job">
              <div class="live-kicker">
                <v-icon icon="mdi-heart-pulse" size="20" />
                กำลังดำเนินการวันนี้
              </div>
              <StatusChip class="mt-3" :service="live.serviceType" :status="live.status" />
              <h2>{{ live.elderName }}</h2>
              <p>{{ dayLabel(live.date) }} · {{ live.time }} น.</p>
              <p class="place">{{ tripPlaceName(live) }} · {{ live.department }}</p>

              <ol v-if="!showNoteForm" class="live-steps">
                <li
                  v-for="(step, index) in liveSteps"
                  :key="step"
                  :class="{ done: index < liveIndex, now: index === liveIndex }"
                >
                  {{ statusLabel(step, live.serviceType) }}
                </li>
              </ol>

              <div v-else class="note-block">
                <p class="note-hint">ถึงขั้นช่วยฟังหมอแล้ว จดอาการแล้วส่งสรุปให้ลูกหลาน</p>
                <FamilyNote :key="live.id" :trip="live" />
              </div>

              <v-btn
                v-if="canAdvance"
                class="mt-4"
                color="primary"
                block
                size="large"
                @click="advance"
              >
                {{ nextActionLabel(live.status, live.serviceType, live.packageId) }}
              </v-btn>
              <v-alert v-else-if="live.status === 'completed'" class="mt-4" type="success" variant="tonal">
                จบการดูแลแล้ว ดูสรุปใน LINE ทางขวา
              </v-alert>
            </article>
            <p v-else class="empty">กดเตรียมเดโมก่อน เพื่อสร้างนัดวันนี้ของพี่แอน</p>
          </div>
        </div>
      </section>

      <section class="pane">
        <div class="pane-label">คนใช้บริการ · LINE OA</div>
        <div class="phone phone-tall phone-noti" aria-label="แชท LINE ของคุณนภา">
          <Transition name="push-noti">
            <div v-if="pushBanner" class="push-banner" role="status">
              <div class="push-banner__app">
                <v-icon color="white" icon="mdi-chat" size="14" />
                LINE
              </div>
              <div class="push-banner__title">หลานจ๋า</div>
              <div class="push-banner__body">{{ pushBanner }}</div>
            </div>
          </Transition>
          <div class="phone-status">{{ clock }}</div>
          <div class="phone-bar">
            <v-icon color="white" icon="mdi-chevron-left" size="22" />
            <v-avatar color="white" size="34">
              <v-icon color="primary" icon="mdi-hand-heart" size="18" />
            </v-avatar>
            <div>
              <div class="d-flex align-center ga-1">
                <strong>หลานจ๋า</strong>
                <v-icon color="white" icon="mdi-check-decagram" size="14" />
                <span v-if="notices.length" class="noti-dot" aria-hidden="true" />
              </div>
              <div class="phone-sub">บัญชีทางการ</div>
            </div>
          </div>
          <div ref="chat" class="phone-chat">
            <div class="line-day">วันนี้</div>
            <div class="bubble bubble-oa">
              สวัสดีค่ะ คุณนภา เมื่อถึงเวลานัด เราจะส่งการ์ดเพื่อนดูแลและอัปเดตไทม์ไลน์ให้ทราบเรื่อย ๆ ค่ะ
            </div>
            <template v-for="item in notices" :key="item.id">
              <CareUpdateCard
                v-if="item.card"
                class="line-card"
                v-bind="item.card"
                caption="ข้อความจากทีมดูแล"
              />
              <LineCareTeamCard
                v-else-if="item.kind === 'care-team' && item.tripId"
                class="line-card"
                :trip-id="item.tripId"
                caption="เพื่อนดูแลรับงานแล้ว"
              />
              <LineTimelineCard
                v-else-if="item.kind === 'timeline' && item.tripId"
                class="line-card"
                :trip-id="item.tripId"
                :status="item.status"
                :text="item.text"
                caption="อัปเดตสถานะนัด"
              />
              <div v-else class="bubble bubble-oa is-new">{{ item.text }}</div>
              <div class="bubble-time">{{ noticeTime(item.at) }}</div>
            </template>
            <p v-if="!notices.length" class="empty-chat">ยังไม่มีแจ้งเตือน กดอัปเดตสถานะทางซ้าย</p>
            <div class="quick">
              <button v-if="live" type="button" @click="openPlatform('trip')">ดูรายละเอียดนัดนี้</button>
              <button type="button" @click="openPlatform('trips')">ดูสถานะนัดของฉัน</button>
              <button type="button" @click="openPlatform('history')">ดูประวัติ</button>
            </div>
          </div>
          <div class="rich-menu">
            <button type="button" @click="openPlatform('trips')">
              <v-icon color="primary" icon="mdi-clipboard-text-outline" />
              <span>นัดของฉัน</span>
            </button>
            <button type="button" :disabled="!live" @click="openPlatform('trip')">
              <v-icon color="primary" icon="mdi-text-box-search-outline" />
              <span>รายละเอียด</span>
            </button>
            <button type="button" @click="openPlatform('history')">
              <v-icon color="primary" icon="mdi-history" />
              <span>ประวัติ</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
  import { useRouter } from 'vue-router'
  import CareUpdateCard from '@/components/CareUpdateCard.vue'
  import FamilyNote from '@/components/FamilyNote.vue'
  import LineCareTeamCard from '@/components/LineCareTeamCard.vue'
  import LineTimelineCard from '@/components/LineTimelineCard.vue'
  import StatusChip from '@/components/StatusChip.vue'
  import { hospitalById, tripPlaceName } from '@/domain/data'
  import {
    carePackage,
    dayLabel,
    FAMILY,
    isoOffset,
    liveCareTrip,
    nextActionLabel,
    packageHasNotes,
    PROVIDER_THAID,
    SELF_CAREGIVER_ID,
    statusFlow,
    statusLabel,
    viewStatus,
  } from '@/domain/model'
  import { useCareStore } from '@/stores/care'

  const router = useRouter()
  const store = useCareStore()
  const chat = ref<HTMLElement | null>(null)
  const now = ref(new Date())
  const pushBanner = ref('')
  let timer = 0
  let pushTimer = 0
  let suppressPush = false

  const clock = computed(() =>
    new Intl.DateTimeFormat('th-TH', { hour: '2-digit', minute: '2-digit' }).format(now.value),
  )
  const live = computed(() => liveCareTrip(store.trips, SELF_CAREGIVER_ID))
  const liveSteps = computed(() =>
    live.value ? statusFlow(live.value.serviceType, live.value.packageId).filter(step => step !== 'requested') : [],
  )
  const liveIndex = computed(() => {
    if (!live.value) return -1
    const focus = viewStatus(live.value.status, live.value.serviceType)
    return liveSteps.value.findIndex(step => step === focus)
  })
  const notices = computed(() => [...store.lineNotices].sort((a, b) => a.at.localeCompare(b.at)))
  const showNoteForm = computed(() => {
    if (!live.value || !packageHasNotes(live.value.packageId)) return false
    return viewStatus(live.value.status, live.value.serviceType) === 'with_doctor'
  })
  const canAdvance = computed(() => {
    if (!live.value) return false
    if (showNoteForm.value && !live.value.visitNote?.sentAt) return false
    return Boolean(nextActionLabel(live.value.status, live.value.serviceType, live.value.packageId))
  })

  function noticeTime(at: string) {
    const date = new Date(at)
    if (Number.isNaN(date.getTime())) return ''
    return new Intl.DateTimeFormat('th-TH', { hour: '2-digit', minute: '2-digit' }).format(date)
  }

  async function scrollChat() {
    await nextTick()
    if (!chat.value) return
    chat.value.scrollTop = chat.value.scrollHeight
  }

  function prepare() {
    suppressPush = true
    store.resetDemo(true)
    store.verifyThaid(FAMILY.memberId, true)
    store.verifyThaid(PROVIDER_THAID.id, true)
    store.role = 'caregiver'
    const elder = store.elders.find(item => item.id === 'elder-prasert') ?? store.elders[0]
    const place = hospitalById('rama')
    if (!elder || !place) return
    const id = store.createTrip({
      elderId: elder.id,
      elderName: elder.name,
      elderAge: elder.age,
      elderNote: `${elder.conditions} · ${elder.mobility}`,
      hospitalId: place.id,
      department: 'จักษุ',
      date: isoOffset(0),
      time: '09:30',
      serviceType: 'full',
      packageId: 'p2',
      needs: ['hearing', 'female'],
      note: 'คุณตาต้องให้พูดช้า ๆ และหันหน้ามาทางเขา',
      pickup: place.name,
      placeLat: place.lat,
      placeLng: place.lng,
      caregiverId: SELF_CAREGIVER_ID,
      price: carePackage('p2').price,
    })
    store.acceptTrip(id)
    store.clearToast()
    suppressPush = false
    showPush('เพื่อนดูแลรับงานแล้ว · มีการ์ด Care Team และตำแหน่งบนแผนที่')
    void scrollChat()
  }

  function advance() {
    if (!live.value) return
    store.advanceTrip(live.value.id)
    void scrollChat()
  }

  function openPlatform(target: 'trip' | 'trips' | 'history') {
    store.role = 'family'
    store.verifyThaid(FAMILY.memberId, true)
    if (target === 'trip' && live.value) {
      router.push({ name: 'trip', params: { id: live.value.id } })
      return
    }
    if (target === 'trip') {
      router.push({ name: 'trips' })
      return
    }
    router.push({ name: target })
  }

  function showPush(text: string) {
    pushBanner.value = text
    window.clearTimeout(pushTimer)
    pushTimer = window.setTimeout(() => {
      pushBanner.value = ''
    }, 3200)
  }

  watch(
    () => store.lineNotices.length,
    (length, previous) => {
      void scrollChat()
      if (suppressPush || length <= (previous ?? 0)) return
      const latest = [...store.lineNotices].sort((a, b) => a.at.localeCompare(b.at)).at(-1)
      if (!latest) return
      if (latest.kind === 'care-team') showPush('เพื่อนดูแลรับงานแล้ว · มีการ์ด Care Team และตำแหน่งบนแผนที่')
      else if (latest.kind === 'timeline') showPush(latest.text)
      else if (latest.card) showPush('มีสรุปหลังฟังหมอใหม่ในแชท')
      else showPush(latest.text)
    },
  )

  onMounted(() => {
    timer = window.setInterval(() => {
      now.value = new Date()
    }, 30_000)
    if (!live.value || live.value.status === 'completed') prepare()
    else void scrollChat()
  })

  onUnmounted(() => {
    window.clearInterval(timer)
    window.clearTimeout(pushTimer)
  })
</script>

<style scoped>
  .status-demo {
    min-height: 100%;
    padding: 20px 16px 32px;
    background:
      radial-gradient(700px 320px at 100% 0%, rgba(6, 199, 85, 0.12), transparent 55%),
      radial-gradient(640px 280px at 0% 100%, rgba(14, 107, 98, 0.14), transparent 50%),
      #efe6d8;
  }

  .demo-head {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    align-items: flex-end;
    justify-content: space-between;
    width: min(1100px, 100%);
    margin: 0 auto 18px;
  }

  .eyebrow {
    margin: 0;
    color: #0e6b62;
    font-weight: 700;
  }

  h1 {
    margin: 4px 0 0;
    font-size: clamp(1.35rem, 3vw, 1.9rem);
  }

  .lead {
    margin: 6px 0 0;
    color: #6b6258;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .stage {
    display: grid;
    grid-template-columns: repeat(2, minmax(280px, 380px));
    gap: 20px;
    justify-content: center;
    width: min(1100px, 100%);
    margin: 0 auto;
  }

  .stage.has-note {
    grid-template-columns: minmax(320px, 420px) minmax(280px, 380px);
  }

  .pane-label {
    margin-bottom: 8px;
    color: #0e6b62;
    font-weight: 700;
    text-align: center;
  }

  .phone-tall {
    height: min(820px, calc(100dvh - 140px));
  }

  .phone-noti {
    position: relative;
  }

  .push-banner {
    position: absolute;
    top: 10px;
    left: 10px;
    right: 10px;
    z-index: 5;
    padding: 10px 12px;
    border-radius: 16px;
    background: rgba(28, 28, 30, 0.92);
    color: #fff;
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.28);
    backdrop-filter: blur(8px);
  }

  .push-banner__app {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin-bottom: 4px;
    color: #b7f0c8;
    font-size: 0.72rem;
    font-weight: 700;
    letter-spacing: 0.04em;
  }

  .push-banner__title {
    font-size: 0.92rem;
    font-weight: 700;
  }

  .push-banner__body {
    margin-top: 2px;
    color: rgba(255, 255, 255, 0.88);
    font-size: 0.82rem;
    line-height: 1.35;
  }

  .push-noti-enter-active,
  .push-noti-leave-active {
    transition: all 0.28s ease;
  }

  .push-noti-enter-from,
  .push-noti-leave-to {
    opacity: 0;
    transform: translateY(-12px);
  }

  .noti-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #ff3b30;
    box-shadow: 0 0 0 2px rgba(6, 199, 85, 0.35);
  }

  .app-screen {
    background: #efe6d8;
    padding: 14px;
  }

  .live-job h2 {
    margin: 10px 0 4px;
    font-size: 1.35rem;
  }

  .live-job p {
    margin: 0;
    color: #4a433a;
  }

  .place {
    margin-bottom: 12px !important;
  }

  .live-kicker {
    display: flex;
    align-items: center;
    gap: 6px;
    color: #0e6b62;
    font-weight: 700;
  }

  .live-steps {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .live-steps li {
    padding: 10px 12px;
    border-radius: 12px;
    background: #fffcf8;
    color: #6b6258;
    border: 1px solid #e4ddd2;
  }

  .live-steps li.done {
    opacity: 0.55;
  }

  .live-steps li.now {
    background: #0e6b62;
    color: #fff;
    border-color: #0e6b62;
    font-weight: 700;
  }

  .note-hint {
    margin: 0 0 10px !important;
    color: #0e6b62 !important;
    font-weight: 700;
  }

  .note-block :deep(.v-card) {
    background: #fffcf8;
  }

  .empty,
  .empty-chat {
    margin: 24px 12px;
    color: #6b6258;
    text-align: center;
  }

  .line-card {
    display: block;
    max-width: 92%;
    margin-bottom: 2px;
  }

  .bubble.is-new {
    box-shadow: 0 0 0 2px rgba(6, 199, 85, 0.28);
  }

  .line-day {
    width: fit-content;
    margin: 2px auto 12px;
    padding: 4px 12px;
    border-radius: 999px;
    background: rgba(36, 28, 22, 0.45);
    color: #fff;
    font-size: 13px;
  }

  .rich-menu button:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  @media (max-width: 900px) {
    .stage,
    .stage.has-note {
      grid-template-columns: 1fr;
      justify-items: center;
    }
  }
</style>
