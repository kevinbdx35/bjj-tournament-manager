import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { tournamentsService, divisionsService, registrationsService } from '../services/tournaments'
import { Tournament, Division } from '../types'
import { toast } from 'react-toastify'
import { useAuth } from '../contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Calendar, MapPin, Clock, User, Euro, Users, Trophy, Loader2, AlertCircle, GitBranch } from 'lucide-react'

const TournamentDetail = () => {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [tournament, setTournament] = useState<Tournament | null>(null)
  const [divisions, setDivisions] = useState<Division[]>([])
  const [loading, setLoading] = useState(true)
  const [registering, setRegistering] = useState(false)

  useEffect(() => {
    if (id) {
      loadTournament()
    }
  }, [id])

  const loadTournament = async () => {
    try {
      const [data, divs] = await Promise.all([
        tournamentsService.getById(id!),
        divisionsService.getByTournament(id!).catch(() => []),
      ])
      setTournament(data)
      setDivisions(divs)
    } catch (error) {
      toast.error('Tournoi introuvable')
      navigate('/tournaments')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async () => {
    if (!user) {
      toast.info('Veuillez vous connecter pour vous inscrire')
      navigate('/login')
      return
    }

    if (user.role !== 'athlete') {
      toast.error('Seuls les athlètes peuvent s\'inscrire aux tournois')
      return
    }

    setRegistering(true)
    try {
      await registrationsService.register({ tournament_id: tournament!.id })
      toast.success('Inscription réussie !')
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Erreur lors de l\'inscription')
    } finally {
      setRegistering(false)
    }
  }

  const getStatusBadge = (status: string) => {
    if (status === 'registration_open' || status === 'published') return <Badge variant="info">À venir</Badge>
    if (status === 'in_progress') return <Badge variant="success">En cours</Badge>
    if (status === 'completed') return <Badge variant="secondary">Terminé</Badge>
    if (status === 'cancelled') return <Badge variant="destructive">Annulé</Badge>
    if (status === 'draft') return <Badge variant="secondary">Brouillon</Badge>
    if (status === 'registration_closed') return <Badge variant="warning">Inscriptions fermées</Badge>
    return <Badge variant="secondary">{status}</Badge>
  }

  const getTypeBadge = (type: string) => {
    if (type === 'bjj_gi') return <Badge>BJJ Gi</Badge>
    if (type === 'bjj_nogi') return <Badge variant="secondary">BJJ No-Gi</Badge>
    if (type === 'grappling') return <Badge variant="outline">Grappling</Badge>
    if (type === 'luta_livre') return <Badge variant="outline">Luta Livre</Badge>
    return <Badge variant="secondary">{type}</Badge>
  }

  const canRegister = () => {
    if (!tournament) return false
    if (tournament.status !== 'registration_open' && tournament.status !== 'published') return false
    if (tournament.registration_deadline && new Date(tournament.registration_deadline) < new Date()) return false
    return true
  }

  if (loading) {
    return (
      <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <Card>
            <CardContent className="flex items-center justify-center py-16">
              <div className="text-center space-y-4">
                <Loader2 className="h-12 w-12 animate-spin mx-auto" />
                <p className="text-muted-foreground">Chargement du tournoi...</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (!tournament) {
    return (
      <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <Card>
            <CardContent className="text-center py-16 space-y-4">
              <Trophy className="h-16 w-16 mx-auto text-muted-foreground" />
              <div className="space-y-2">
                <h2 className="text-2xl font-bold">Tournoi introuvable</h2>
                <p className="text-muted-foreground">
                  Le tournoi que vous recherchez n'existe pas ou a été supprimé.
                </p>
              </div>
              <Link to="/tournaments">
                <Button className="mt-4">Retour aux tournois</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Back button */}
        <Link to="/tournaments" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Retour aux tournois
        </Link>

        {/* Tournament Header */}
        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row justify-between items-start gap-4">
              <div className="flex-1 space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <CardTitle className="text-3xl">{tournament.name}</CardTitle>
                  {getTypeBadge(tournament.sport_type)}
                </div>
                <div>
                  {getStatusBadge(tournament.status)}
                </div>
              </div>
              {user?.role === 'athlete' && canRegister() && (
                <Button
                  onClick={handleRegister}
                  disabled={registering}
                  size="lg"
                  className="w-full md:w-auto"
                >
                  {registering ? 'Inscription...' : "S'inscrire"}
                </Button>
              )}
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm text-muted-foreground flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Date du tournoi
                  </label>
                  <p className="text-lg font-medium">
                    {new Date(tournament.start_date).toLocaleDateString('fr-FR', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                  {tournament.end_date && tournament.end_date !== tournament.start_date && (
                    <p className="text-sm text-muted-foreground">
                      au {new Date(tournament.end_date).toLocaleDateString('fr-FR', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm text-muted-foreground flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Lieu
                  </label>
                  <p className="text-lg font-medium">{tournament.location}</p>
                </div>

                {tournament.registration_deadline && (
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      Date limite d'inscription
                    </label>
                    <p className="text-lg font-medium">
                      {new Date(tournament.registration_deadline).toLocaleDateString('fr-FR', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                )}
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm text-muted-foreground flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Organisateur
                  </label>
                  <p className="text-lg font-medium">
                    {tournament.organizer_id || 'Information non disponible'}
                  </p>
                </div>

                {tournament.entry_fee && (
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground flex items-center gap-2">
                      <Euro className="h-4 w-4" />
                      Frais d'inscription
                    </label>
                    <p className="text-lg font-medium">
                      {tournament.entry_fee.toFixed(2)} €
                    </p>
                  </div>
                )}

                {tournament.max_participants && (
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      Places disponibles
                    </label>
                    <p className="text-lg font-medium">
                      {tournament.max_participants} participants max
                    </p>
                  </div>
                )}
              </div>
            </div>

            {tournament.description && (
              <div className="pt-6 border-t space-y-3">
                <h3 className="text-xl font-semibold">Description</h3>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {tournament.description}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Divisions */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5" />
                  Divisions ({divisions.length})
                </CardTitle>
                <CardDescription>
                  Divisions disponibles pour ce tournoi
                </CardDescription>
              </div>
              {(user?.role === 'organizer' || user?.role === 'admin') && (
                <Link to={`/divisions/${id}`}>
                  <Button variant="outline" size="sm">
                    <Users className="mr-2 h-4 w-4" />
                    Gérer
                  </Button>
                </Link>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {divisions.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                Aucune division créée pour ce tournoi.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {divisions.map((division) => (
                  <Card key={division.id} className="bg-muted/50">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base">{division.name}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-1 text-sm text-muted-foreground">
                      {division.belt_rank && <p><strong>Ceinture:</strong> {division.belt_rank}</p>}
                      {division.gender && <p><strong>Genre:</strong> {division.gender === 'male' ? 'Hommes' : division.gender === 'female' ? 'Femmes' : 'Mixte'}</p>}
                      {(division.min_weight_kg || division.max_weight_kg) && (
                        <p><strong>Poids:</strong> {division.min_weight_kg ? `${division.min_weight_kg}` : ''}{division.min_weight_kg && division.max_weight_kg ? '-' : ''}{division.max_weight_kg ? `${division.max_weight_kg} kg` : '+ kg'}</p>
                      )}
                      {division.max_participants && (
                        <p><strong>Inscrits:</strong> {(division as any).registered_count ?? 0}/{division.max_participants}</p>
                      )}
                      <div className="pt-2 flex gap-2 flex-wrap">
                        <Badge variant="secondary" className="text-xs">
                          {division.bracket_type === 'single_elimination' ? 'Élimination simple' :
                           division.bracket_type === 'double_elimination' ? 'Double élimination' : 'Round Robin'}
                        </Badge>
                        <Link to={`/brackets/${division.id}`}>
                          <Badge variant="outline" className="text-xs cursor-pointer hover:bg-accent">
                            <GitBranch className="mr-1 h-3 w-3" />
                            Bracket
                          </Badge>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Registration Closed Warning */}
        {!canRegister() && (tournament.status === 'registration_closed' || tournament.status === 'published') && (
          <Card className="border-warning bg-warning/10">
            <CardContent className="py-4">
              <p className="text-sm flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                Les inscriptions pour ce tournoi sont fermées.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Results Section */}
        {tournament.status === 'completed' && (
          <Card>
            <CardHeader>
              <CardTitle>Résultats</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Les résultats seront affichés ici une fois le tournoi terminé.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

export default TournamentDetail
