import { useState } from 'react'

export default function FigmaIcon({ name, fallback, className = '' }) {
  const [failedName, setFailedName] = useState(null)
  const failed = failedName === name

  if (failed) return fallback

  return (
    <img
      className={className}
      src={`/assets/figma/${name}.svg`}
      alt=""
      aria-hidden="true"
      loading="eager"
      onError={() => setFailedName(name)}
    />
  )
}
