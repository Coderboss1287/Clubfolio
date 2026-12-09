import { MotionConfig } from 'framer-motion'
import { BrowserRouter } from 'react-router-dom'
import { AppRoutes } from './app/routes'
import { ScrollManager } from './app/ScrollManager'
import { ToastProvider } from './components/ui/Toast'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <ToastProvider>
          <ScrollManager />
          <AppRoutes />
        </ToastProvider>
      </BrowserRouter>
    </MotionConfig>
  )
}
