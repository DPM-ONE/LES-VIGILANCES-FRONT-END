const DIAL = '+242'

function _stripLocal(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  return digits.startsWith('242') ? digits.slice(3) : digits
}

function _build(local: string): string {
  const d = local.slice(0, 9)
  let r = DIAL
  if (d.length > 0) r += ' ' + d.slice(0, 2)
  if (d.length > 2) r += ' ' + d.slice(2, 5)
  if (d.length > 5) r += ' ' + d.slice(5, 7)
  if (d.length > 7) r += ' ' + d.slice(7, 9)
  return r
}

export function usePhone() {
  function formatPhone(raw: string | null | undefined): string {
    if (!raw) return '—'
    const local = _stripLocal(raw)
    if (!local) return raw
    return _build(local)
  }

  function cleanPhone(raw: string | null | undefined): string {
    if (!raw) return ''
    const local = _stripLocal(raw)
    if (!local) return ''
    return _build(local)
  }

  function onPhoneFocus(e: Event) {
    const input = e.target as HTMLInputElement
    if (!input.value.trim()) {
      input.value = DIAL + ' '
      input.dispatchEvent(new Event('input'))
      setTimeout(() => input.setSelectionRange(input.value.length, input.value.length), 0)
    }
  }

  return { formatPhone, cleanPhone, onPhoneFocus }
}
