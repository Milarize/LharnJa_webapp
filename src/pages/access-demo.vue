<template>
  <div class="access-demo" :class="`mode-${mode}`">
    <header class="demo-head">
      <div>
        <p class="eyebrow">เดโมการเข้าถึง · Inclusive Care</p>
        <h1>จำลองการใช้งานสำหรับผู้พิการ ตาบอด และหูหนวก</h1>
        <p class="lead">
          วันนี้โชว์ช่องทางช่วยเหลือพื้นฐาน · กด AI Assistant เพื่อดูตัวอย่างหน้าจอ Next step
        </p>
      </div>
      <div class="actions">
        <v-btn prepend-icon="mdi-cellphone-link" rounded="lg" variant="outlined" :to="{ name: 'status-demo' }">
          เดโมสถานะ
        </v-btn>
        <v-btn prepend-icon="mdi-chat" rounded="lg" variant="outlined" :to="{ name: 'line' }">
          กลับแชท
        </v-btn>
      </div>
    </header>

    <div class="mode-row" role="tablist" aria-label="เลือกโหมดจำลอง">
      <button
        v-for="item in modes"
        :key="item.id"
        :aria-selected="mode === item.id"
        class="mode-chip"
        :class="{ on: mode === item.id, next: item.id === 'ai' }"
        role="tab"
        type="button"
        @click="setMode(item.id)"
      >
        <v-icon :icon="item.icon" size="22" />
        <span>
          <strong>{{ item.title }}</strong>
          <small>{{ item.short }}</small>
        </span>
      </button>
    </div>

    <div class="stage" :class="{ 'ai-stage': mode === 'ai' }">
      <section class="pane phone-pane" aria-label="จอจำลองการใช้งาน">
        <div class="pane-label">
          {{ mode === 'ai' ? 'ตัวอย่างหน้าจอ · AI Assistant (Next step)' : `จอที่ผู้ใช้เห็น · ${current.title}` }}
        </div>

        <div v-if="mode === 'ai'" class="phone phone-tall" aria-label="ตัวอย่างหน้าจอ AI Assistant">
          <div class="phone-status">{{ clock }}</div>
          <div class="phone-bar phone-bar-app ai-bar">
            <v-avatar color="white" size="28">
              <v-icon color="primary" icon="mdi-robot-outline" size="18" />
            </v-avatar>
            <div>
              <strong>ผู้ช่วยหลานจ๋า</strong>
              <div class="phone-sub">AI Assistant · Next step</div>
            </div>
          </div>

          <div class="ai-channel" role="toolbar" aria-label="ช่องทางคุยกับ AI">
            <button
              v-for="item in aiChannels"
              :key="item.id"
              class="channel-btn"
              :class="{ on: aiChannel === item.id }"
              type="button"
              @click="aiChannel = item.id"
            >
              <v-icon :icon="item.icon" size="18" />
              {{ item.label }}
            </button>
          </div>

          <div ref="aiChat" class="phone-chat ai-chat">
            <div class="line-day">ตัวอย่างบทสนทนา</div>
            <template v-for="(msg, index) in visibleAiMessages" :key="index">
              <div class="bubble" :class="msg.role === 'user' ? 'bubble-me' : 'bubble-oa'">
                {{ msg.text }}
              </div>
              <div v-if="msg.hint" class="ai-hint">{{ msg.hint }}</div>
            </template>

            <article v-if="showBookingCard" class="ai-card">
              <div class="ai-card-kicker">สรุปคำขอจาก AI</div>
              <strong>คุณตาประเสริฐ · แพ็ก Plus</strong>
              <div>รามาธิบดี · จักษุ · พรุ่งนี้ 09:30 น.</div>
              <div>เพื่อนดูแลที่แนะนำ · พี่แอน</div>
              <div class="ai-card-actions">
                <button type="button" class="ai-yes" @click="confirmBooking">ยืนยันจอง</button>
                <button type="button" class="ai-no" @click="aiStep = Math.max(0, aiStep - 1)">แก้รายละเอียด</button>
              </div>
            </article>
          </div>

          <div class="ai-composer">
            <button
              class="mic"
              :aria-label="aiChannel === 'voice' ? 'พูดกับผู้ช่วย' : 'พิมพ์ข้อความ'"
              type="button"
              @click="advanceAi"
            >
              <v-icon :icon="composerIcon" size="22" />
            </button>
            <button class="send" type="button" @click="advanceAi">
              {{ composerLabel }}
            </button>
          </div>
        </div>

        <div v-else class="phone phone-tall" :aria-label="`จำลองโหมด${current.title}`">
          <div class="phone-status">{{ clock }}</div>
          <div class="phone-bar phone-bar-app">
            <v-icon color="white" :icon="current.icon" size="18" />
            <strong>หลานจ๋า · โหมดช่วยเหลือ</strong>
          </div>
          <div class="phone-screen app-screen">
            <p class="screen-kicker">{{ current.screenKicker }}</p>
            <h2>{{ current.screenTitle }}</h2>
            <p class="screen-copy">{{ current.screenCopy }}</p>

            <div v-if="mode === 'blind'" class="voice-box" aria-live="polite">
              <div class="voice-label">
                <v-icon icon="mdi-volume-high" size="20" />
                เสียงอ่านหน้าจอ
              </div>
              <p>{{ spoken }}</p>
              <button class="big-btn" type="button" @click="speakNext">
                แตะเพื่อฟังขั้นถัดไป
              </button>
            </div>

            <div v-else-if="mode === 'deaf'" class="caption-box">
              <div class="caption-label">
                <v-icon icon="mdi-closed-caption" size="20" />
                คำบรรยายแทนเสียง
              </div>
              <p>{{ caption }}</p>
              <div class="sign-row" aria-hidden="true">
                <span v-for="sign in signs" :key="sign">{{ sign }}</span>
              </div>
              <button class="big-btn" type="button" @click="captionNext">
                ดูข้อความขั้นถัดไป
              </button>
            </div>

            <div v-else class="motor-box">
              <div class="motor-label">
                <v-icon icon="mdi-gesture-tap" size="20" />
                ปุ่มใหญ่ กดง่าย
              </div>
              <button
                v-for="action in motorActions"
                :key="action"
                class="big-btn motor"
                type="button"
                @click="motorPick = action"
              >
                {{ action }}
              </button>
              <p v-if="motorPick" class="motor-result">เลือกแล้ว: {{ motorPick }}</p>
            </div>

            <ul class="now-list">
              <li v-for="item in current.now" :key="item">{{ item }}</li>
            </ul>

            <button class="big-btn ghost" type="button" @click="setMode('ai')">
              ดูตัวอย่างหน้าจอ AI Assistant
            </button>
          </div>
        </div>
      </section>

      <section class="pane story-pane" aria-label="สิ่งที่ทำได้ตอนนี้และ Next step">
        <article v-if="mode !== 'ai'" class="card now-card">
          <p class="card-kicker">ทำได้ตอนนี้</p>
          <h3>ช่องทางช่วยเหลือพื้นฐาน</h3>
          <ul>
            <li>โหมดตัวอักษรใหญ่ และปุ่มขนาดใหญ่</li>
            <li>ข้อความสถานะแทนเสียง สำหรับผู้หูหนวก</li>
            <li>ลำดับขั้นชัดเจน อ่านออกเสียงจำลองสำหรับผู้ตาบอด</li>
            <li>จองและติดตามผ่าน LINE โดยลูกหลานช่วยดำเนินการแทนได้</li>
          </ul>
        </article>

        <article class="card next-card">
          <p class="card-kicker">Next step</p>
          <h3>AI Assistant ช่วยใช้งานแทน</h3>
          <p>
            ผู้พิการ ตาบอด หรือหูหนวกคุยกับผู้ช่วย AI ได้ด้วยเสียง ข้อความ หรือคำบรรยาย
            AI ช่วยจองนัด เลือกแพ็กเกจ ติดตามสถานะ และสรุปคำสั่งแพทย์ให้อ่านง่าย
          </p>
          <ul>
            <li>คุยด้วยเสียง · ข้อความ · คำบรรยาย</li>
            <li>สรุปคำขอเป็นบัตรยืนยันก่อนจอง</li>
            <li>แปลงสถานะนัดเป็นภาษาที่เข้าใจง่าย</li>
            <li>ช่วยลูกหลานและผู้สูงอายุใช้งานร่วมกัน</li>
          </ul>
          <v-btn
            v-if="mode !== 'ai'"
            class="mt-4"
            color="primary"
            prepend-icon="mdi-robot-outline"
            rounded="lg"
            @click="setMode('ai')"
          >
            เปิดตัวอย่างหน้าจอ AI
          </v-btn>
        </article>

        <article v-if="mode === 'ai'" class="card tip-card">
          <p class="card-kicker">วิธีโชว์บนเวที</p>
          <ol>
            <li>สลับช่องทาง เสียง / ข้อความ / คำบรรยาย</li>
            <li>กดปุ่มล่างเพื่อเดินบทสนทนา</li>
            <li>ค้างบัตรสรุปคำขอ แล้วกดยืนยันจอง</li>
            <li>ย้ำว่าหน้าจอนี้เป็น Next step ยังไม่เชื่อม AI จริง</li>
          </ol>
        </article>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'

  type ModeId = 'blind' | 'deaf' | 'motor' | 'ai'
  type ChannelId = 'voice' | 'text' | 'caption'

  const modes = [
    {
      id: 'blind' as const,
      title: 'ตาบอด / สายตาเลือนราง',
      short: 'ฟังแทนการมอง',
      icon: 'mdi-eye-off-outline',
      screenKicker: 'โหมดเสียงอ่านหน้าจอ',
      screenTitle: 'จองเพื่อนดูแลทีละขั้น',
      screenCopy: 'ระบบอ่านข้อความสั้น ๆ ให้ฟัง แล้วรอให้แตะเพื่อไปต่อ',
      now: ['อ่านสถานะนัดออกเสียง', 'ยืนยันทีละขั้น ไม่กระโดดเมนู', 'ลูกหลานช่วยยืนยัน ThaID ได้'],
    },
    {
      id: 'deaf' as const,
      title: 'หูหนวก / ได้ยินน้อย',
      short: 'ข้อความแทนเสียง',
      icon: 'mdi-ear-hearing-off',
      screenKicker: 'โหมดคำบรรยาย',
      screenTitle: 'สถานะนัดเป็นข้อความชัดเจน',
      screenCopy: 'ไม่พึ่งเสียงแจ้งเตือน ทุกขั้นมีข้อความและสัญลักษณ์แทน',
      now: ['แจ้งเตือนเป็นข้อความใน LINE', 'สรุปหลังฟังหมออ่านบนจอ', 'ไม่บังคับการโทรเสียง'],
    },
    {
      id: 'motor' as const,
      title: 'ร่างกายเคลื่อนไหวลำบาก',
      short: 'ปุ่มใหญ่ กดง่าย',
      icon: 'mdi-wheelchair-accessibility',
      screenKicker: 'โหมดควบคุมง่าย',
      screenTitle: 'ปุ่มใหญ่ เหลือไม่กี่ทางเลือก',
      screenCopy: 'ลดจำนวนครั้งที่ต้องแตะ และทำให้เป้าสัมผัสใหญ่ขึ้น',
      now: ['ปุ่มขนาดใหญ่', 'ทางลัดจาก LINE', 'ให้ผู้ดูแลหรือลูกหลานช่วยกดต่อได้'],
    },
    {
      id: 'ai' as const,
      title: 'AI Assistant',
      short: 'Next step',
      icon: 'mdi-robot-outline',
      screenKicker: '',
      screenTitle: '',
      screenCopy: '',
      now: [],
    },
  ]

  const aiChannels = [
    { id: 'voice' as const, label: 'เสียง', icon: 'mdi-microphone' },
    { id: 'text' as const, label: 'ข้อความ', icon: 'mdi-message-text-outline' },
    { id: 'caption' as const, label: 'คำบรรยาย', icon: 'mdi-closed-caption' },
  ]

  const aiScript = [
    { role: 'bot' as const, text: 'สวัสดีค่ะ ฉันคือผู้ช่วยหลานจ๋า พูด พิมพ์ หรือดูคำบรรยายก็ได้ อยากให้ช่วยอะไรดีคะ' },
    {
      role: 'user' as const,
      text: 'จองเพื่อนดูแลให้คุณตา พรุ่งนี้เช้า รามาธิบดี',
      hint: 'ผู้ใช้พูดหรือพิมพ์คำขอ',
    },
    {
      role: 'bot' as const,
      text: 'รับทราบค่ะ เลือกแพ็ก Plus ให้แล้ว เพราะช่วยฟังหมอและสรุปให้ลูกหลาน พี่แอนว่างช่วง 09:30 น.',
    },
    {
      role: 'bot' as const,
      text: 'นี่คือสรุปคำขอก่อนยืนยัน ตรวจรายละเอียดได้ด้านล่าง',
      card: true,
    },
    {
      role: 'user' as const,
      text: 'ยืนยันจองได้เลย',
    },
    {
      role: 'bot' as const,
      text: 'ส่งคำขอให้พี่แอนแล้วค่ะ จะอ่านสถานะให้อัตโนมัติเมื่อมีการอัปเดต และสรุปหลังฟังหมอจะส่งเข้า LINE',
      hint: 'จบตัวอย่าง Next step',
    },
  ]

  const mode = ref<ModeId>('blind')
  const current = computed(() => modes.find(item => item.id === mode.value) ?? modes[0])
  const now = ref(new Date())
  const aiChannel = ref<ChannelId>('voice')
  const aiStep = ref(1)
  const aiChat = ref<HTMLElement | null>(null)
  let timer = 0

  const clock = computed(() =>
    new Intl.DateTimeFormat('th-TH', { hour: '2-digit', minute: '2-digit' }).format(now.value),
  )

  const blindSteps = [
    'หน้าจอง ขั้นที่ 1 เลือกผู้สูงอายุ คุณตาประเสริฐ',
    'ขั้นที่ 2 แพ็กเกจ Plus ช่วยฟังหมอและส่งสรุป',
    'ขั้นที่ 3 นัดที่โรงพยาบาลรามาธิบดี เวลา 09:30 น.',
    'ส่งคำขอให้พี่แอนแล้ว รอผู้ดูแลรับงาน',
  ]
  const blindIndex = ref(0)
  const spoken = computed(() => blindSteps[blindIndex.value] ?? blindSteps[0])

  const deafSteps = [
    'พี่แอนรับงานดูแลคุณตาแล้ว',
    'พี่แอนถึงโรงพยาบาลรามาธิบดีแล้ว',
    'กำลังรอคิวแผนกจักษุ',
    'สรุปหลังฟังหมอพร้อมให้อ่านในแชท',
  ]
  const deafIndex = ref(0)
  const caption = computed(() => deafSteps[deafIndex.value] ?? deafSteps[0])
  const signs = ['สถานะ', 'ถึง รพ.', 'รอคิว', 'สรุป']

  const motorActions = ['จองนัดใหม่', 'ดูสถานะนัดนี้', 'ขอให้ลูกหลานช่วยต่อ']
  const motorPick = ref('')

  const visibleAiMessages = computed(() => aiScript.slice(0, aiStep.value))
  const showBookingCard = computed(() => aiStep.value >= 4 && aiStep.value < 6)
  const composerIcon = computed(() =>
    aiChannel.value === 'voice' ? 'mdi-microphone' : aiChannel.value === 'caption' ? 'mdi-closed-caption' : 'mdi-keyboard',
  )
  const composerLabel = computed(() => {
    if (aiStep.value >= aiScript.length) return 'เริ่มบทสนทนาใหม่'
    if (showBookingCard.value) return 'ยืนยันจองจากบัตรด้านบน'
    if (aiChannel.value === 'voice') return 'พูดต่อ / เดินบทสนทนา'
    if (aiChannel.value === 'caption') return 'ดูข้อความถัดไป'
    return 'ส่งข้อความตัวอย่าง'
  })

  function setMode(id: ModeId) {
    mode.value = id
    blindIndex.value = 0
    deafIndex.value = 0
    motorPick.value = ''
    if (id === 'ai') {
      aiStep.value = 1
      void scrollAi()
    }
  }

  function speakNext() {
    blindIndex.value = (blindIndex.value + 1) % blindSteps.length
  }

  function captionNext() {
    deafIndex.value = (deafIndex.value + 1) % deafSteps.length
  }

  async function scrollAi() {
    await nextTick()
    if (!aiChat.value) return
    aiChat.value.scrollTop = aiChat.value.scrollHeight
  }

  function advanceAi() {
    if (aiStep.value >= aiScript.length) {
      aiStep.value = 1
      void scrollAi()
      return
    }
    aiStep.value += 1
    void scrollAi()
  }

  function confirmBooking() {
    aiStep.value = aiScript.length
    void scrollAi()
  }

  watch(aiStep, () => void scrollAi())

  onMounted(() => {
    timer = window.setInterval(() => {
      now.value = new Date()
    }, 30_000)
  })

  onUnmounted(() => window.clearInterval(timer))
</script>

<style scoped>
  .access-demo {
    min-height: 100%;
    padding: 20px 16px 36px;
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
    margin: 0 auto 16px;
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
    max-width: 46rem;
    color: #6b6258;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .mode-row {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 10px;
    width: min(1100px, 100%);
    margin: 0 auto 18px;
  }

  .mode-chip {
    display: flex;
    gap: 10px;
    align-items: center;
    min-height: 72px;
    padding: 12px 14px;
    border: 1.5px solid #d7c8b4;
    border-radius: 16px;
    background: #fffcf8;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }

  .mode-chip.on {
    border-color: #0e6b62;
    background: #e7f3f1;
    box-shadow: 0 10px 24px rgba(14, 107, 98, 0.12);
  }

  .mode-chip.next.on {
    border-color: #a16207;
    background: #fff6e8;
  }

  .mode-chip strong,
  .mode-chip small {
    display: block;
  }

  .mode-chip small {
    margin-top: 2px;
    color: #6b6258;
  }

  .stage {
    display: grid;
    grid-template-columns: minmax(280px, 380px) minmax(300px, 1fr);
    gap: 20px;
    width: min(1100px, 100%);
    margin: 0 auto;
  }

  .pane-label {
    margin-bottom: 8px;
    color: #0e6b62;
    font-weight: 700;
    text-align: center;
  }

  .phone-tall {
    height: min(780px, calc(100dvh - 220px));
  }

  .app-screen {
    background: #efe6d8;
    padding: 16px;
  }

  .mode-blind .app-screen {
    background: #241c16;
    color: #fff8ee;
  }

  .mode-blind .screen-kicker,
  .mode-blind .screen-copy,
  .mode-blind .now-list {
    color: #d9cfc2;
  }

  .screen-kicker {
    margin: 0;
    color: #0e6b62;
    font-weight: 700;
  }

  .app-screen h2 {
    margin: 6px 0 0;
    font-size: 1.45rem;
  }

  .screen-copy {
    margin: 8px 0 14px;
    color: #5c534c;
    line-height: 1.45;
  }

  .voice-box,
  .caption-box,
  .motor-box {
    padding: 14px;
    border-radius: 16px;
    background: rgba(255, 252, 248, 0.96);
    color: #241c16;
  }

  .mode-blind .voice-box {
    background: #312820;
    color: #fff8ee;
  }

  .voice-label,
  .caption-label,
  .motor-label {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 8px;
    font-weight: 700;
    color: #0e6b62;
  }

  .mode-blind .voice-label {
    color: #8fd0c5;
  }

  .big-btn {
    width: 100%;
    min-height: 56px;
    margin-top: 12px;
    border: 0;
    border-radius: 14px;
    background: #0e6b62;
    color: #fff;
    font: inherit;
    font-size: 1.05rem;
    font-weight: 700;
    cursor: pointer;
  }

  .big-btn.motor {
    margin-top: 8px;
    min-height: 64px;
    font-size: 1.15rem;
  }

  .big-btn.ghost {
    background: #fff;
    color: #0e6b62;
    border: 1.5px solid #0e6b62;
  }

  .sign-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 10px;
  }

  .sign-row span {
    padding: 6px 10px;
    border-radius: 999px;
    background: #e7f3f1;
    color: #0e6b62;
    font-weight: 700;
    font-size: 0.9rem;
  }

  .motor-result {
    margin: 10px 0 0;
    color: #0e6b62;
    font-weight: 700;
  }

  .now-list {
    margin: 14px 0 0;
    padding-left: 1.1rem;
    color: #5c534c;
    line-height: 1.45;
  }

  .story-pane {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .card {
    padding: 18px 18px 16px;
    border: 1px solid rgba(36, 28, 22, 0.08);
    border-radius: 20px;
    background: rgba(255, 252, 248, 0.94);
  }

  .card-kicker {
    margin: 0;
    color: #0e6b62;
    font-weight: 700;
  }

  .next-card .card-kicker,
  .tip-card .card-kicker {
    color: #a16207;
  }

  .card h3 {
    margin: 4px 0 8px;
    font-size: 1.25rem;
  }

  .card p,
  .card li {
    color: #4a433a;
    line-height: 1.5;
  }

  .card ul,
  .card ol {
    margin: 10px 0 0;
    padding-left: 1.15rem;
  }

  .ai-bar {
    gap: 10px;
  }

  .ai-channel {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 6px;
    padding: 8px;
    background: #0a5851;
  }

  .channel-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    min-height: 36px;
    border: 0;
    border-radius: 10px;
    background: transparent;
    color: #d7ebe7;
    font: inherit;
    font-size: 0.9rem;
    cursor: pointer;
  }

  .channel-btn.on {
    background: #fff;
    color: #0e6b62;
    font-weight: 700;
  }

  .ai-chat {
    background: #d7e6f2;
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

  .ai-hint {
    margin: 0 0 10px;
    color: #4d5d6b;
    font-size: 0.85rem;
  }

  .ai-card {
    margin: 8px 0 12px;
    padding: 12px;
    border-radius: 16px;
    background: #fff;
    color: #241c16;
    box-shadow: 0 8px 20px rgba(20, 28, 26, 0.08);
  }

  .ai-card-kicker {
    margin-bottom: 6px;
    color: #0e6b62;
    font-weight: 700;
  }

  .ai-card-actions {
    display: flex;
    gap: 8px;
    margin-top: 10px;
  }

  .ai-yes,
  .ai-no {
    flex: 1;
    min-height: 40px;
    border-radius: 10px;
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }

  .ai-yes {
    border: 0;
    background: #0e6b62;
    color: #fff;
  }

  .ai-no {
    border: 1px solid #d7c8b4;
    background: #fff;
    color: #5c534c;
  }

  .ai-composer {
    display: grid;
    grid-template-columns: 52px 1fr;
    gap: 8px;
    padding: 10px;
    background: #fff;
    border-top: 1px solid #e4ddd2;
  }

  .ai-composer .mic,
  .ai-composer .send {
    min-height: 48px;
    border: 0;
    border-radius: 12px;
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }

  .ai-composer .mic {
    background: #e7f3f1;
    color: #0e6b62;
  }

  .ai-composer .send {
    background: #0e6b62;
    color: #fff;
  }

  @media (max-width: 980px) {
    .mode-row {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 900px) {
    .stage {
      grid-template-columns: 1fr;
    }

    .phone-pane {
      justify-self: center;
    }
  }
</style>
