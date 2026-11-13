'use client'

import { useState } from 'react'
import { FieldError } from '@/components/ActionForm'

const MAX = 140

export default function StatusLineField({ defaultValue }: { defaultValue: string }) {
  const [value, setValue] = useState(defaultValue)
  return (
    <div className="field-group">
      <label htmlFor="statusLine">Status line</label>
      <input
        id="statusLine"
        name="statusLine"
        className="field"
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        aria-describedby="statusLine-count"
      />
      <span
        id="statusLine-count"
        className="mono muted"
        style={{ fontSize: 12, color: value.length > MAX ? '#b42318' : undefined }}
      >
        {value.length} / {MAX}
      </span>
      <FieldError name="statusLine" />
    </div>
  )
}
