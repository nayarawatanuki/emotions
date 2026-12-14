import { useState } from 'react'
import { childPhotoPath } from '../../features/children/children-api'
import { apiImage } from '../../services/api'
import './ChildThumbnail.css'

export function ChildThumbnail({ child }: { child: { id: string; hasPhoto: boolean } }) {
  const [failed, setFailed] = useState(false)

  return (
    <span className="child-thumbnail" aria-hidden="true">
      {child.hasPhoto && !failed ? (
        <img src={apiImage(childPhotoPath(child.id))} alt="" width="44" height="44" loading="lazy"
          onError={() => setFailed(true)} />
      ) : (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"
          strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" focusable="false">
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1" />
        </svg>
      )}
    </span>
  )
}
