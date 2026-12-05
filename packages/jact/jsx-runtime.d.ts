import type { VNode } from './index'
export function jsx(type: any, props: any, key?: any): VNode
export function jsxs(type: any, props: any, key?: any): VNode
export function Fragment(props: any): any
export namespace JSX {
  type Element = any
  interface ElementClass {}
  interface ElementAttributesProperty {}
  interface ElementChildrenAttribute {
    children: {}
  }
  interface IntrinsicAttributes {
    key?: any
  }
  interface IntrinsicElements {
    [tag: string]: any
  }
}
