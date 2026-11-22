// ESM modules cache their runtime. Serialize mount/dispose across rapid project
// switches so a stale mount cannot clear a newer application's global bridges.
let operations: Promise<unknown> = Promise.resolve()
export function enqueueRemoteOperation<T>(operation: () => Promise<T> | T): Promise<T> {
  const result = operations.then(operation, operation)
  operations = result.catch(() => undefined)
  return result
}

// Waiting for assets is not a shared lifecycle operation. Abort only the waiter;
// import() and the shared stylesheet request may finish and serve later visits.
export async function waitForRemoteAssets<T>(work: Promise<T>, signal: AbortSignal, timeout = 30000): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  let abort: () => void = () => {}
  const limit = new Promise<never>((_, reject) => {
    abort = () => reject(new Error('项目加载已取消'))
    if (signal.aborted) abort()
    else {
      signal.addEventListener('abort', abort, { once: true })
      timer = setTimeout(() => reject(new Error('项目资源等待超时，请重试。')), timeout)
    }
  })
  try { return await Promise.race([work, limit]) }
  finally { clearTimeout(timer); signal.removeEventListener('abort', abort) }
}
