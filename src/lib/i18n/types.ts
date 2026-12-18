import type { en } from './en'

/** Turns every string literal into `string` so other languages can match the English shape. */
type Widen<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? Widen<U>[]
    : { [K in keyof T]: Widen<T[K]> }

export type Dict = Widen<typeof en>
