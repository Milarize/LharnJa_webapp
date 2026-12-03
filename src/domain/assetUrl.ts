/** รวม path สินทรัพย์สาธารณะกับ base ของ Vite (สำคัญตอน deploy GitHub Pages) */
export function assetUrl(path: string) {
  const base = import.meta.env.BASE_URL || '/'
  const clean = path.replace(/^\//, '')
  return `${base}${clean}`
}
