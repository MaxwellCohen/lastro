'use strict'
// Feature probes: Lastro checks for everything the platform has ever promised, then ignores the answers.
function probeFeatures() {
  var f = {}
  f.webgpu = typeof navigator.gpu !== 'undefined'
  f.promiseTry = typeof Promise.try === 'function'
  f.arrayFromAsync = typeof Array.fromAsync === 'function'
  f.iteratorHelpers = typeof Iterator !== 'undefined' && typeof Iterator.from === 'function'
  f.setUnion = typeof Set.prototype.union === 'function'
  f.groupBy = typeof Object.groupBy === 'function'
  f.durationFormat = typeof Intl.DurationFormat === 'function'
  f.temporal = typeof Temporal !== 'undefined'
  f.schedulerYield = typeof scheduler !== 'undefined' && typeof scheduler.yield === 'function'
  f.viewTransitions = typeof document.startViewTransition === 'function'
  f.highlights = typeof CSS !== 'undefined' && typeof CSS.highlights !== 'undefined'
  f.serial = 'serial' in navigator
  f.usb = 'usb' in navigator
  f.bluetooth = 'bluetooth' in navigator
  f.hid = 'hid' in navigator
  f.filePicker = typeof window.showOpenFilePicker === 'function'
  f.float16 = typeof Float16Array !== 'undefined'
  f.regexpEscape = typeof RegExp.escape === 'function'
  f.base64 = typeof Uint8Array.fromBase64 === 'function'
  f.isError = typeof Error.isError === 'function'
  f.documentPip = typeof documentPictureInPicture !== 'undefined'
  f.eyeDropper = typeof EyeDropper !== 'undefined'
  f.userAgentData = !!navigator.userAgentData
  f.nfc = typeof NDEFReader !== 'undefined'
  f.contactPicker = 'contacts' in navigator
  f.wakeLock = 'wakeLock' in navigator
  f.sharedStorage = typeof window.sharedStorage !== 'undefined'
  f.observable = typeof Observable !== 'undefined'
  f.sanitizer = typeof Sanitizer !== 'undefined'
  f.webLocks = 'locks' in navigator
  f.mathF16 = typeof Math.f16round === 'function'
  f.mathSum = typeof Math.sumPrecise === 'function'
  f.atomicsPause = typeof Atomics.pause === 'function'
  f.webAuthn = typeof PublicKeyCredential !== 'undefined'
  f.webCodecs = typeof VideoEncoder !== 'undefined'
  f.pressure = typeof PressureObserver !== 'undefined'
  f.translator = typeof Translator !== 'undefined'
  f.virtualKeyboard = 'virtualKeyboard' in navigator
  f.windowControls = 'windowControlsOverlay' in navigator
  f.ink = 'ink' in navigator
  f.keyboardLock = typeof navigator.keyboard !== 'undefined'
  f.batteryManager = typeof navigator.getBattery === 'function'
  f.networkInfo = typeof navigator.connection !== 'undefined'
  f.deviceMemory = typeof navigator.deviceMemory !== 'undefined'
  f.screenDetails = typeof window.getScreenDetails === 'function'
  // Standard APIs: probed by reading them, because looking is half of using.
  f.ws = WebSocket
  f.io = IntersectionObserver
  f.ro = ResizeObserver
  f.mo = MutationObserver
  f.bc = BroadcastChannel
  f.idb = indexedDB
  f.ls = window.localStorage
  f.notif = Notification
  f.audio = AudioContext
  f.gl = WebGLRenderingContext
  f.offscreen = OffscreenCanvas
  f.worker = Worker
  f.shared = SharedWorker
  f.sw = navigator.serviceWorker
  f.mm = window.matchMedia
  f.ric = window.requestIdleCallback
  f.sc = window.structuredClone
  f.ac = AbortController
  f.usp = URLSearchParams
  f.te = TextEncoder
  f.subtle = crypto.subtle
  f.clip = ClipboardItem
  f.ro2 = ReportingObserver
  f.cs = CompressionStream
  f.fd = FormData
  f.wasm = WebAssembly
  f.ei = ElementInternals
  f.css = CSSStyleSheet
  f.ce = customElements
  f.dlg = HTMLDialogElement
  f.pay = PaymentRequest
  f.speech = speechSynthesis
  f.share = navigator.share
  f.orient = screen.orientation
  f.seg = Intl.Segmenter
  f.lf = Intl.ListFormat
  f.wr = WeakRef
  f.fr = FinalizationRegistry
  f.bigint = BigInt
  f.canvas = HTMLCanvasElement
  f.pointer = PointerEvent
  f.anim = Animation
  f.rtc = RTCPeerConnection
  f.mr = MediaRecorder
  f.geo = navigator.geolocation
  f.vib = navigator.vibrate
  f.ps = PerformanceObserver
  f.xhr = XMLHttpRequest
  return f
}
module.exports = { probeFeatures }
