import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

// Contexts
import { AuthProvider } from './contexts/AuthContext'
import { SocketProvider } from './contexts/SocketContext'

// Pages
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Tournaments from './pages/Tournaments'
import TournamentDetail from './pages/TournamentDetail'
import BracketView from './pages/BracketView'
import Profile from './pages/Profile'
import CreateTournament from './pages/CreateTournament'
import MatchScoring from './pages/MatchScoring'
import DivisionManagement from './pages/DivisionManagement'
import CheckIn from './pages/CheckIn'

// Components
import Layout from './components/Layout'
import PrivateRoute from './components/PrivateRoute'
import NotFound from './pages/NotFound'

function App() {
  return (
    <Router>
      <AuthProvider>
        <SocketProvider>
          <Layout>
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/tournaments" element={<Tournaments />} />
              <Route path="/tournaments/:id" element={<TournamentDetail />} />
              <Route path="/bracket" element={<BracketView />} />
              <Route path="/brackets/:divisionId" element={<BracketView />} />
              <Route path="/match-scoring" element={<MatchScoring />} />
              <Route path="/divisions/:tournamentId" element={<DivisionManagement />} />
              <Route path="/check-in/:tournamentId" element={<CheckIn />} />

              {/* Protected routes */}
              <Route
                path="/dashboard"
                element={
                  <PrivateRoute>
                    <Dashboard />
                  </PrivateRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <PrivateRoute>
                    <Profile />
                  </PrivateRoute>
                }
              />
              <Route
                path="/tournaments/new"
                element={
                  <PrivateRoute roles={['organizer', 'admin']}>
                    <CreateTournament />
                  </PrivateRoute>
                }
              />
              <Route
                path="/matches/:matchId/score"
                element={
                  <PrivateRoute roles={['referee', 'admin']}>
                    <MatchScoring />
                  </PrivateRoute>
                }
              />

              {/* 404 */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Layout>

          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
          />
        </SocketProvider>
      </AuthProvider>
    </Router>
  )
}

export default App
