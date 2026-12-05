import { describe, expect, expectTypeOf, it } from 'vitest'
import { deepMerge, deepMergeWithArray, objectId, objectMap } from './object'

it('objectMap', () => {
  expect(objectMap({}, (...args) => args)).toEqual({})

  expect(
    objectMap(
      { a: 1, b: 2 },
      (k, v) => [k.toString().toUpperCase(), v.toString()],
    ),
  ).toEqual({ A: '1', B: '2' })

  expect(
    objectMap(
      { a: 1, b: 2 },
      () => undefined,
    ),
  ).toEqual({})

  expect(
    objectMap(
      { a: 1, b: 2 },
      (k, v) => k === 'a' ? undefined : [k, v],
    ),
  ).toEqual({ b: 2 })

  expect(
    objectMap(
      { a: 1, b: 2 },
      (k, v) => [v, k],
    ),
  ).toEqual({ 1: 'a', 2: 'b' })
})

describe('deepMerge', () => {
  it('should merge Objects and all nested Ones', () => {
    const obj1 = { a: { a1: 'A1' }, c: 'C', d: {} }
    const obj2 = { a: { a2: 'A2' }, b: { b1: 'B1' }, d: null } as any
    const obj3 = { a: { a1: 'A1', a2: 'A2' }, b: { b1: 'B1' }, c: 'C', d: null }
    expect(deepMerge({}, obj1, obj2)).toEqual(obj3)
  })
  it('should behave like Object.assign on the top level', () => {
    const obj1 = { a: { a1: 'A1' }, c: 'C' }
    const obj2 = { a: undefined, b: { b1: 'B1' } }
    const merged = deepMerge(obj1, obj2)
    expect(merged).toEqual(Object.assign({}, obj1, obj2))
  })
  it('should not merge array values, just override', () => {
    const obj1 = { a: ['A', 'B'] }
    const obj2 = { a: ['C'], b: ['D'] }
    expect(deepMerge({}, obj1, obj2)).toEqual({ a: ['C'], b: ['D'] })
  })
  it('should overide plain value', () => {
    const obj1 = { a: { x: 1 } }
    const obj2 = { a: { x: { f: 2 } } } as any
    expect(deepMerge({}, obj1, obj2)).toEqual({ a: { x: { f: 2 } } })
  })

  it('prototype pollution 1', () => {
    const obj = {} as any
    const obj2 = {} as any
    const payload = JSON.parse('{"__proto__":{"polluted":"Polluted!"}}')

    expect(obj.polluted).toBeUndefined()
    expect(obj2.polluted).toBeUndefined()
    deepMerge(obj, payload)
    expect(obj.polluted).toBeUndefined()
    expect(obj2.polluted).toBeUndefined()
  })

  it('should keep primitive, array and function values typed', () => {
    expectTypeOf(deepMerge({ str: 'abc' }, { str: 'xyz' })).toEqualTypeOf<{ str: string }>()
    expectTypeOf(deepMerge({ num: 1 }, { num: 2 })).toEqualTypeOf<{ num: number }>()
    expectTypeOf(deepMerge({ a: { x: 1 } }, { a: { y: 's' } })).toEqualTypeOf<{ a: { x: number, y: string } }>()
    expectTypeOf(deepMerge({ a: ['A'] }, { a: ['C'] })).toEqualTypeOf<{ a: string[] }>()
    expectTypeOf(deepMerge({ fn: () => 1 }, { fn: () => 2 })).toEqualTypeOf<{ fn: () => number }>()
    expectTypeOf(deepMerge({ a: { x: 1 } }, { a: 'plain' })).toEqualTypeOf<{ a: string }>()
    expectTypeOf(deepMerge({ a: 'plain' }, { a: { x: 1 } })).toEqualTypeOf<{ a: { x: number } }>()
  })
})

describe('deepMergeWithArray', () => {
  it('should merge array values', () => {
    const obj1 = { a: ['A', 'B'] }
    const obj2 = { a: ['C'], b: ['D'] }
    expect(deepMergeWithArray({}, obj1, obj2)).toEqual({ a: ['A', 'B', 'C'], b: ['D'] })
  })
})

it('objectId', () => {
  const foo = { a: 1, b: 2 }
  const bar = new Map()
  // eslint-disable-next-line prefer-regex-literals
  const baz = new RegExp('foo', 'g')

  expect(objectId(foo)).toBe(objectId(foo))
  expect(objectId(bar)).toBe(objectId(bar))
  expect(objectId(baz)).toBe(objectId(baz))

  expect(objectId(foo)).not.toBe(objectId(bar))
  expect(objectId({})).not.toBe(objectId({}))
  expect(objectId([])).not.toBe(objectId([]))
  expect(objectId(/a/)).not.toBe(objectId(/a/))
})
