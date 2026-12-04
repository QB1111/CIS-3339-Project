import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SearchBar from '../src/components/SearchBar.vue'

const options = [
  {
    value: 'name',
    label: 'Name',
    fields: [
      { key: 'name', label: 'Name', required: true }
    ]
  }
]

describe('SearchBar', () => {
  it('disables search before a type is selected', () => {
    const wrapper = mount(SearchBar, { props: { options } })

    expect(wrapper.get('button[type="submit"]').element.disabled)
      .toBe(true)

    wrapper.unmount()
  })

  it('emits the correct search payload', async () => {
    const wrapper = mount(SearchBar, { props: { options } })

    await wrapper.get('select').setValue('name')
    await wrapper.get('input').setValue('  Food Assistance  ')
    await wrapper.get('form').trigger('submit')

    expect(wrapper.emitted('search')[0]).toEqual([
      { searchBy: 'name', name: 'Food Assistance' }
    ])

    wrapper.unmount()
  })

  it('clears the search fields', async () => {
    const wrapper = mount(SearchBar, { props: { options } })

    await wrapper.get('select').setValue('name')
    await wrapper.get('input').setValue('Example')
    await wrapper.get('button[type="button"]').trigger('click')

    expect(wrapper.emitted('clear')).toHaveLength(1)
    expect(wrapper.get('select').element.value).toBe('')
    expect(wrapper.find('input').exists()).toBe(false)

    wrapper.unmount()
  })
})
