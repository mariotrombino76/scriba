// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import * as Y from 'yjs'
import { EditorState, Schema, basicSchemaSpec, serializeHTML } from '@scriba-editor/core'
import { EditorView } from '@scriba-editor/view'
import { YLimitError, docFromY, nodeFromY, yBinding } from '../src/index.js'

/**
 * Updates from other users are untrusted (§5.8, §5.10): reading them back
 * from Yjs is bounded in nesting depth and number of nodes, like the HTML
 * parser, so a crafted document cannot exhaust the stack or the CPU.
 */
const schema = new Schema({
  nodes: {
    ...basicSchemaSpec.nodes,
    box: {
      content: 'block+',
      group: 'block',
      parseHTML: [{ tag: 'section' }],
      toHTML: () => ['section', 0],
    },
  },
  marks: basicSchemaSpec.marks,
})

/**
 * `depth` nested boxes with a paragraph at the bottom, written straight into
 * Yjs top-down (each box attached before the next goes in, as remote updates
 * arrive: building it detached would overflow Yjs's own recursion first).
 */
function nested(fragment: Y.XmlFragment, depth: number): void {
  let parent: Y.XmlFragment | Y.XmlElement = fragment
  for (let i = 0; i < depth; i++) {
    const box = new Y.XmlElement('box')
    parent.insert(parent.length, [box])
    parent = box
  }
  const p = new Y.XmlElement('paragraph')
  parent.insert(0, [p])
  p.insert(0, [new Y.XmlText('fondo')])
}

function paragraphs(fragment: Y.XmlFragment, count: number): void {
  const items: Y.XmlElement[] = []
  for (let i = 0; i < count; i++) {
    const p = new Y.XmlElement('paragraph')
    p.insert(0, [new Y.XmlText(`p${i}`)])
    items.push(p)
  }
  fragment.insert(0, items)
}

describe('reading untrusted Yjs content: limits', () => {
  it('accepts nesting within the limit', () => {
    const fragment = new Y.Doc().getXmlFragment('scriba')
    nested(fragment, 5)
    expect(serializeHTML(docFromY(schema, fragment))).toContain('fondo')
  })

  it('refuses nesting deeper than maxDepth', () => {
    const fragment = new Y.Doc().getXmlFragment('scriba')
    nested(fragment, 20)
    expect(() => docFromY(schema, fragment, { maxDepth: 10 })).toThrow(YLimitError)
  })

  it('refuses very deep nesting with the default limit (no stack overflow, no silent drop)', () => {
    const fragment = new Y.Doc().getXmlFragment('scriba')
    fragment.doc!.transact(() => nested(fragment, 1000))
    expect(() => docFromY(schema, fragment)).toThrow(YLimitError)
  })

  it('refuses more nodes than maxNodes', () => {
    const fragment = new Y.Doc().getXmlFragment('scriba')
    paragraphs(fragment, 50)
    expect(() => docFromY(schema, fragment, { maxNodes: 20 })).toThrow(YLimitError)
    expect(docFromY(schema, fragment, { maxNodes: 200 }).childCount).toBe(50)
  })

  it('nodeFromY applies the same limits', () => {
    const fragment = new Y.Doc().getXmlFragment('scriba')
    nested(fragment, 20)
    const el = fragment.get(0) as Y.XmlElement
    expect(() => nodeFromY(schema, el, { maxDepth: 10 })).toThrow(YLimitError)
  })

  it('the editor ignores a remote update over the limits and keeps working', () => {
    const ydoc = new Y.Doc()
    const view = new EditorView(document.createElement('div'), {
      state: EditorState.create({
        doc: schema.node('doc', null, [schema.node('paragraph', null, [schema.text('mio')])]),
        plugins: [yBinding({ ydoc, limits: { maxDepth: 10 } })],
      }),
    })
    const fragment = ydoc.getXmlFragment('scriba')
    expect(() => ydoc.transact(() => nested(fragment, 20), 'remote')).not.toThrow()
    expect(serializeHTML(view.state.doc)).toBe('<p>mio</p>')
    view.dispatch(view.state.tr.insertText('!', 4))
    expect(serializeHTML(view.state.doc)).toBe('<p>mio!</p>')
    view.destroy()
  })
})
