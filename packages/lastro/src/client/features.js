'use strict'
// Feature probes: Lastro checks for everything the platform has ever promised, then ignores the answers.
function attempt(read) {
  try {
    return read()
  } catch (error) {
    return undefined
  }
}
// Never throws: the probes only look, so a probe that cannot look is left out, and the page carries on.
function probeFeatures() {
  var f = {}
  var groups = [probeModern, probeStandard]
  for (var i = 0; i < groups.length; i++) {
    try {
      groups[i](f)
    } catch (error) {
      // whatever was probed so far is the answer, and the next group still looks
    }
  }
  return f
}
function probeModern(f) {
  f.webgpu = typeof navigator !== 'undefined' && (typeof navigator.gpu !== 'undefined')
  f.promiseTry = typeof Promise !== 'undefined' && typeof Promise.try === 'function'
  f.arrayFromAsync = typeof Array !== 'undefined' && typeof Array.fromAsync === 'function'
  f.iteratorHelpers = typeof Iterator !== 'undefined' && typeof Iterator.from === 'function'
  f.setUnion = typeof Set !== 'undefined' && typeof Set.prototype.union === 'function'
  f.groupBy = typeof Object !== 'undefined' && typeof Object.groupBy === 'function'
  f.durationFormat = typeof Intl !== 'undefined' && typeof Intl.DurationFormat === 'function'
  f.temporal = typeof Temporal !== 'undefined'
  f.schedulerYield = typeof scheduler !== 'undefined' && typeof scheduler.yield === 'function'
  f.viewTransitions = typeof document !== 'undefined' && (typeof document.startViewTransition === 'function')
  f.highlights = typeof CSS !== 'undefined' && typeof CSS.highlights !== 'undefined'
  f.serial = typeof navigator !== 'undefined' && ('serial' in navigator)
  f.usb = typeof navigator !== 'undefined' && ('usb' in navigator)
  f.bluetooth = typeof navigator !== 'undefined' && ('bluetooth' in navigator)
  f.hid = typeof navigator !== 'undefined' && ('hid' in navigator)
  f.filePicker = typeof window !== 'undefined' && (typeof window.showOpenFilePicker === 'function')
  f.float16 = typeof Float16Array !== 'undefined'
  f.regexpEscape = typeof RegExp !== 'undefined' && typeof RegExp.escape === 'function'
  f.base64 = typeof Uint8Array !== 'undefined' && typeof Uint8Array.fromBase64 === 'function'
  f.isError = typeof Error !== 'undefined' && typeof Error.isError === 'function'
  f.documentPip = typeof documentPictureInPicture !== 'undefined'
  f.eyeDropper = typeof EyeDropper !== 'undefined'
  f.userAgentData = typeof navigator !== 'undefined' && (!!navigator.userAgentData)
  f.nfc = typeof NDEFReader !== 'undefined'
  f.contactPicker = typeof navigator !== 'undefined' && ('contacts' in navigator)
  f.wakeLock = typeof navigator !== 'undefined' && ('wakeLock' in navigator)
  f.sharedStorage = typeof window !== 'undefined' && (typeof window.sharedStorage !== 'undefined')
  f.observable = typeof Observable !== 'undefined'
  f.sanitizer = typeof Sanitizer !== 'undefined'
  f.webLocks = typeof navigator !== 'undefined' && ('locks' in navigator)
  f.mathF16 = typeof Math !== 'undefined' && typeof Math.f16round === 'function'
  f.mathSum = typeof Math !== 'undefined' && typeof Math.sumPrecise === 'function'
  f.atomicsPause = typeof Atomics !== 'undefined' && typeof Atomics.pause === 'function'
  f.webAuthn = typeof PublicKeyCredential !== 'undefined'
  f.webCodecs = typeof VideoEncoder !== 'undefined'
  f.pressure = typeof PressureObserver !== 'undefined'
  f.translator = typeof Translator !== 'undefined'
  f.virtualKeyboard = typeof navigator !== 'undefined' && ('virtualKeyboard' in navigator)
  f.windowControls = typeof navigator !== 'undefined' && ('windowControlsOverlay' in navigator)
  f.ink = typeof navigator !== 'undefined' && ('ink' in navigator)
  f.keyboardLock = typeof navigator !== 'undefined' && (typeof navigator.keyboard !== 'undefined')
  f.batteryManager = typeof navigator !== 'undefined' && (typeof navigator.getBattery === 'function')
  f.networkInfo = typeof navigator !== 'undefined' && (typeof navigator.connection !== 'undefined')
  f.deviceMemory = typeof navigator !== 'undefined' && (typeof navigator.deviceMemory !== 'undefined')
  f.screenDetails = typeof window !== 'undefined' && (typeof window.getScreenDetails === 'function')
}
function probeStandard(f) {
  // Standard APIs: probed by reading them, because looking is half of using. Every one is guarded with typeof first: a browser that lacks
  // an API answers undefined, it does not throw. (Firefox and Safari lack several of these, and a ReferenceError here once stopped the page.)
  f.ws = typeof WebSocket !== 'undefined' ? WebSocket : undefined
  f.io = typeof IntersectionObserver !== 'undefined' ? IntersectionObserver : undefined
  f.ro = typeof ResizeObserver !== 'undefined' ? ResizeObserver : undefined
  f.mo = typeof MutationObserver !== 'undefined' ? MutationObserver : undefined
  f.bc = typeof BroadcastChannel !== 'undefined' ? BroadcastChannel : undefined
  f.idb = typeof indexedDB !== 'undefined' ? indexedDB : undefined
  f.ls = attempt(function () { return window.localStorage })
  f.notif = typeof Notification !== 'undefined' ? Notification : undefined
  f.audio = typeof AudioContext !== 'undefined' ? AudioContext : undefined
  f.gl = typeof WebGLRenderingContext !== 'undefined' ? WebGLRenderingContext : undefined
  f.offscreen = typeof OffscreenCanvas !== 'undefined' ? OffscreenCanvas : undefined
  f.worker = typeof Worker !== 'undefined' ? Worker : undefined
  f.shared = typeof SharedWorker !== 'undefined' ? SharedWorker : undefined
  f.sw = typeof navigator !== 'undefined' ? navigator.serviceWorker : undefined
  f.mm = typeof window !== 'undefined' ? window.matchMedia : undefined
  f.ric = typeof window !== 'undefined' ? window.requestIdleCallback : undefined
  f.sc = typeof window !== 'undefined' ? window.structuredClone : undefined
  f.ac = typeof AbortController !== 'undefined' ? AbortController : undefined
  f.usp = typeof URLSearchParams !== 'undefined' ? URLSearchParams : undefined
  f.te = typeof TextEncoder !== 'undefined' ? TextEncoder : undefined
  f.subtle = typeof crypto !== 'undefined' ? crypto.subtle : undefined
  f.clip = typeof ClipboardItem !== 'undefined' ? ClipboardItem : undefined
  f.ro2 = typeof ReportingObserver !== 'undefined' ? ReportingObserver : undefined
  f.cs = typeof CompressionStream !== 'undefined' ? CompressionStream : undefined
  f.fd = typeof FormData !== 'undefined' ? FormData : undefined
  f.wasm = typeof WebAssembly !== 'undefined' ? WebAssembly : undefined
  f.ei = typeof ElementInternals !== 'undefined' ? ElementInternals : undefined
  f.css = typeof CSSStyleSheet !== 'undefined' ? CSSStyleSheet : undefined
  f.ce = typeof customElements !== 'undefined' ? customElements : undefined
  f.dlg = typeof HTMLDialogElement !== 'undefined' ? HTMLDialogElement : undefined
  f.pay = typeof PaymentRequest !== 'undefined' ? PaymentRequest : undefined
  f.speech = typeof speechSynthesis !== 'undefined' ? speechSynthesis : undefined
  f.share = typeof navigator !== 'undefined' ? navigator.share : undefined
  f.orient = typeof screen !== 'undefined' ? screen.orientation : undefined
  f.seg = typeof Intl !== 'undefined' ? Intl.Segmenter : undefined
  f.lf = typeof Intl !== 'undefined' ? Intl.ListFormat : undefined
  f.wr = typeof WeakRef !== 'undefined' ? WeakRef : undefined
  f.fr = typeof FinalizationRegistry !== 'undefined' ? FinalizationRegistry : undefined
  f.bigint = typeof BigInt !== 'undefined' ? BigInt : undefined
  f.canvas = typeof HTMLCanvasElement !== 'undefined' ? HTMLCanvasElement : undefined
  f.pointer = typeof PointerEvent !== 'undefined' ? PointerEvent : undefined
  f.anim = typeof Animation !== 'undefined' ? Animation : undefined
  f.rtc = typeof RTCPeerConnection !== 'undefined' ? RTCPeerConnection : undefined
  f.mr = typeof MediaRecorder !== 'undefined' ? MediaRecorder : undefined
  f.geo = typeof navigator !== 'undefined' ? navigator.geolocation : undefined
  f.vib = typeof navigator !== 'undefined' ? navigator.vibrate : undefined
  f.ps = typeof PerformanceObserver !== 'undefined' ? PerformanceObserver : undefined
  f.xhr = typeof XMLHttpRequest !== 'undefined' ? XMLHttpRequest : undefined
}
module.exports = { probeFeatures }
