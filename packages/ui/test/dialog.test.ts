// @vitest-environment jsdom
import { beforeAll, describe, expect, it } from 'vitest'
import { openDialog } from '../src/dialog.js'

beforeAll(() => {
  // jsdom has <dialog> without the modal API: enough of it for these tests
  const proto = HTMLDialogElement.prototype as unknown as Record<string, unknown>
  proto['showModal'] ??= function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  }
  proto['close'] ??= function (this: HTMLDialogElement) {
    this.removeAttribute('open')
  }
})

function open() {
  let input!: HTMLInputElement
  const handle = openDialog(document, {
    title: 'Prova',
    build(form) {
      input = document.createElement('input')
      input.type = 'file'
      form.append(input)
    },
  })
  return { handle, input }
}

describe('openDialog', () => {
  it('Escape (the dialog’s own cancel event) closes it', () => {
    const { handle } = open()
    handle.dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
    expect(handle.dialog.isConnected).toBe(false)
  })

  it('dismissing a file picker inside does not close it (its cancel event bubbles)', () => {
    const { handle, input } = open()
    input.dispatchEvent(new Event('cancel', { bubbles: true }))
    expect(handle.dialog.isConnected).toBe(true)
    handle.close()
  })
})
