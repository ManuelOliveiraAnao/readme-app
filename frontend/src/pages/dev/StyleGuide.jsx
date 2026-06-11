import { useState } from 'react'
import { Button } from '../../components/Button'
import { Input } from '../../components/Input'
import { Select } from '../../components/Select'
import { Card } from '../../components/Card'
import { StarRating } from '../../components/StarRating'
import { UserBadge } from '../../components/UserBadge'
import { MapPicker } from '../../components/MapPicker'
import { Spinner } from '../../components/Spinner'
import { EmptyState } from '../../components/EmptyState'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { ToastProvider, useToast } from '../../components/Toast'
import styles from './StyleGuide.module.css'

function Section({ title, children }) {
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{title}</h2>
      <div className={styles.sectionBody}>{children}</div>
    </section>
  )
}
function Row({ children }) {
  return <div className={styles.row}>{children}</div>
}
function ColorSwatch({ name, token }) {
  return (
    <div className={styles.swatch}>
      <div className={styles.swatchColor} style={{ background: `var(${token})` }} />
      <span className={styles.swatchName}>{name}</span>
      <code className={styles.swatchToken}>{token}</code>
    </div>
  )
}

function StyleGuideInner() {
  const [rating, setRating] = useState(3)
  const [mapLoc, setMapLoc] = useState(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const { show } = useToast()

  return (
    <div className={styles.page}>
      <h1>README — Style Guide</h1>
      <p className={styles.subtitle}>
        Dev-only · <code>/dev/styleguide</code> · All tokens and components in one place.
      </p>

      <Section title="Color Tokens">
        <div className={styles.swatches}>
          {[
            ['Primary',       '--color-primary'],
            ['Primary Dark',  '--color-primary-dark'],
            ['Surface',       '--color-surface'],
            ['Surface Alt',   '--color-surface-alt'],
            ['Accent',        '--color-accent'],
            ['Accent Dark',   '--color-accent-dark'],
            ['Text',          '--color-text'],
            ['Muted',         '--color-text-muted'],
            ['Danger',        '--color-danger'],
            ['Success',       '--color-success'],
            ['Warning',       '--color-warning'],
          ].map(([name, token]) => (
            <ColorSwatch key={token} name={name} token={token} />
          ))}
        </div>
      </Section>

      <Section title="Buttons">
        <Row>
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="ghost">Ghost</Button>
          <Button loading>Loading</Button>
          <Button disabled>Disabled</Button>
        </Row>
        <Row>
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
        </Row>
      </Section>

      <Section title="Inputs">
        <Input label="Text input" id="sg-text" placeholder="Type something…" />
        <Input label="With hint" id="sg-hint" hint="Must be at least 8 characters" placeholder="Password" type="password" />
        <Input label="With error" id="sg-error" error="This field is required" placeholder="Email" />
        <Select label="Select" id="sg-select" options={[
          { value: '', label: 'Pick one…' },
          { value: 'reading', label: 'Reading Session' },
          { value: 'lecture', label: 'Lecture' },
          { value: 'roundtable', label: 'Roundtable' },
        ]} />
      </Section>

      <Section title="Card">
        <Card>
          <Card.Header><h3>Card Header</h3></Card.Header>
          <Card.Body><p>Card body content goes here.</p></Card.Body>
          <Card.Footer><Button size="sm">Action</Button></Card.Footer>
        </Card>
        <Card onClick={() => show('Card clicked!', 'info')}>
          <Card.Body>Clickable card — try it</Card.Body>
        </Card>
      </Section>

      <Section title="StarRating">
        <Row>
          <div>
            <p style={{ marginBottom: 'var(--space-1)', fontSize: 'var(--text-sm)' }}>Interactive (current: {rating})</p>
            <StarRating value={rating} onChange={setRating} />
          </div>
          <div>
            <p style={{ marginBottom: 'var(--space-1)', fontSize: 'var(--text-sm)' }}>Display only (sm)</p>
            <StarRating value={4} size="sm" />
          </div>
        </Row>
      </Section>

      <Section title="UserBadge">
        <Row>
          <UserBadge user={{ username: 'alice', role: 'END_USER' }} />
          <UserBadge user={{ username: 'bob', role: 'ACTIVITY_MANAGER' }} showRole />
          <UserBadge user={{ username: 'carol', role: 'SYSADMIN' }} size="lg" showRole />
        </Row>
      </Section>

      <Section title="MapPicker (stub)">
        <MapPicker value={mapLoc} onChange={setMapLoc} placeholder="Where is the event?" />
        {mapLoc && <code style={{ fontSize: 'var(--text-sm)' }}>→ {JSON.stringify(mapLoc)}</code>}
      </Section>

      <Section title="Spinners">
        <Row>
          <Spinner size="sm" />
          <Spinner size="md" />
          <Spinner size="lg" />
        </Row>
      </Section>

      <Section title="EmptyState">
        <EmptyState
          icon="📚"
          title="No books yet"
          message="Scan a barcode or search by title to add your first book."
          action={<Button size="sm">Add a book</Button>}
        />
      </Section>

      <Section title="Toast">
        <Row>
          <Button onClick={() => show('Info toast', 'info')}>Info</Button>
          <Button onClick={() => show('Saved successfully!', 'success')} variant="secondary">Success</Button>
          <Button onClick={() => show('Something went wrong', 'error')} variant="danger">Error</Button>
          <Button onClick={() => show('Watch out', 'warning')} variant="ghost">Warning</Button>
        </Row>
      </Section>

      <Section title="ConfirmDialog">
        <Button variant="danger" onClick={() => setConfirmOpen(true)}>Open confirm dialog</Button>
        <ConfirmDialog
          open={confirmOpen}
          title="Delete this item?"
          message="This action cannot be undone."
          confirmLabel="Delete"
          danger
          onConfirm={() => { setConfirmOpen(false); show('Deleted', 'success') }}
          onCancel={() => setConfirmOpen(false)}
        />
      </Section>
    </div>
  )
}

export function StyleGuide() {
  return (
    <ToastProvider>
      <StyleGuideInner />
    </ToastProvider>
  )
}
