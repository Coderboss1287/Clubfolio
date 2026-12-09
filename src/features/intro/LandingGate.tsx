import { AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAudience, type AudienceSide } from '../../hooks/useAudience'
import { AudienceSelection } from './AudienceSelection'
import { IntroLoader } from './IntroLoader'

interface LocationState {
  skipIntro?: boolean
}

export function LandingGate() {
  const navigate = useNavigate()
  const location = useLocation()
  const { audience, selectAudience } = useAudience()
  const state = (location.state as LocationState | null) ?? null

  const [introComplete, setIntroComplete] = useState<boolean>(
    () => Boolean(audience) || Boolean(state?.skipIntro),
  )

  useEffect(() => {
    if (audience === 'club') {
      navigate('/club', { replace: true })
    } else if (audience === 'brand') {
      navigate('/brand', { replace: true })
    }
  }, [audience, navigate])

  const handleSelect = (side: AudienceSide) => {
    selectAudience(side)
    navigate(side === 'club' ? '/club' : '/brand')
  }

  if (audience) {
    return null
  }

  return (
    <AnimatePresence mode="wait">
      {!introComplete ? (
        <IntroLoader
          key="intro-loader"
          onComplete={() => setIntroComplete(true)}
        />
      ) : (
        <AudienceSelection
          key="audience-selection"
          fromIntro={!state?.skipIntro}
          onSelect={handleSelect}
        />
      )}
    </AnimatePresence>
  )
}
