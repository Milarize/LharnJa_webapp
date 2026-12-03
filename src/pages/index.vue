<template>
  <v-container class="py-6 py-md-8" max-width="920">
    <v-tabs v-model="tab" align-tabs="center" class="mb-6" color="primary" grow>
      <v-tab value="user">คนใช้บริการ</v-tab>
      <v-tab value="provider">ผู้ให้บริการ</v-tab>
    </v-tabs>

    <div class="d-flex justify-center">
      <div class="phone" :aria-label="tab === 'user' ? 'แชท LINE ของคนใช้บริการ' : 'แชท LINE ของผู้ให้บริการ'">
        <div class="phone-status">{{ clock }}</div>
        <div v-if="showLineBar" class="phone-bar">
          <v-icon color="white" icon="mdi-chevron-left" size="22" />
          <v-avatar color="white" size="34">
            <v-icon color="primary" icon="mdi-hand-heart" size="18" />
          </v-avatar>
          <div>
            <div class="d-flex align-center ga-1">
              <strong>หลานจ๋า</strong>
              <v-icon color="white" icon="mdi-check-decagram" size="14" />
            </div>
            <div class="phone-sub">
              {{ tab === 'user' ? 'บัญชีทางการ' : providerVerified ? 'พี่แอน · ผู้ให้บริการ' : 'ผู้ให้บริการ' }}
            </div>
          </div>
        </div>

        <template v-if="tab === 'user'">
          <div v-if="familyGate === 'intro'" class="phone-screen phone-screen-thaid">
            <PlatformIntro kind="family" @back="cancelBookGate" @continue="familyGate = 'thaid'" />
          </div>
          <div v-else-if="familyGate === 'thaid' && booker" class="phone-screen phone-screen-thaid">
            <ThaiIdGate
              kind="family"
              :masked-id="booker.maskedId"
              :name="booker.name"
              :relation="booker.relation"
              @cancel="familyGate = 'intro'"
              @confirm="confirmThaid"
            />
          </div>
          <template v-else>
            <div ref="chat" class="phone-chat">
              <div class="line-day">วันนี้</div>
              <div class="line-added" role="status">
                <v-icon icon="mdi-account-plus" size="18" />
                <span>คุณเพิ่ม หลานจ๋า เป็นเพื่อนแล้ว</span>
              </div>
              <div class="bubble bubble-oa">
                สวัสดีค่ะ คุณนภา ขอบคุณที่เพิ่มหลานจ๋าเป็นเพื่อน เรามีผู้ดูแลไปอยู่ด้วยที่โรงพยาบาลตอนพบแพทย์ กดเมนูด้านล่างเมื่อพร้อมจองได้เลยค่ะ
              </div>
              <div class="bubble-time">{{ clock }}</div>
              <template v-for="item in liveNotices" :key="item.id">
                <CareUpdateCard v-if="item.card" class="line-card" v-bind="item.card" caption="ข้อความจากทีมดูแล" />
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
                <div v-else class="bubble bubble-oa">{{ item.text }}</div>
                <div class="bubble-time">{{ noticeTime(item.at) }}</div>
              </template>
              <div class="quick">
                <button type="button" @click="enter('book')">เปิดหน้าจอง</button>
                <button type="button" @click="enter('trips')">ดูนัดที่กำลังจะถึง</button>
                <button type="button" @click="enter('history')">ดูประวัติ</button>
                <button type="button" @click="enter('plans')">ดูแพ็กเกจ</button>
              </div>
            </div>

            <div class="rich-menu">
              <button type="button" @click="enter('book')">
                <v-icon color="primary" icon="mdi-calendar-plus" />
                <span>จอง</span>
              </button>
              <button type="button" @click="enter('trips')">
                <v-icon color="primary" icon="mdi-clipboard-text-outline" />
                <span>นัดของฉัน</span>
              </button>
              <button type="button" @click="enter('history')">
                <v-icon color="primary" icon="mdi-history" />
                <span>ประวัติ</span>
              </button>
              <button type="button" @click="enter('plans')">
                <v-icon color="primary" icon="mdi-star-circle-outline" />
                <span>แพ็กเกจ</span>
              </button>
            </div>
          </template>
        </template>
        <template v-else>
          <div v-if="!providerVerified && providerGate === 'intro'" class="phone-screen phone-screen-thaid">
            <PlatformIntro
              kind="provider"
              detail="ทำครั้งเดียวตอนเริ่มรับงาน ครั้งถัดไปเปิดแอปแล้วดูงานได้เลย"
              @back="tab = 'user'"
              @continue="providerGate = 'thaid'"
            />
          </div>
          <div v-else-if="!providerVerified" class="phone-screen phone-screen-thaid">
            <ThaiIdGate
              kind="provider"
              detail="ทำครั้งเดียวตอนเริ่มรับงาน ครั้งถัดไปเปิดแอปแล้วดูงานได้เลย"
              :masked-id="PROVIDER_THAID.maskedId"
              :name="PROVIDER_THAID.name"
              :relation="PROVIDER_THAID.relation"
              @cancel="providerGate = 'intro'"
              @confirm="confirmProvider"
            />
          </div>
          <template v-else>
            <div ref="providerChat" class="phone-chat">
              <div class="bubble bubble-oa">
                สวัสดีค่ะ พี่แอน คำขอใหม่จะเด้งเข้าแชทนี้ กดรับหรือปฏิเสธจากข้อความได้เลย
              </div>
              <div class="bubble-time">09:40</div>
              <template v-for="trip in providerRequests" :key="trip.id">
                <article class="job-ping">
                  <div class="job-kicker">
                    <v-icon icon="mdi-bell-ring-outline" size="20" />
                    คำขอใหม่
                  </div>
                  <strong>{{ trip.elderName }}</strong>
                  <div>{{ dayLabel(trip.date) }} · {{ trip.time }} น.</div>
                  <div>{{ tripPlaceName(trip) }} · {{ trip.department }}</div>
                  <div>ครอบครัว{{ trip.familyName }}</div>
                  <p>เหลือ {{ remainText(trip.respondBy, store.clock) }} หากไม่กด ระบบส่งต่องานให้คนอื่น</p>
                  <div class="job-actions">
                    <button type="button" class="job-accept" @click="acceptFromLine(trip)">รับงาน</button>
                    <button type="button" class="job-decline" @click="declineFromLine(trip)">ปฏิเสธ</button>
                  </div>
                </article>
                <div class="bubble-time">{{ noticeTime(trip.timeline[0]?.at ?? '') }}</div>
              </template>
              <template v-for="item in providerReplies" :key="item.id">
                <div class="bubble bubble-oa">{{ item.text }}</div>
                <div class="bubble-time">{{ item.time }}</div>
              </template>
              <div v-if="!providerRequests.length && !providerReplies.length" class="bubble bubble-oa">
                ตอนนี้ไม่มีคำขอค้าง เปิดตารางด้านล่างเพื่อดูงานที่รับไว้
              </div>
            </div>
            <div class="rich-menu">
              <button type="button" @click="openCare('caregiver')">
                <v-icon color="primary" icon="mdi-calendar-week" />
                <span>ตาราง</span>
              </button>
              <button type="button" @click="openCare('caregiver-jobs')">
                <v-icon color="primary" icon="mdi-clipboard-check-outline" />
                <span>งานที่รับ</span>
              </button>
              <button type="button" @click="openCare('caregiver-history')">
                <v-icon color="primary" icon="mdi-history" />
                <span>ประวัติ</span>
              </button>
            </div>
          </template>
        </template>
      </div>
    </div>
  </v-container>
</template>

<script setup lang="ts">
  import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import PlatformIntro from '@/components/PlatformIntro.vue'
  import ThaiIdGate from '@/components/ThaiIdGate.vue'
  import CareUpdateCard from '@/components/CareUpdateCard.vue'
  import LineCareTeamCard from '@/components/LineCareTeamCard.vue'
  import LineTimelineCard from '@/components/LineTimelineCard.vue'
  import { tripPlaceName } from '@/domain/data'
  import { dayLabel, FAMILY, FAMILY_MEMBERS, PROVIDER_THAID, remainText, SELF_CAREGIVER_ID } from '@/domain/model'
  import type { Trip } from '@/domain/types'
  import { useCareStore } from '@/stores/care'

  const router = useRouter()
  const store = useCareStore()
  const booker = FAMILY_MEMBERS.find(person => person.id === FAMILY.memberId) ?? FAMILY_MEMBERS[0]
  const verified = computed(() => (booker ? store.isVerified(booker.id) : false))
  const providerVerified = computed(() => store.isVerified(PROVIDER_THAID.id))
  type FamilyRoute = 'home' | 'book' | 'trips' | 'history' | 'plans'
  type GatePhase = 'intro' | 'thaid' | null
  const pendingEnter = ref<FamilyRoute | null>(null)
  const familyGate = ref<GatePhase>(null)
  const providerGate = ref<GatePhase>('intro')
  const route = useRoute()
  const tab = ref<'user' | 'provider'>(route.query.side === 'provider' && !route.query.next ? 'provider' : 'user')
  const chat = ref<HTMLElement | null>(null)
  const providerChat = ref<HTMLElement | null>(null)
  const providerReplies = ref<{ id: string; text: string; time: string }[]>([])
  const now = ref(new Date())
  let timer = 0

  const showLineBar = computed(
    () =>
      !(tab.value === 'user' && familyGate.value) &&
      !(tab.value === 'provider' && !providerVerified.value),
  )

  function syncBookIntent() {
    if (route.query.next === 'book' && !verified.value) {
      pendingEnter.value = 'book'
      familyGate.value = 'intro'
      tab.value = 'user'
    }
  }

  syncBookIntent()

  watch(
    () => route.query.side,
    value => {
      if (route.query.next === 'book') {
        tab.value = 'user'
        return
      }
      tab.value = value === 'provider' ? 'provider' : 'user'
    },
  )

  watch(
    () => route.query.next,
    () => syncBookIntent(),
  )

  const clock = computed(() =>
    new Intl.DateTimeFormat('th-TH', { hour: '2-digit', minute: '2-digit' }).format(now.value),
  )

  const liveNotices = computed(() => [...store.lineNotices].sort((a, b) => a.at.localeCompare(b.at)))
  const providerRequests = computed(() =>
    store.trips.filter(trip => trip.caregiverId === SELF_CAREGIVER_ID && trip.status === 'requested'),
  )

  watch(tab, value => {
    store.role = value === 'provider' ? 'caregiver' : 'family'
  })

  watch([tab, verified, familyGate], async () => {
    if (tab.value !== 'user' || familyGate.value) return
    await nextTick()
    if (chat.value) chat.value.scrollTop = 0
  })

  watch([tab, providerVerified, () => providerRequests.value.length], async () => {
    if (tab.value !== 'provider' || !providerVerified.value) return
    await nextTick()
    providerChat.value?.querySelector('.job-ping')?.scrollIntoView({ block: 'center' })
  })

  onMounted(() => {
    timer = window.setInterval(() => {
      now.value = new Date()
    }, 30_000)
  })

  onUnmounted(() => window.clearInterval(timer))

  function enter(name: FamilyRoute) {
    store.role = 'family'
    if (name === 'book' && !verified.value) {
      pendingEnter.value = 'book'
      familyGate.value = 'intro'
      return
    }
    router.push({ name })
  }

  function noticeTime(at: string) {
    const date = new Date(at)
    if (Number.isNaN(date.getTime())) return ''
    return new Intl.DateTimeFormat('th-TH', { hour: '2-digit', minute: '2-digit' }).format(date)
  }

  function cancelBookGate() {
    familyGate.value = null
    pendingEnter.value = null
    if (route.query.next) router.replace({ name: 'line' })
  }

  function confirmThaid() {
    if (!booker) return
    store.verifyThaid(booker.id)
    familyGate.value = null
    const next = pendingEnter.value ?? 'book'
    pendingEnter.value = null
    const rebook = typeof route.query.rebook === 'string' ? route.query.rebook : undefined
    router.push({ name: next, query: rebook ? { rebook } : undefined })
  }

  function confirmProvider() {
    store.role = 'caregiver'
    store.verifyThaid(PROVIDER_THAID.id)
  }

  function openCare(name: 'caregiver' | 'caregiver-jobs' | 'caregiver-history') {
    store.role = 'caregiver'
    router.push({ name })
  }

  function acceptFromLine(trip: Trip) {
    store.acceptTrip(trip.id)
    providerReplies.value.push({
      id: `${trip.id}-yes`,
      text: `รับงานของ${trip.elderName}แล้ว เปิดตารางด้านล่างเพื่อดูเวลา`,
      time: noticeTime(new Date().toISOString()),
    })
  }

  function declineFromLine(trip: Trip) {
    store.declineTrip(trip.id)
    providerReplies.value.push({
      id: `${trip.id}-no`,
      text: `ปฏิเสธงานของ${trip.elderName}แล้ว ระบบส่งต่องานให้คนถัดไป`,
      time: noticeTime(new Date().toISOString()),
    })
  }
</script>

<style scoped>
  .line-day {
    width: fit-content;
    margin: 2px auto 12px;
    padding: 4px 12px;
    border-radius: 999px;
    background: rgba(36, 28, 22, 0.45);
    color: #fff;
    font-size: 13px;
  }

  .line-added {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    width: fit-content;
    max-width: 92%;
    margin: 0 auto 16px;
    padding: 8px 14px;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.72);
    color: #3a4652;
    font-size: 13px;
  }

  .job-ping {
    margin: 8px 0 4px;
    padding: 12px;
    border-radius: 16px;
    background: #fff;
    color: #241c16;
    box-shadow: 0 8px 20px rgba(20, 28, 26, 0.08);
  }

  .job-kicker {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 6px;
    color: #0e6b62;
    font-weight: 700;
  }

  .job-actions {
    display: flex;
    gap: 8px;
    margin-top: 10px;
  }

  .job-accept,
  .job-decline {
    flex: 1;
    min-height: 40px;
    border-radius: 10px;
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }

  .job-accept {
    border: 0;
    background: #0e6b62;
    color: #fff;
  }

  .job-decline {
    border: 1px solid #d7c8b4;
    background: #fff;
    color: #5c534c;
  }
</style>
