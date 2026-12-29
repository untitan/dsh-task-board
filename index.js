/**
 * Host half of dsh-task-board.
 *
 * Task-card metadata is deliberately kept outside the plugin: it is persisted
 * in DSH's own storage service as the `dsh_task_board` domain, and the Client
 * reads and writes it through an authenticated same-origin route. The plugin
 * entry config carries no task data.
 */
import { createRequire } from 'node:module'
import path from 'node:path'
import fs from 'node:fs'
import { pathToFileURL } from 'node:url'

/** Authenticated DSH Connection route used by the Client to read and write card data. */
export const BOARD_ROUTE = '/api/dsh-task-board/board'

/** DSH storage domain holding the board state; valid storage names use underscores. */
export const STORAGE_DOMAIN = 'dsh_task_board'

const STORAGE_VERSION = 1

// A locally installed bundle must not add its own copy of a DSH-provided
// package. Resolve Zod and Storage Domain from the running DSH installation
// instead. The environment variable exists in terminals spawned by DSH, but
// not in the Desktop host process, so fall back to the installation paths in
// argv.
function findDshRoot() {
  const seeds = [process.env.DSH_INSTALL_DIR, ...process.argv.slice(1)]
  for (const seed of seeds) {
    if (typeof seed !== 'string' || seed.length === 0) continue
    let dir = /\.(?:m?js|cjs)$/.test(seed) ? path.dirname(seed) : seed
    for (let depth = 0; depth < 12; depth++) {
      if (fs.existsSync(path.join(dir, 'node_modules', '@deepseek-ai', 'dsh-storage-domain', 'package.json'))) {
        return dir
      }
      const parent = path.dirname(dir)
      if (parent === dir) break
      dir = parent
    }
  }
  return undefined
}

const dshRoot = findDshRoot()
if (dshRoot === undefined) {
  throw new Error('dsh-task-board: cannot locate the running DSH installation for storage capabilities')
}
const requireFromDsh = createRequire(path.join(dshRoot, 'package.json'))
const { z } = requireFromDsh('zod')
const { defineDomain } = await import(pathToFileURL(requireFromDsh.resolve('@deepseek-ai/dsh-storage-domain')).href)

const boardSchema = z.object({
  version: z.literal(1),
  cards: z.record(z.string(), z.unknown()),
})

const boardStateSchema = z.object({
  revision: z.number().int().nonnegative(),
  board: boardSchema,
})

/** Storage domain declaration: one global slot holds the complete board plus its write revision. */
export const boardDomainSpec = defineDomain({
  name: STORAGE_DOMAIN,
  version: STORAGE_VERSION,
  tables: {},
  global: {
    schema: boardStateSchema,
    initial: { revision: 0, board: { version: 1, cards: {} } },
  },
})

function jsonResponse(status, body, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...extraHeaders,
    },
  })
}

function errorResponse(status, code, message, extraHeaders = {}) {
  return jsonResponse(status, { error: { code, message } }, extraHeaders)
}

function invalidRequest(message) {
  return errorResponse(400, 'dsh-task-board/invalid-request', message)
}

/**
 * Build the request handler for the board route.
 *
 * Writes are serialized inside the Host so two near-simultaneous requests
 * cannot both commit the same revision. A stale revision receives the current
 * board and revision with HTTP 409, letting the Client reload before retrying.
 *
 * @param domain - Opened `dsh_task_board` storage domain.
 * @returns Fetch handler for GET and POST requests.
 */
export function createBoardApi(domain) {
  let writes = Promise.resolve()

  function readState() {
    return boardStateSchema.parse(domain.global.get())
  }

  function enqueueWrite(operation) {
    const result = writes.then(operation)
    writes = result.then(() => undefined, () => undefined)
    return result
  }

  return async function handleBoardRequest(request) {
    try {
      if (request.method === 'GET') {
        const state = readState()
        return jsonResponse(200, { board: state.board, revision: state.revision })
      }
      if (request.method !== 'POST') {
        return errorResponse(405, 'dsh-task-board/method-not-allowed', 'Use GET or POST', { allow: 'GET, POST' })
      }

      let payload
      try {
        payload = await request.json()
      } catch (_) {
        return invalidRequest('Request body must be valid JSON')
      }
      if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
        return invalidRequest('Request body must be a JSON object')
      }
      if (!Number.isInteger(payload.revision) || payload.revision < 0) {
        return invalidRequest('revision must be a non-negative integer')
      }
      const parsed = boardSchema.safeParse(payload.board)
      if (!parsed.success) {
        return invalidRequest('board must contain version 1 and a cards object')
      }

      return await enqueueWrite(async () => {
        const current = readState()
        if (payload.revision !== current.revision) {
          return jsonResponse(409, {
            error: {
              code: 'dsh-task-board/conflict',
              message: 'The task board changed in another window',
            },
            board: current.board,
            revision: current.revision,
          })
        }
        const next = { revision: current.revision + 1, board: parsed.data }
        await domain.global.set(next)
        return jsonResponse(200, { board: next.board, revision: next.revision })
      })
    } catch (error) {
      return errorResponse(
        500,
        'dsh-task-board/storage-error',
        error instanceof Error ? error.message : String(error),
      )
    }
  }
}

/**
 * Mount the board storage domain and its authenticated route.
 *
 * @param ctx - Plugin Host context.
 */
export function apply(ctx) {
  ctx.inject(['connection', 'storageDomain'], (child) => {
    child.effect(async () => {
      const domain = await child.storageDomain.open(boardDomainSpec)
      let disposeRoute
      try {
        disposeRoute = child.connection.fetch.register({
          path: BOARD_ROUTE,
          methods: ['GET', 'POST'],
          requestBody: 'buffered',
          fetch: createBoardApi(domain),
        })
      } catch (error) {
        await domain.close().catch(() => {})
        throw error
      }
      return async () => {
        await disposeRoute()
        await domain.close()
      }
    }, 'dsh-task-board: board storage and API route')
  })
}
