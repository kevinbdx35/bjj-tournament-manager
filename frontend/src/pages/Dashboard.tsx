import { useAuth } from '../contexts/AuthContext'
import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { tournamentsService } from '../services/tournaments'
import { Tournament } from '../types'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { User, Trophy, PlusCircle, Calendar, MapPin, ArrowRight, ClipboardList, Flag, Loader2 } from 'lucide-react'

const Dashboard = () => {
  const { user } = useAuth()
  const [tournaments, setTournaments] = useState<Tournament[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadTournaments()
  }, [])

  const loadTournaments = async () => {
    try {
      const data = await tournamentsService.getAll()
      // Show only upcoming tournaments
      const upcoming = data.filter((t: Tournament) =>
        new Date(t.start_date) > new Date()
      ).slice(0, 3)
      setTournaments(upcoming)
    } catch (error) {
      console.error('Failed to load tournaments:', error)
    } finally {
      setLoading(false)
    }
  }

  const getRoleDisplayName = (role: string) => {
    const roleMap: Record<string, string> = {
      athlete: 'Athlète',
      coach: 'Coach',
      referee: 'Arbitre',
      organizer: 'Organisateur',
      admin: 'Administrateur'
    }
    return roleMap[role] || role
  }

  const getTournamentStatusBadge = (status: string) => {
    if (status === 'upcoming') return <Badge variant="info">À venir</Badge>
    if (status === 'ongoing') return <Badge variant="success">En cours</Badge>
    return <Badge variant="secondary">Terminé</Badge>
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Welcome Header */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">
            Bienvenue, {user?.first_name} !
          </h1>
          <p className="text-lg text-muted-foreground">
            Rôle: <Badge variant="outline" className="ml-2 text-sm">{getRoleDisplayName(user?.role || '')}</Badge>
          </p>
        </div>

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Profile Card */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="text-center pb-4">
              <div className="mx-auto w-16 h-16 bg-primary rounded-lg flex items-center justify-center mb-4">
                <User className="h-8 w-8 text-primary-foreground" />
              </div>
              <CardTitle className="text-xl">Mon Profil</CardTitle>
              <CardDescription>
                Consultez et modifiez vos informations
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Link to="/profile">
                <Button className="w-full" variant="outline">
                  Voir le profil
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Tournaments Card */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="text-center pb-4">
              <div className="mx-auto w-16 h-16 bg-primary rounded-lg flex items-center justify-center mb-4">
                <Trophy className="h-8 w-8 text-primary-foreground" />
              </div>
              <CardTitle className="text-xl">Tournois</CardTitle>
              <CardDescription>
                Parcourez les tournois disponibles
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Link to="/tournaments">
                <Button className="w-full" variant="outline">
                  Voir les tournois
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Create Tournament Card (for organizers/admins) */}
          {(user?.role === 'organizer' || user?.role === 'admin') && (
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="text-center pb-4">
                <div className="mx-auto w-16 h-16 bg-primary rounded-lg flex items-center justify-center mb-4">
                  <PlusCircle className="h-8 w-8 text-primary-foreground" />
                </div>
                <CardTitle className="text-xl">Créer un Tournoi</CardTitle>
                <CardDescription>
                  Organisez votre prochain événement
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <Link to="/tournaments/new">
                  <Button className="w-full">
                    Nouveau tournoi
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Upcoming Tournaments */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-2xl">Prochains Tournois</CardTitle>
              <Link to="/tournaments">
                <Button variant="ghost" className="gap-2">
                  Voir tous
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            ) : tournaments.length === 0 ? (
              <div className="text-center py-12 space-y-3">
                <Trophy className="h-12 w-12 mx-auto text-muted-foreground" />
                <p className="text-muted-foreground">
                  Aucun tournoi à venir pour le moment.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tournaments.map((tournament) => (
                  <Card key={tournament.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <CardTitle className="text-lg line-clamp-2">{tournament.name}</CardTitle>
                      <div className="space-y-2 pt-2">
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4 mr-2" />
                          {new Date(tournament.start_date).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          })}
                        </div>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <MapPin className="h-4 w-4 mr-2" />
                          {tournament.location}
                        </div>
                        <div>
                          {getTournamentStatusBadge(tournament.status)}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <Link to={`/tournaments/${tournament.id}`}>
                        <Button className="w-full">
                          Voir détails
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Role-specific sections */}
        {user?.role === 'athlete' && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
                  <ClipboardList className="h-6 w-6 text-primary-foreground" />
                </div>
                <CardTitle className="text-2xl">Mes Inscriptions</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Vous n'êtes inscrit à aucun tournoi pour le moment.
              </p>
              <Link to="/tournaments">
                <Button>
                  <Trophy className="mr-2 h-4 w-4" />
                  Trouver un tournoi
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {user?.role === 'referee' && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
                  <Flag className="h-6 w-6 text-primary-foreground" />
                </div>
                <CardTitle className="text-2xl">Mes Arbitrages</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Aucun match assigné pour le moment.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

export default Dashboard
