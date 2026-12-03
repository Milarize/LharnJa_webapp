<template>
  <div class="intro" aria-label="แนะนำหลานจ๋า">
    <button aria-label="ย้อนกลับ" class="back" type="button" @click="emit('back')">
      <v-icon icon="mdi-chevron-left" size="26" />
    </button>

    <div class="hero">
      <div class="mark" aria-hidden="true">
        <v-icon color="white" icon="mdi-hand-heart" size="22" />
      </div>
      <p class="eyebrow">เพื่อนดูแลไปโรงพยาบาล</p>
      <h1>หลานจ๋า</h1>
      <p class="lead">{{ lead }}</p>
    </div>

    <ol class="flow">
      <li v-for="(step, index) in steps" :key="step.title">
        <span class="num">{{ index + 1 }}</span>
        <div>
          <strong>{{ step.title }}</strong>
          <p>{{ step.text }}</p>
        </div>
        <span class="icon" aria-hidden="true">
          <v-icon color="primary" :icon="step.icon" size="22" />
        </span>
      </li>
    </ol>

    <div class="trust">
      <div v-for="item in trusts" :key="item.label" class="trust-item">
        <v-icon color="primary" :icon="item.icon" size="18" />
        <span>{{ item.label }}</span>
      </div>
    </div>

    <button class="cta" type="button" @click="emit('continue')">
      <img alt="" :src="thaidLogo" />
      ยืนยันตัวตนแล้วเริ่มจอง
    </button>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { assetUrl } from '@/domain/assetUrl'

  const thaidLogo = assetUrl('thaid.png')

  const props = withDefaults(
    defineProps<{
      kind?: 'family' | 'provider'
      detail?: string
    }>(),
    { kind: 'family', detail: '' },
  )

  const emit = defineEmits<{ continue: []; back: [] }>()

  const lead = computed(
    () =>
      props.detail ||
      (props.kind === 'provider'
        ? 'รับงานชัดเจน อยู่ดูแลที่โรงพยาบาล แล้วส่งสรุปให้ครอบครัว'
        : 'มีคนอยู่ด้วยตอนพบแพทย์ สถานะชัดเจน สรุปกลับเข้า LINE'),
  )

  const steps = computed(() =>
    props.kind === 'provider'
      ? [
          { icon: 'mdi-inbox-arrow-down', title: 'รับคำขอ', text: 'เห็นโรงพยาบาล แผนก และเวลา ก่อนกดรับ' },
          { icon: 'mdi-hospital-building', title: 'อยู่ดูแลทั้งนัด', text: 'อัปเดตสถานะทีละขั้นระหว่างอยู่โรงพยาบาล' },
          { icon: 'mdi-note-text-outline', title: 'สรุปให้ลูกหลาน', text: 'เลือกข้อความสั้น ๆ ส่งเข้า LINE' },
        ]
      : [
          { icon: 'mdi-calendar-plus', title: 'จองนัด', text: 'เลือกผู้สูงอายุ แพ็กเกจ วันเวลา และจุดนัด' },
          { icon: 'mdi-account-heart-outline', title: 'มีคนไปด้วย', text: 'เพื่อนดูแลรอคิวและอยู่ด้วยตลอดนัด' },
          { icon: 'mdi-message-text-outline', title: 'รู้ความคืบหน้า', text: 'สถานะและสรุปหลังฟังหมอส่งเข้า LINE' },
        ],
  )

  const trusts = [
    { icon: 'mdi-card-account-details-outline', label: 'ยืนยัน ThaID' },
    { icon: 'mdi-shield-check-outline', label: 'ตรวจประวัติแล้ว' },
    { icon: 'mdi-map-marker-radius-outline', label: 'จุดนัดบนแผนที่' },
  ]
</script>

<style scoped>
  .intro {
    position: relative;
    display: flex;
    flex-direction: column;
    min-height: 100%;
    padding: 12px 14px 16px;
    color: #241c16;
    background:
      radial-gradient(420px 220px at 100% -10%, rgba(6, 199, 85, 0.16), transparent 55%),
      radial-gradient(360px 200px at -20% 110%, rgba(14, 107, 98, 0.18), transparent 50%),
      #efe6d8;
  }

  .back {
    position: absolute;
    top: 8px;
    left: 6px;
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: #0e6b62;
    cursor: pointer;
  }

  .hero {
    padding: 28px 8px 8px;
    text-align: center;
  }

  .mark {
    display: grid;
    place-items: center;
    width: 48px;
    height: 48px;
    margin: 0 auto 12px;
    border-radius: 16px;
    background: #0e6b62;
    box-shadow: 0 10px 24px rgba(14, 107, 98, 0.28);
  }

  .eyebrow {
    margin: 0;
    color: #0e6b62;
    font-size: 0.92rem;
    font-weight: 700;
  }

  h1 {
    margin: 4px 0 0;
    font-size: 2.4rem;
    font-weight: 700;
    line-height: 1.1;
    color: #0e6b62;
  }

  .lead {
    margin: 8px auto 0;
    max-width: 18rem;
    color: #5c534c;
    font-size: 1rem;
    line-height: 1.45;
  }

  .flow {
    list-style: none;
    margin: 18px 0 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .flow li {
    display: grid;
    grid-template-columns: 34px 1fr 36px;
    gap: 10px;
    align-items: center;
    padding: 12px;
    border: 1px solid rgba(36, 28, 22, 0.08);
    border-radius: 16px;
    background: rgba(255, 253, 249, 0.92);
  }

  .num {
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    border-radius: 999px;
    background: #e7f3f1;
    color: #0e6b62;
    font-weight: 700;
  }

  .flow strong {
    display: block;
    font-size: 1.02rem;
    line-height: 1.25;
  }

  .flow p {
    margin: 2px 0 0;
    color: #6b6258;
    font-size: 0.9rem;
    line-height: 1.4;
  }

  .icon {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: 12px;
    background: #fff;
  }

  .trust {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 14px;
  }

  .trust-item {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 10px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.78);
    color: #0e6b62;
    font-size: 0.82rem;
    font-weight: 650;
  }

  .cta {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    min-height: 50px;
    margin-top: auto;
    padding: 12px 14px;
    border: 0;
    border-radius: 14px;
    background: #0e6b62;
    color: #fff;
    font: inherit;
    font-weight: 700;
    cursor: pointer;
    box-shadow: 0 12px 28px rgba(14, 107, 98, 0.24);
  }

  .cta img {
    width: 24px;
    height: 24px;
    border-radius: 7px;
    object-fit: cover;
    background: #fff;
  }
</style>
