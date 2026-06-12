import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { getUser, updateUser } from '../../api/users'
import { Input } from '../../components/Input'
import { Button } from '../../components/Button'
import { UserBadge } from '../../components/UserBadge'
import { Spinner } from '../../components/Spinner'
import { useToast } from '../../components/Toast'
import styles from './Profile.module.css'

export function Profile() {
  const { id } = useParams()
  const { user: me, updateUserLocally } = useAuth()
  const { show } = useToast()
  const navigate = useNavigate()

  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(null)
  const [saving, setSaving] = useState(false)

  const isSelf = me?.userId === id

  useEffect(() => {
    getUser(id)
      .then(setProfile)
      .catch(() => setProfile(null))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <Spinner size="lg" label="Loading profile..." />
  if (!profile) return <div className="page"><h1>404</h1><p>User not found.</p></div>

  const isPrivate = profile.profileVisibility === 'PRIVATE' && !isSelf && me?.role !== 'SYSADMIN'

  function handleEditStart() {
    setDraft({
      fullName: profile.fullName || '',
      phoneNumber: profile.phoneNumber || '',
      dateOfBirth: profile.dateOfBirth || '',
      profileVisibility: profile.profileVisibility || 'PUBLIC',
      addressLine1: profile.addressLine1 || '',
      city: profile.city || '',
      zip: profile.zip || '',
      country: profile.country || '',
    })
    setEditing(true)
  }

  async function handleSave() {
    setSaving(true)
    try {
      const updated = await updateUser(id, draft)
      setProfile(updated)
      setEditing(false)
      if (isSelf) updateUserLocally({ username: updated.username })
      show('Profile updated', 'success')
    } catch (err) {
      show('Could not save changes', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="page">
      <div className={styles.header}>
        <UserBadge user={profile} size="lg" showRole={false} />
        {isSelf && (
          <Button
            variant={editing ? 'ghost' : 'secondary'}
            onClick={() => editing ? setEditing(false) : handleEditStart()}
          >
            {editing ? 'Cancel' : 'Edit'}
          </Button>
        )}
      </div>

      {isPrivate ? (
        <div className={styles.private}>
          <p>This profile is private.</p>
        </div>
      ) : editing ? (
        <form className={styles.form} onSubmit={e => { e.preventDefault(); handleSave() }}>
          <Input
            id="fullName"
            label="Full name"
            value={draft.fullName}
            onChange={e => setDraft(p => ({ ...p, fullName: e.target.value }))}
            disabled={saving}
            required
          />
          <Input
            id="phoneNumber"
            label="Phone number"
            type="tel"
            value={draft.phoneNumber}
            onChange={e => setDraft(p => ({ ...p, phoneNumber: e.target.value }))}
            disabled={saving}
            required
          />
          <Input
            id="dateOfBirth"
            label="Date of birth"
            type="date"
            value={draft.dateOfBirth}
            onChange={e => setDraft(p => ({ ...p, dateOfBirth: e.target.value }))}
            disabled={saving}
            required
          />

          <div className={styles.radioGroup}>
            <label>Profile visibility</label>
            <div className={styles.radios}>
              <label className={styles.radio}>
                <input
                  type="radio"
                  value="PUBLIC"
                  checked={draft.profileVisibility === 'PUBLIC'}
                  onChange={e => setDraft(p => ({ ...p, profileVisibility: e.target.value }))}
                  disabled={saving}
                />
                Public
              </label>
              <label className={styles.radio}>
                <input
                  type="radio"
                  value="PRIVATE"
                  checked={draft.profileVisibility === 'PRIVATE'}
                  onChange={e => setDraft(p => ({ ...p, profileVisibility: e.target.value }))}
                  disabled={saving}
                />
                Private
              </label>
            </div>
          </div>

          <details className={styles.addressDetails}>
            <summary>Address (optional)</summary>
            <Input
              id="addressLine1"
              label="Address line 1"
              value={draft.addressLine1}
              onChange={e => setDraft(p => ({ ...p, addressLine1: e.target.value }))}
              disabled={saving}
            />
            <Input
              id="city"
              label="City"
              value={draft.city}
              onChange={e => setDraft(p => ({ ...p, city: e.target.value }))}
              disabled={saving}
            />
            <Input
              id="zip"
              label="ZIP code"
              value={draft.zip}
              onChange={e => setDraft(p => ({ ...p, zip: e.target.value }))}
              disabled={saving}
            />
            <Input
              id="country"
              label="Country"
              value={draft.country}
              onChange={e => setDraft(p => ({ ...p, country: e.target.value }))}
              disabled={saving}
            />
          </details>

          <div className={styles.actions}>
            <Button type="submit" loading={saving} disabled={saving}>Save changes</Button>
          </div>
        </form>
      ) : (
        <div className={styles.display}>
          <div className={styles.field}>
            <span className={styles.label}>Full name</span>
            <span>{profile.fullName}</span>
          </div>
          {profile.phoneNumber && (
            <div className={styles.field}>
              <span className={styles.label}>Phone number</span>
              <span>{profile.phoneNumber}</span>
            </div>
          )}
          {profile.dateOfBirth && (
            <div className={styles.field}>
              <span className={styles.label}>Date of birth</span>
              <span>{profile.dateOfBirth}</span>
            </div>
          )}
          {profile.addressLine1 && (
            <div className={styles.field}>
              <span className={styles.label}>Address</span>
              <span>
                {profile.addressLine1}
                {profile.city && `, ${profile.city}`}
                {profile.zip && ` ${profile.zip}`}
                {profile.country && `, ${profile.country}`}
              </span>
            </div>
          )}
          <div className={styles.field}>
            <span className={styles.label}>Profile visibility</span>
            <span>{profile.profileVisibility === 'PUBLIC' ? 'Public' : 'Private'}</span>
          </div>
        </div>
      )}
    </div>
  )
}
