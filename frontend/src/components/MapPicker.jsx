import { useState } from 'react'
import { Input } from './Input'
import styles from './MapPicker.module.css'

/**
 * MapPicker — STUB (Phase 3 replaces internals with a real Google Maps pin-drop)
 * Props:
 *   value: { lat, lng, label } | null
 *   onChange: (location) => void  — fires with { lat, lng, label }
 *   placeholder: string
 */
export function MapPicker({ value, onChange, placeholder = 'Pick a location' }) {
  const [lat, setLat] = useState(value?.lat ?? '')
  const [lng, setLng] = useState(value?.lng ?? '')
  const [label, setLabel] = useState(value?.label ?? '')

  function commit(newLat, newLng, newLabel) {
    if (newLat && newLng) {
      onChange?.({ lat: parseFloat(newLat), lng: parseFloat(newLng), label: newLabel })
    }
  }

  return (
    <div className={styles.picker}>
      <p className={styles.stub}>📍 Map pin-drop (Phase 3) — enter coordinates manually for now</p>
      <div className={styles.row}>
        <Input
          label="Latitude"
          type="number"
          step="any"
          value={lat}
          onChange={e => { setLat(e.target.value); commit(e.target.value, lng, label) }}
          placeholder="38.7169"
        />
        <Input
          label="Longitude"
          type="number"
          step="any"
          value={lng}
          onChange={e => { setLng(e.target.value); commit(lat, e.target.value, label) }}
          placeholder="-9.1395"
        />
      </div>
      <Input
        label="Location label"
        value={label}
        onChange={e => { setLabel(e.target.value); commit(lat, lng, e.target.value) }}
        placeholder={placeholder}
      />
    </div>
  )
}
