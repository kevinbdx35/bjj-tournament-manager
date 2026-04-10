import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { UserCheck, ArrowLeft, Search, Users, CheckCircle, XCircle, Download, Loader2 } from 'lucide-react'
import { AthleteCheckInCard } from '@/components/checkin/AthleteCheckInCard'
import { PageTransition } from '@/components/PageTransition'
import { PDFExporter } from '@/utils/pdfExport'
import { toast } from 'react-toastify'
import api from '../services/api'

interface Athlete {
  id: string
  name: string
  team?: string
  division: string
  checkedIn: boolean
  checkInTime?: string
  registrationId: string
  divisionId: string
}

const CheckIn = () => {
  const { tournamentId } = useParams<{ tournamentId: string }>()
  const [athletes, setAthletes] = useState<Athlete[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [divisionFilter, setDivisionFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'checked_in' | 'not_checked_in'>('all')

  useEffect(() => {
    loadRegistrations()
  }, [tournamentId])

  const loadRegistrations = async () => {
    setLoading(true)
    try {
      const params: Record<string, string> = {}
      if (tournamentId) params.tournament_id = tournamentId

      const response = await api.get('/registrations', { params })
      const registrations = response.data

      const mapped: Athlete[] = registrations.map((r: any) => ({
        id: r.athlete_id,
        name: `${r.first_name} ${r.last_name}`,
        team: undefined,
        division: r.division_name || 'Division inconnue',
        checkedIn: r.status === 'checked_in',
        checkInTime: r.status === 'checked_in' ? new Date(r.updated_at || r.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : undefined,
        registrationId: r.id,
        divisionId: r.division_id,
      }))

      setAthletes(mapped)
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Impossible de charger les inscriptions')
    } finally {
      setLoading(false)
    }
  }

  const divisions = ['all', ...new Set(athletes.map((a) => a.division))]

  const filteredAthletes = athletes.filter((athlete) => {
    const matchesSearch =
      athlete.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      athlete.team?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesDivision = divisionFilter === 'all' || athlete.division === divisionFilter
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'checked_in' && athlete.checkedIn) ||
      (statusFilter === 'not_checked_in' && !athlete.checkedIn)
    return matchesSearch && matchesDivision && matchesStatus
  })

  const totalAthletes = athletes.length
  const checkedInCount = athletes.filter((a) => a.checkedIn).length
  const notCheckedInCount = totalAthletes - checkedInCount
  const checkInPercentage = totalAthletes > 0 ? Math.round((checkedInCount / totalAthletes) * 100) : 0

  const handleCheckIn = async (athleteId: string) => {
    const athlete = athletes.find((a) => a.id === athleteId)
    if (!athlete) return
    try {
      await api.post(`/registrations/${athlete.registrationId}/checkin`)
      const now = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
      setAthletes((prev) =>
        prev.map((a) => (a.id === athleteId ? { ...a, checkedIn: true, checkInTime: now } : a))
      )
      toast.success(`${athlete.name} a été enregistré`)
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erreur lors du check-in')
    }
  }

  const handleCheckOut = async (athleteId: string) => {
    const athlete = athletes.find((a) => a.id === athleteId)
    if (!athlete) return
    try {
      // Revert to confirmed via registration update
      await api.put(`/registrations/${athlete.registrationId}`, { status: 'confirmed' })
      setAthletes((prev) =>
        prev.map((a) => (a.id === athleteId ? { ...a, checkedIn: false, checkInTime: undefined } : a))
      )
      toast.info(`Check-in annulé pour ${athlete.name}`)
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erreur lors de l\'annulation')
    }
  }

  const handleExport = () => {
    try {
      PDFExporter.exportCheckInList(tournamentId ? `Tournoi-${tournamentId}` : 'Tournoi', athletes)
      toast.success('Liste exportée en PDF!')
    } catch {
      toast.error('Erreur lors de l\'export PDF')
    }
  }

  const handleCheckInAll = async () => {
    const pending = athletes.filter((a) => !a.checkedIn)
    if (pending.length === 0) {
      toast.info('Tous les athlètes sont déjà enregistrés')
      return
    }
    try {
      await Promise.all(pending.map((a) => api.post(`/registrations/${a.registrationId}/checkin`)))
      const now = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
      setAthletes((prev) => prev.map((a) => ({ ...a, checkedIn: true, checkInTime: a.checkInTime || now })))
      toast.success('Tous les athlètes ont été enregistrés')
    } catch {
      toast.error('Erreur lors du check-in en masse')
      loadRegistrations()
    }
  }

  return (
    <PageTransition>
      <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Link
                to={tournamentId ? `/tournaments/${tournamentId}` : '/tournaments'}
                className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Retour au tournoi
              </Link>
              <h1 className="text-4xl font-bold tracking-tight flex items-center gap-3">
                <UserCheck className="h-8 w-8" />
                Check-in des athlètes
              </h1>
              <p className="text-muted-foreground">Gestion de la présence pour le tournoi</p>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleCheckInAll} variant="outline" disabled={loading}>
                <CheckCircle className="mr-2 h-4 w-4" />
                Check-in tous
              </Button>
              <Button onClick={handleExport} variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Exporter
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <Users className="h-8 w-8 text-blue-500" />
                  <div>
                    <p className="text-2xl font-bold">{totalAthletes}</p>
                    <p className="text-sm text-muted-foreground">Total</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-8 w-8 text-green-500" />
                  <div>
                    <p className="text-2xl font-bold">{checkedInCount}</p>
                    <p className="text-sm text-muted-foreground">Présents</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <XCircle className="h-8 w-8 text-red-500" />
                  <div>
                    <p className="text-2xl font-bold">{notCheckedInCount}</p>
                    <p className="text-sm text-muted-foreground">Absents</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="relative h-12 w-12">
                    <svg className="transform -rotate-90" width="48" height="48">
                      <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="4" fill="none" className="text-muted" />
                      <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="4" fill="none" strokeDasharray={`${checkInPercentage * 1.25} 125`} className="text-green-500" />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-xs font-bold">{checkInPercentage}%</span>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Taux de</p>
                    <p className="text-sm text-muted-foreground">présence</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle>Filtres</CardTitle>
              <CardDescription>Recherchez et filtrez les athlètes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Rechercher par nom..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <Select value={divisionFilter} onValueChange={setDivisionFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Toutes les divisions" />
                  </SelectTrigger>
                  <SelectContent>
                    {divisions.map((div) => (
                      <SelectItem key={div} value={div}>
                        {div === 'all' ? 'Toutes les divisions' : div}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={(value: any) => setStatusFilter(value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Tous les statuts" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les statuts</SelectItem>
                    <SelectItem value="checked_in">Présents uniquement</SelectItem>
                    <SelectItem value="not_checked_in">Absents uniquement</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Athletes Grid */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold">Athlètes ({filteredAthletes.length})</h2>
              {filteredAthletes.length > 0 && (
                <Badge variant="outline">{filteredAthletes.filter((a) => a.checkedIn).length} présent(s)</Badge>
              )}
            </div>

            {loading ? (
              <div className="flex justify-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : filteredAthletes.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-lg font-medium">Aucun athlète trouvé</p>
                  <p className="text-sm text-muted-foreground">
                    {athletes.length === 0 ? 'Aucune inscription pour ce tournoi' : 'Essayez de modifier vos filtres'}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredAthletes.map((athlete) => (
                  <AthleteCheckInCard
                    key={athlete.registrationId}
                    athlete={athlete}
                    onCheckIn={handleCheckIn}
                    onCheckOut={handleCheckOut}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </PageTransition>
  )
}

export default CheckIn
