import { useStore } from './store'
import Layout from './components/Layout'
import UploadPage from './pages/UploadPage'
import PreviewPage from './pages/PreviewPage'
import CleanPage from './pages/CleanPage'
import TransformPage from './pages/TransformPage'
import VisualizePage from './pages/VisualizePage'
import ExportPage from './pages/ExportPage'

function App() {
  const { currentPage } = useStore()

  const renderPage = () => {
    switch (currentPage) {
      case 'upload': return <UploadPage />
      case 'preview': return <PreviewPage />
      case 'clean': return <CleanPage />
      case 'transform': return <TransformPage />
      case 'visualize': return <VisualizePage />
      case 'export': return <ExportPage />
      default: return <UploadPage />
    }
  }

  return (
    <Layout>
      {renderPage()}
    </Layout>
  )
}

export default App
