import { useEffect, useRef, useState } from "react"

type AlertOptions = {
  /** The patient can still wait. The alert comes when this ends. */
  isWaiting: boolean
  title: string
  body: string
}

/**
 * "Alert me": a sound, a vibration and a notification, once, when it is time to go. It works only
 * while the page is open: nothing is sent from the server. Without the permission for
 * notifications, and on Android, where a page cannot show one by itself, the sound remains.
 */
export function useQueueAlert() {
  const [isOn, setIsOn] = useState(false)
  const audioRef = useRef<AudioContext | null>(null)

  // Leaving the page ends the alert.
  useEffect(() => () => void audioRef.current?.close(), [])

  /** Call it from a click: browsers allow sound and ask for permission only then. */
  function turnOn() {
    setIsOn(true)
    try {
      audioRef.current ??= new AudioContext()
      void audioRef.current.resume()
    } catch {
      // No sound on this device. The page still shows when to go.
    }
    if ("Notification" in window && Notification.permission === "default") {
      void Notification.requestPermission()
    }
  }

  return { isOn, turnOn, audioRef }
}

/** Gives the alert of useQueueAlert() when isWaiting ends. Until then the screen stays on. */
export function useAlertWhenDue(
  { isOn, audioRef }: ReturnType<typeof useQueueAlert>,
  { isWaiting, title, body }: AlertOptions
) {
  const wasWaitingRef = useRef(false)
  useScreenOn(isOn && isWaiting)

  useEffect(() => {
    const isDue = wasWaitingRef.current && !isWaiting
    wasWaitingRef.current = isWaiting
    if (!isOn || !isDue) return
    if (audioRef.current) playSound(audioRef.current)
    // Not on iPhones.
    navigator.vibrate?.([300, 150, 300, 150, 300])
    showNotification(title, body)
  }, [isOn, isWaiting, title, body, audioRef])
}

/** A phone that locks itself stops the page, and then no alert comes. Not every browser can do this. */
function useScreenOn(isNeeded: boolean) {
  useEffect(() => {
    if (!isNeeded || !("wakeLock" in navigator)) return
    let isOver = false
    let lock: WakeLockSentinel | undefined

    async function keepOn() {
      if (document.visibilityState !== "visible") return
      try {
        const newLock = await navigator.wakeLock.request("screen")
        // The page was left while the browser was answering.
        if (isOver) await newLock.release()
        else lock = newLock
      } catch {
        // Refused, such as with a low battery. The page already asks to keep the screen on.
      }
    }

    void keepOn()
    // The browser ends it when another tab or app comes to the front.
    document.addEventListener("visibilitychange", keepOn)
    return () => {
      isOver = true
      document.removeEventListener("visibilitychange", keepOn)
      void lock?.release()
    }
  }, [isNeeded])
}

/** Three short, rising tones. */
function playSound(audio: AudioContext) {
  void audio.resume()
  for (const [index, frequency] of [660, 880, 1100].entries()) {
    const start = audio.currentTime + index * 0.35
    const tone = audio.createOscillator()
    const volume = audio.createGain()
    tone.frequency.value = frequency
    volume.gain.setValueAtTime(0.4, start)
    // Fades out. Stopping at once would click.
    volume.gain.exponentialRampToValueAtTime(0.001, start + 0.3)
    tone.connect(volume).connect(audio.destination)
    tone.start(start)
    tone.stop(start + 0.3)
  }
}

function showNotification(title: string, body: string) {
  if (!("Notification" in window) || Notification.permission !== "granted") {
    return
  }
  try {
    const notification = new Notification(title, { body })
    notification.onclick = () => window.focus()
  } catch {
    // Chrome on Android allows this only from a service worker.
  }
}
