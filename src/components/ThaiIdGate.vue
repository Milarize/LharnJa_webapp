<template>
  <div class="thaid-gate" aria-label="ยืนยันตัวตนด้วย ThaID">
    <header class="consent-bar">
      <button aria-label="ย้อนกลับ" class="back" type="button" @click="emit('cancel')">
        <v-icon icon="mdi-chevron-left" size="28" />
      </button>
      <strong>ยืนยันตัวตน</strong>
    </header>

    <div class="consent-card">
      <div class="consent-brand">
        <img alt="" :src="thaidLogo" />
        <div>
          <strong>{{ serviceName }}</strong>
          <span>{{ company }}</span>
        </div>
      </div>
      <p class="consent-ask">{{ serviceName }} มีการร้องขอให้ท่านยืนยันตัวตน</p>

      <div class="consent-rule" />

      <h3>มีการใช้งานบริการข้อมูลดังต่อไปนี้</h3>
      <ul>
        <li v-for="item in dataUses" :key="item">{{ item }}</li>
      </ul>

      <h3>ธุรกรรมนี้ต้องใช้การยืนยันตัวตนดังต่อไปนี้</h3>
      <div class="consent-pin">
        <v-icon color="#1a73e8" icon="mdi-dialpad" size="22" />
        <span>ยืนยันตัวตนด้วยรหัส PIN</span>
      </div>

      <p class="consent-ref">หมายเลขอ้างอิง : {{ reference }}</p>
    </div>

    <div class="consent-actions">
      <button class="yes" type="button" @click="emit('confirm')">ยินยอม</button>
      <button class="no" type="button" @click="emit('cancel')">ไม่ยินยอม</button>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { assetUrl } from '@/domain/assetUrl'

  const thaidLogo = assetUrl('thaid.png')

  withDefaults(
    defineProps<{
      name?: string
      relation?: string
      maskedId?: string
      detail?: string
      kind?: 'family' | 'provider'
      serviceName?: string
      company?: string
    }>(),
    {
      kind: 'family',
      detail: '',
      name: '',
      relation: '',
      maskedId: '',
      serviceName: 'หลานจ๋า',
      company: 'บริษัท คอนโทรล ดาต้า (ประเทศไทย) จำกัด',
    },
  )

  const emit = defineEmits<{ confirm: []; cancel: [] }>()

  const reference = Array.from({ length: 6 }, () => {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    return alphabet[Math.floor(Math.random() * alphabet.length)]
  }).join('')

  const dataUses = [
    'เลขประจำตัวประชาชน',
    'ชื่อจริง ภาษาไทย',
    'นามสกุล ภาษาไทย',
    'ชื่อจริง ภาษาอังกฤษ',
    'นามสกุล ภาษาอังกฤษ',
    'เพศ',
    'วัน/เดือน/ปีเกิด',
  ]
</script>

<style scoped>
  .thaid-gate {
    display: flex;
    flex-direction: column;
    min-height: 100%;
    background: #0b57d0;
  }

  .consent-bar {
    display: grid;
    grid-template-columns: 40px 1fr 40px;
    align-items: center;
    padding: 8px 8px 12px;
    color: #fff;
  }

  .consent-bar strong {
    text-align: center;
    font-size: 1.15rem;
  }

  .consent-bar .back {
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border: 0;
    background: transparent;
    color: inherit;
    cursor: pointer;
  }

  .consent-card {
    flex: 1;
    margin-top: 4px;
    padding: 18px 18px 12px;
    border-radius: 18px 18px 0 0;
    background: #fff;
    color: #1f2937;
  }

  .consent-brand {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .consent-brand img {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    object-fit: cover;
    background: #fff;
  }

  .consent-brand strong,
  .consent-brand span {
    display: block;
  }

  .consent-brand span {
    color: #6b7280;
    font-size: 0.85rem;
  }

  .consent-ask {
    margin: 14px 0 12px;
    font-size: 1.02rem;
  }

  .consent-rule {
    height: 1px;
    margin-bottom: 14px;
    background: #e5e7eb;
  }

  .consent-card h3 {
    margin: 0 0 8px;
    font-size: 0.98rem;
  }

  .consent-card ul {
    margin: 0 0 16px;
    padding-left: 1.1rem;
    color: #374151;
  }

  .consent-card li {
    margin: 4px 0;
  }

  .consent-pin {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 18px;
  }

  .consent-ref {
    margin: 0;
    color: #6b7280;
    font-size: 0.9rem;
    text-align: right;
  }

  .consent-actions {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 12px 16px 16px;
    background: #fff;
  }

  .consent-actions button {
    min-height: 48px;
    border-radius: 10px;
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }

  .consent-actions .yes {
    border: 0;
    background: #0b57d0;
    color: #fff;
  }

  .consent-actions .no {
    border: 1.5px solid #0b57d0;
    background: #fff;
    color: #0b57d0;
  }
</style>
