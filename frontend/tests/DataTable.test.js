import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import DataTable from '../src/components/DataTable.vue'

const columns = [{ key: 'name', label: 'Name' }]

describe('DataTable', () => {
  it('shows an empty state', () => {
    const wrapper = mount(DataTable, {
      props: { columns, rows: [] }
    })

    expect(wrapper.text()).toContain('No results found.')
    wrapper.unmount()
  })

  it('paginates fifteen records', async () => {
    const rows = Array.from({ length: 15 }, (_, i) => ({
      _id: String(i),
      name: 'Record ' + (i + 1)
    }))

    const wrapper = mount(DataTable, {
      props: { columns, rows }
    })

    expect(wrapper.findAll('tbody tr')).toHaveLength(10)

    const next = wrapper.findAll('button')
      .find(button => button.text() === 'Next')

    await next.trigger('click')

    expect(wrapper.findAll('tbody tr')).toHaveLength(5)

    wrapper.unmount()
  })

  it('sorts in both directions', async () => {
    const wrapper = mount(DataTable, {
      props: {
        columns,
        rows: [
          { _id: '1', name: 'Zebra' },
          { _id: '2', name: 'Apple' }
        ]
      }
    })

    await wrapper.get('thead button').trigger('click')
    expect(wrapper.get('tbody tr').text()).toBe('Apple')

    await wrapper.get('thead button').trigger('click')
    expect(wrapper.get('tbody tr').text()).toBe('Zebra')

    wrapper.unmount()
  })
})
