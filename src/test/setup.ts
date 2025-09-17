import '@testing-library/jest-dom'

// 创建完整的 jsdom 环境
const { JSDOM } = require('jsdom')

// 设置 jsdom 环境
const jsdom = new JSDOM('<!doctype html><html><body></body></html>', {
  url: 'http://localhost',
  pretendToBeVisual: true,
})

// 设置全局对象
global.window = jsdom.window
global.document = jsdom.window.document
global.navigator = jsdom.window.navigator
global.Node = jsdom.window.Node
global.Element = jsdom.window.Element
global.HTMLElement = jsdom.window.HTMLElement
global.DocumentFragment = jsdom.window.DocumentFragment
global.SVGElement = jsdom.window.SVGElement
global.XMLHttpRequest = jsdom.window.XMLHttpRequest
global.FormData = jsdom.window.FormData
global.WebSocket = jsdom.window.WebSocket

// 模拟全局对象
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
})

// 模拟 requestAnimationFrame
globalThis.requestAnimationFrame = (callback: FrameRequestCallback) => {
  return setTimeout(callback, 0) as unknown as number
}

// 模拟 cancelAnimationFrame
globalThis.cancelAnimationFrame = (handle: number) => {
  clearTimeout(handle)
}

// 模拟 setInterval
globalThis.setInterval = (callback: TimerHandler, delay?: number, ...args: any[]) => {
  return setTimeout(callback, delay) as any
}

// 模拟 clearInterval
globalThis.clearInterval = (timeout?: string | number | NodeJS.Timeout) => {
  clearTimeout(timeout as any)
}

// 模拟其他可能需要的全局对象
if (typeof performance === 'undefined') {
  (globalThis as any).performance = {
    now: () => Date.now()
  }
}

// 模拟 TextEncoder 和 TextDecoder
if (typeof TextEncoder === 'undefined') {
  (globalThis as any).TextEncoder = class TextEncoder {
    encode(input: string) {
      return new Uint8Array(input.split('').map(char => char.charCodeAt(0)))
    }
  }
}

if (typeof TextDecoder === 'undefined') {
  (globalThis as any).TextDecoder = class TextDecoder {
    decode(input: Uint8Array) {
      return String.fromCharCode.apply(null, Array.from(input))
    }
  }
}

// 确保所有必要的 DOM 方法存在
if (!document.body.appendChild) {
  document.body.appendChild = function<T extends Node>(node: T): T {
    return node
  }
}

if (!document.createElement) {
  document.createElement = function(tagName: string) {
    return jsdom.window.document.createElement(tagName)
  }
}

if (!document.createTextNode) {
  document.createTextNode = function(text: string) {
    return jsdom.window.document.createTextNode(text)
  }
}

if (!document.getElementById) {
  document.getElementById = function(id: string) {
    return jsdom.window.document.getElementById(id)
  }
}

if (!document.querySelector) {
  document.querySelector = function(selector: string) {
    return jsdom.window.document.querySelector(selector)
  }
}

if (!document.querySelectorAll) {
  document.querySelectorAll = function(selector: string) {
    return jsdom.window.document.querySelectorAll(selector)
  }
}
