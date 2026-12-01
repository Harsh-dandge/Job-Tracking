import { Browser } from '@capacitor/browser'
import { Capacitor } from '@capacitor/core'
import { openUrl } from '@tauri-apps/plugin-opener'

export async function openApplyLink(url: string) {
  if ('__TAURI_INTERNALS__' in window) {
    await openUrl(url)
    return
  }
  if (Capacitor.isNativePlatform()) {
    await Browser.open({ url })
    return
  }
  window.open(url, '_blank', 'noopener,noreferrer')
}
