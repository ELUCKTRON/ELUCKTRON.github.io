import { spawn, type ChildProcess } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'

const { env } = process
const PROGRAMS = [env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean)
const USUAL_PATHS = [
  ...PROGRAMS.map((dir) => `${dir}/Google/Chrome/Application/chrome.exe`),
  ...PROGRAMS.map((dir) => `${dir}/Microsoft/Edge/Application/msedge.exe`),
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/microsoft-edge',
]

function findBrowser() {
  if (env.CHROME_PATH) {
    if (existsSync(env.CHROME_PATH)) return env.CHROME_PATH
    throw new Error(`CHROME_PATH points to a missing file: ${env.CHROME_PATH}`)
  }
  const found = USUAL_PATHS.find((file) => existsSync(file))
  if (!found) throw new Error('No Chrome or Edge found. Set CHROME_PATH to its program file.')
  return found
}

interface Reply {
  id?: number
  result?: Record<string, unknown>
  error?: { message: string }
}

/** One tab, driven over Chrome's debugging protocol. */
class Tab {
  private readonly socket: WebSocket
  private lastId = 0
  private readonly waiting = new Map<number, (reply: Reply) => void>()

  constructor(socket: WebSocket) {
    this.socket = socket
    socket.addEventListener('message', ({ data }) => {
      const reply = JSON.parse(String(data)) as Reply
      if (reply.id === undefined) return
      this.waiting.get(reply.id)?.(reply)
      this.waiting.delete(reply.id)
    })
  }

  static async open(address: string) {
    const socket = new WebSocket(address)
    await new Promise<void>((resolve, reject) => {
      socket.addEventListener('open', () => resolve())
      socket.addEventListener('error', () => reject(new Error('Chrome closed the connection.')))
    })
    return new Tab(socket)
  }

  async send(method: string, params: object = {}) {
    const id = ++this.lastId
    const reply = await new Promise<Reply>((resolve) => {
      this.waiting.set(id, resolve)
      this.socket.send(JSON.stringify({ id, method, params }))
    })
    if (reply.error) throw new Error(`${method}: ${reply.error.message}`)
    return reply.result ?? {}
  }

  async evaluate(expression: string) {
    const { result } = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    })
    return (result as { value?: unknown }).value
  }

  close() {
    this.socket.close()
  }
}

/** Prints pages to PDF with the installed Chrome or Edge, hidden and with an empty profile. */
export class ChromePrinter {
  private readonly process: ChildProcess
  private readonly profileDir: string

  constructor() {
    this.profileDir = mkdtempSync(path.join(tmpdir(), 'cv-pdf-'))
    this.process = spawn(
      findBrowser(),
      [
        '--headless=new',
        '--remote-debugging-port=0',
        `--user-data-dir=${this.profileDir}`,
        '--no-first-run',
        'about:blank',
      ],
      { stdio: 'ignore' },
    )
  }

  /** Opens `url`, waits for `selector`, adds `css`, waits for the fonts, and returns the PDF. */
  async print(url: string, selector: string, css: string): Promise<Buffer> {
    const port = await this.port()
    const target = await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(url)}`, {
      method: 'PUT',
    })
    const { webSocketDebuggerUrl } = (await target.json()) as { webSocketDebuggerUrl: string }
    const tab = await Tab.open(webSocketDebuggerUrl)
    try {
      await until(
        async () =>
          await tab.evaluate(`Boolean(document.querySelector(${JSON.stringify(selector)}))`),
        `${url} never showed ${selector}`,
      )
      await tab.evaluate(
        `document.head.append(Object.assign(document.createElement('style'), { textContent: ${JSON.stringify(css)} }))`,
      )
      // Asking for a layout first makes the added fonts start loading.
      await tab.evaluate('document.body.offsetHeight, document.fonts.ready.then(() => true)')
      // The page sets the document title here, which becomes the title of the PDF.
      await tab.evaluate(`window.dispatchEvent(new Event('beforeprint'))`)
      const { data } = await tab.send('Page.printToPDF', {
        preferCSSPageSize: true,
        printBackground: true,
        displayHeaderFooter: false,
        generateTaggedPDF: true,
      })
      return Buffer.from(String(data), 'base64')
    } finally {
      tab.close()
    }
  }

  async close() {
    const exited = new Promise((resolve) => this.process.once('exit', resolve))
    this.process.kill()
    await exited
    rmSync(this.profileDir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })
  }

  /** Chrome picks a free port and writes it to a file in its profile. */
  private async port() {
    const file = path.join(this.profileDir, 'DevToolsActivePort')
    await until(
      async () => existsSync(file) && readFileSync(file, 'utf8').includes('\n'),
      'Chrome did not start.',
    )
    return readFileSync(file, 'utf8').split('\n')[0]
  }
}

async function until(check: () => Promise<unknown>, problem: string) {
  for (let tries = 0; tries < 100; tries++) {
    if (await check()) return
    await sleep(150)
  }
  throw new Error(problem)
}
