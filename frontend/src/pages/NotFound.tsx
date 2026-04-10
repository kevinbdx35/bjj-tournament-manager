import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Home, Trophy, LayoutDashboard, SearchX } from 'lucide-react'

const NotFound = () => {
  const { user } = useAuth()

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 px-4">
      <div className="text-center space-y-8 max-w-2xl">
        {/* Animated 404 */}
        <div className="relative">
          <div className="text-[12rem] md:text-[16rem] font-extrabold bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 bg-clip-text text-transparent animate-pulse">
            404
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <SearchX className="h-24 w-24 text-purple-400 animate-bounce" />
          </div>
        </div>

        {/* Message */}
        <div className="space-y-4">
          <h1 className="text-3xl md:text-5xl font-bold text-gray-900">
            Page introuvable
          </h1>
          <p className="text-lg md:text-xl text-gray-600 max-w-md mx-auto">
            Désolé, la page que vous recherchez n'existe pas ou a été déplacée.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
          <Link to="/">
            <Button size="lg" className="min-w-[180px]">
              <Home className="mr-2 h-4 w-4" />
              Accueil
            </Button>
          </Link>

          <Link to="/tournaments">
            <Button size="lg" variant="outline" className="min-w-[180px]">
              <Trophy className="mr-2 h-4 w-4" />
              Tournois
            </Button>
          </Link>

          {user && (
            <Link to="/dashboard">
              <Button size="lg" variant="secondary" className="min-w-[180px]">
                <LayoutDashboard className="mr-2 h-4 w-4" />
                Tableau de bord
              </Button>
            </Link>
          )}
        </div>

        {/* Help Text */}
        <div className="pt-8 border-t border-gray-200 mt-8">
          <p className="text-sm text-gray-500">
            Si vous pensez qu'il s'agit d'une erreur, veuillez contacter le support.
          </p>
        </div>
      </div>
    </div>
  )
}

export default NotFound
