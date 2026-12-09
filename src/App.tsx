import { MotionConfig } from 'framer-motion'
import { BrowserRouter } from 'react-router-dom'
import { AppRoutes } from './app/routes'
import { ScrollManager } from './app/ScrollManager'
import { ToastProvider } from './components/ui/Toast'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ToastProvider>
          <ScrollManager />
          <AppRoutes />
        </ToastProvider>
      </BrowserRouter>
    </MotionConfig>
  )
}
