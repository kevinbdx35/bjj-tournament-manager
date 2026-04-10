import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { tournamentsService } from '../services/tournaments'
import { Tournament } from '../types'
import { toast } from 'react-toastify'
import { useAuth } from '../contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select-native'
import { Trophy, PlusCircle, Calendar, MapPin, Clock, Search, Filter, Loader2 } from 'lucide-react'
import { PageTransition } from '@/components/PageTransition'

const Tournaments = () => {
  const { user } = useAuth()
  const [tournaments, setTournaments] = useState<Tournament[]>([])
  const [filteredTournaments, setFilteredTournaments] = useState<Tournament[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    search: '',
    status: 'all',
    type: 'all'
  })

  useEffect(() => {
    loadTournaments()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [filters, tournaments])

  const loadTournaments = async () => {
    try {
      const data = await tournamentsService.getAll()
      setTournaments(data)
      setFilteredTournaments(data)
    } catch (error) {
      toast.error('Erreur lors du chargement des tournois')
      console.error('Failed to load tournaments:', error)
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = [...tournaments]

    // Search filter
    if (filters.search) {
      filtered = filtered.filter(t =>
        t.name.toLowerCase().includes(filters.search.toLowerCase()) ||
        t.location?.toLowerCase().includes(filters.search.toLowerCase())
      )
    }

    // Status filter
    if (filters.status !== 'all') {
      filtered = filtered.filter(t => t.status === filters.status)
    }

    // Type filter
    if (filters.type !== 'all') {
      filtered = filtered.filter(t => t.sport_type === filters.type)
    }

    setFilteredTournaments(filtered)
  }

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFilters({ ...filters, [e.target.name]: e.target.value })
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

  return (
    <PageTransition>
      <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">Tournois de Jiu-Jitsu</h1>
            <p className="text-muted-foreground mt-2">
              Découvrez et participez aux tournois de BJJ
            </p>
          </div>
          {(user?.role === 'organizer' || user?.role === 'admin') && (
            <Link to="/tournaments/new">
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                Créer un tournoi
              </Button>
            </Link>
          )}
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filtres de recherche
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label htmlFor="search" className="text-sm font-medium">
                  Rechercher
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="search"
                    name="search"
                    type="text"
                    placeholder="Nom du tournoi ou ville..."
                    value={filters.search}
                    onChange={handleFilterChange}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="status" className="text-sm font-medium">
                  Statut
                </label>
                <Select
                  id="status"
                  name="status"
                  value={filters.status}
                  onChange={handleFilterChange}
                >
                  <option value="all">Tous</option>
                  <option value="registration_open">À venir</option>
                  <option value="in_progress">En cours</option>
                  <option value="completed">Terminés</option>
                </Select>
              </div>

              <div className="space-y-2">
                <label htmlFor="type" className="text-sm font-medium">
                  Type
                </label>
                <Select
                  id="type"
                  name="type"
                  value={filters.type}
                  onChange={handleFilterChange}
                >
                  <option value="all">Tous</option>
                  <option value="bjj_gi">BJJ Gi</option>
                  <option value="bjj_nogi">BJJ No-Gi</option>
                  <option value="grappling">Grappling</option>
                  <option value="luta_livre">Luta Livre</option>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results count */}
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Trophy className="h-4 w-4" />
          <span>
            {filteredTournaments.length} tournoi{filteredTournaments.length > 1 ? 's' : ''} trouvé{filteredTournaments.length > 1 ? 's' : ''}
          </span>
        </div>

        {/* Tournaments Grid */}
        {loading ? (
          <Card>
            <CardContent className="flex items-center justify-center py-16">
              <div className="text-center space-y-4">
                <Loader2 className="h-12 w-12 animate-spin mx-auto" />
                <p className="text-muted-foreground">Chargement des tournois...</p>
              </div>
            </CardContent>
          </Card>
        ) : filteredTournaments.length === 0 ? (
          <Card>
            <CardContent className="text-center py-16 space-y-4">
              <Trophy className="h-16 w-16 mx-auto text-muted-foreground" />
              <div className="space-y-2">
                <h3 className="text-xl font-semibold">Aucun tournoi trouvé</h3>
                <p className="text-muted-foreground">
                  {filters.search || filters.status !== 'all' || filters.type !== 'all'
                    ? 'Essayez de modifier vos filtres de recherche.'
                    : 'Aucun tournoi disponible pour le moment.'}
                </p>
              </div>
              {(user?.role === 'organizer' || user?.role === 'admin') && (
                <Link to="/tournaments/new">
                  <Button className="mt-4">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Créer le premier tournoi
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTournaments.map((tournament) => (
              <Card key={tournament.id} className="hover:shadow-lg transition-shadow flex flex-col">
                <CardHeader className="flex-1">
                  <div className="flex justify-between items-start gap-2 mb-3">
                    <CardTitle className="text-lg line-clamp-2 flex-1">{tournament.name}</CardTitle>
                    {getTypeBadge(tournament.sport_type)}
                  </div>

                  <div className="mb-3">
                    {getStatusBadge(tournament.status)}
                  </div>

                  <div className="space-y-2 pt-2">
                    <div className="flex items-start text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0" />
                      <span>
                        {new Date(tournament.start_date).toLocaleDateString('fr-FR', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </span>
                    </div>

                    <div className="flex items-center text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4 mr-2 flex-shrink-0" />
                      <span className="truncate">{tournament.location}</span>
                    </div>

                    {tournament.registration_deadline && (
                      <div className="flex items-center text-xs text-muted-foreground">
                        <Clock className="h-3.5 w-3.5 mr-2 flex-shrink-0" />
                        <span>
                          Inscriptions jusqu'au {new Date(tournament.registration_deadline).toLocaleDateString('fr-FR')}
                        </span>
                      </div>
                    )}

                    {tournament.description && (
                      <CardDescription className="line-clamp-3 pt-2">
                        {tournament.description}
                      </CardDescription>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="pt-0">
                  <Link to={`/tournaments/${tournament.id}`}>
                    <Button className="w-full">
                      Voir les détails
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
        </div>
      </div>
    </PageTransition>
  )
}

export default Tournaments
