// ESM modules cache their runtime. Serialize mount/dispose across rapid project
// switches so a stale mount cannot clear a newer application's global bridges.
let operations: Promise<unknown> = Promise.resolve()
export function enqueueRemoteOperation<T>(operation: () => Promise<T> | T): Promise<T> {
  const result = operations.then(operation, operation)
  operations = result.catch(() => undefined)
  return result
}
