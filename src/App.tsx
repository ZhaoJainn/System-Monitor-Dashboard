import { AppProvider } from './contexts/AppContext'
import MainLayout from './components/layout/MainLayout'

function App() {
  return (
    <AppProvider>
      <div className="h-screen overflow-hidden bg-primary-bg">
        <MainLayout />
      </div>
    </AppProvider>
  )
}

export default App
