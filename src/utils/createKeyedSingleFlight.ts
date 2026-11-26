export function createKeyedSingleFlight<Key, Result>(
  run: (key: Key) => Promise<Result>,
): (key: Key) => Promise<Result> {
  const inFlight = new Map<Key, Promise<Result>>()

  return (key) => {
    const existing = inFlight.get(key)
    if (existing) return existing

    let request: Promise<Result>
    request = Promise.resolve()
      .then(() => run(key))
      .finally(() => {
        if (inFlight.get(key) === request) inFlight.delete(key)
      })
    inFlight.set(key, request)
    return request
  }
}
