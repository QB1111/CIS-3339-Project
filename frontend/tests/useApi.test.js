import { describe, it, expect, vi } from 'vitest'
import { useApi } from '../src/composables/useApi'

describe('useApi', () => {
  it('starts with empty state', () => {
    const state = useApi(vi.fn())
    expect(state.data.value).toBeNull()
    expect(state.error.value).toBeNull()
    expect(state.loading.value).toBe(false)
  })

  it('handles loading and success', async () => {
    const state = useApi(async () => ['record'])
    const pending = state.execute()

    expect(state.loading.value).toBe(true)

    await pending

    expect(state.data.value).toEqual(['record'])
    expect(state.loading.value).toBe(false)
    expect(state.error.value).toBeNull()
  })

  it('handles errors and retries with the same arguments', async () => {
    const request = vi.fn()
      .mockRejectedValueOnce(new Error('Server unavailable'))
      .mockResolvedValueOnce(['recovered'])

    const state = useApi(request)

    await state.execute('test')

    expect(state.error.value).toBe('Server unavailable')
    expect(state.data.value).toBeNull()
    expect(state.loading.value).toBe(false)

    await state.execute()

    expect(request).toHaveBeenLastCalledWith('test')
    expect(state.data.value).toEqual(['recovered'])
    expect(state.error.value).toBeNull()
  })

  it('does not allow an older response to overwrite newer data', async () => {
    let finishOld
    const request = vi.fn()
      .mockImplementationOnce(() =>
        new Promise(resolve => { finishOld = resolve })
      )
      .mockResolvedValueOnce(['new'])

    const state = useApi(request)
    const oldRequest = state.execute('old')

    await state.execute('new')

    finishOld(['old'])
    await oldRequest

    expect(state.data.value).toEqual(['new'])
  })
})
