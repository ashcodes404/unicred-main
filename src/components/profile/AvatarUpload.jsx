// src/components/profile/AvatarUpload.jsx
// ─────────────────────────────────────────────────────────────
// Profile-photo picker: choose an image → adjust ratio/zoom/position in
// the ImageCropper → the cropped result is uploaded to Cloudinary (via
// POST /api/uploads) and its URL handed back through onChange(url).
// ─────────────────────────────────────────────────────────────

import { useRef, useState } from 'react'
import { Avatar } from '@/components/profile/ProfileView'
import { ImageCropper } from '@/components/ui/ImageCropper'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { uploadFile } from '@/api/uploads.api'

export function AvatarUpload({ value, onChange, disabled }) {
  const inputRef = useRef(null)
  const [cropState, setCropState] = useState(null) // { src, name }
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [confirm, setConfirm] = useState(null) // null | 'pick' | 'remove'

  // Confirm before changing/removing the profile photo.
  function requestPick() {
    if (disabled || uploading) return
    setConfirm('pick')
  }
  function requestRemove() {
    if (disabled) return
    setConfirm('remove')
  }
  function handleConfirm() {
    const action = confirm
    setConfirm(null)
    if (action === 'pick') inputRef.current?.click()
    else if (action === 'remove') onChange?.('')
  }

  function handlePick(e) {
    const file = e.target.files?.[0]
    e.target.value = '' // allow re-picking the same file
    if (!file) return
    setError('')
    setCropState({ src: URL.createObjectURL(file), name: file.name })
  }

  function closeCropper() {
    if (cropState?.src) URL.revokeObjectURL(cropState.src)
    setCropState(null)
  }

  async function handleCropped(croppedFile) {
    setUploading(true)
    setError('')
    try {
      const res = await uploadFile(croppedFile) // { success, message, data: { url } }
      const url = res?.data?.url
      if (!url) throw new Error('Upload succeeded but no URL was returned.')
      onChange?.(url)
      closeCropper()
    } catch (err) {
      setError(err?.response?.data?.message ?? err?.message ?? 'Upload failed. Try again.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
      <Avatar user={{ profilePhotoUrl: value }} size={72} />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={handlePick} style={{ display: 'none' }} />
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Button size="sm" variant="secondary" type="button" onClick={requestPick} disabled={disabled || uploading}>
            {uploading ? 'Uploading…' : value ? 'Change photo' : 'Upload photo'}
          </Button>
          {value && !uploading && (
            <Button size="sm" variant="ghost" type="button" onClick={requestRemove} disabled={disabled}>
              Remove
            </Button>
          )}
        </div>
        <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', margin: 0 }}>
          You can adjust the crop and zoom before uploading.
        </p>
        {error && <p style={{ fontSize: '0.75rem', color: 'var(--danger)', margin: 0 }}>{error}</p>}
      </div>

      {cropState && (
        <ImageCropper
          src={cropState.src}
          fileName={cropState.name}
          onCancel={closeCropper}
          onConfirm={handleCropped}
        />
      )}

      <ConfirmDialog
        isOpen={!!confirm}
        title={confirm === 'remove' ? 'Remove photo?' : 'Change photo?'}
        message={
          confirm === 'remove'
            ? 'Are you sure you want to remove your profile photo?'
            : value
              ? 'Are you sure you want to change your profile photo?'
              : 'Are you sure you want to upload a profile photo?'
        }
        confirmText={confirm === 'remove' ? 'Yes, remove' : 'Yes, continue'}
        confirmVariant={confirm === 'remove' ? 'danger' : 'primary'}
        onConfirm={handleConfirm}
        onCancel={() => setConfirm(null)}
      />
    </div>
  )
}

export default AvatarUpload
