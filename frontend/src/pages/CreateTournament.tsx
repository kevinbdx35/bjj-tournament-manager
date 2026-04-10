import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { tournamentsService } from '../services/tournaments'
import { toast } from 'react-toastify'
import { useAuth } from '../contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select } from '@/components/ui/select-native'
import { ArrowLeft, AlertCircle, Calendar, MapPin, Users, Euro, FileText } from 'lucide-react'

const CreateTournament = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    tournament_type: 'gi',
    start_date: '',
    end_date: '',
    location: '',
    registration_deadline: '',
    registration_fee: '',
    max_participants: '',
    rules: 'ibjjf'
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validation
    if (new Date(formData.start_date) < new Date()) {
      toast.error('La date de début doit être dans le futur')
      return
    }

    if (formData.end_date && new Date(formData.end_date) < new Date(formData.start_date)) {
      toast.error('La date de fin doit être après la date de début')
      return
    }

    if (formData.registration_deadline && new Date(formData.registration_deadline) > new Date(formData.start_date)) {
      toast.error('La date limite d\'inscription doit être avant le début du tournoi')
      return
    }

    setLoading(true)
    try {
      const tournamentData = {
        ...formData,
        registration_fee: formData.registration_fee ? parseFloat(formData.registration_fee) : undefined,
        max_participants: formData.max_participants ? parseInt(formData.max_participants) : undefined,
        end_date: formData.end_date || formData.start_date,
      }

      const created = await tournamentsService.create(tournamentData)
      toast.success('Tournoi créé avec succès !')
      navigate(`/tournaments/${created.id}`)
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Erreur lors de la création du tournoi')
    } finally {
      setLoading(false)
    }
  }

  // Check if user has permission
  if (user?.role !== 'organizer' && user?.role !== 'admin') {
    return (
      <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardContent className="text-center py-16 space-y-4">
              <AlertCircle className="h-16 w-16 mx-auto text-muted-foreground" />
              <div className="space-y-2">
                <h2 className="text-2xl font-bold">Accès refusé</h2>
                <p className="text-muted-foreground">
                  Seuls les organisateurs et administrateurs peuvent créer des tournois.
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
      <div className="max-w-4xl mx-auto space-y-6">
        <Link to="/tournaments" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Retour aux tournois
        </Link>

        <div>
          <h1 className="text-4xl font-bold tracking-tight">Créer un nouveau tournoi</h1>
          <p className="text-muted-foreground mt-2">
            Remplissez les informations pour organiser votre tournoi de BJJ
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Informations générales
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium">
                  Nom du tournoi <span className="text-destructive">*</span>
                </label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Ex: Championnat de France BJJ 2025"
                  required
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="description" className="text-sm font-medium">
                  Description
                </label>
                <Textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Décrivez votre tournoi..."
                  rows={4}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="tournament_type" className="text-sm font-medium">
                    Type de tournoi <span className="text-destructive">*</span>
                  </label>
                  <Select
                    id="tournament_type"
                    name="tournament_type"
                    value={formData.tournament_type}
                    onChange={handleChange}
                    required
                  >
                    <option value="gi">Gi uniquement</option>
                    <option value="nogi">No-Gi uniquement</option>
                    <option value="both">Gi et No-Gi</option>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label htmlFor="rules" className="text-sm font-medium">
                    Règlement <span className="text-destructive">*</span>
                  </label>
                  <Select
                    id="rules"
                    name="rules"
                    value={formData.rules}
                    onChange={handleChange}
                    required
                  >
                    <option value="ibjjf">IBJJF</option>
                    <option value="adcc">ADCC</option>
                    <option value="custom">Personnalisé</option>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Dates and Location */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Date et lieu
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="start_date" className="text-sm font-medium">
                    Date de début <span className="text-destructive">*</span>
                  </label>
                  <Input
                    id="start_date"
                    name="start_date"
                    type="date"
                    value={formData.start_date}
                    onChange={handleChange}
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="end_date" className="text-sm font-medium">
                    Date de fin (optionnel)
                  </label>
                  <Input
                    id="end_date"
                    name="end_date"
                    type="date"
                    value={formData.end_date}
                    onChange={handleChange}
                    min={formData.start_date || new Date().toISOString().split('T')[0]}
                  />
                  <p className="text-xs text-muted-foreground">
                    Laissez vide si le tournoi dure une seule journée
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="location" className="text-sm font-medium flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Lieu <span className="text-destructive">*</span>
                </label>
                <Input
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="Ex: Gymnase Municipal, 75 Paris"
                  required
                />
              </div>
            </CardContent>
          </Card>

          {/* Registration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Inscriptions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label htmlFor="registration_deadline" className="text-sm font-medium">
                    Date limite d'inscription
                  </label>
                  <Input
                    id="registration_deadline"
                    name="registration_deadline"
                    type="date"
                    value={formData.registration_deadline}
                    onChange={handleChange}
                    max={formData.start_date || undefined}
                  />
                  <p className="text-xs text-muted-foreground">
                    Recommandé: 1 semaine avant le tournoi
                  </p>
                </div>

                <div className="space-y-2">
                  <label htmlFor="registration_fee" className="text-sm font-medium flex items-center gap-2">
                    <Euro className="h-4 w-4" />
                    Frais d'inscription (€)
                  </label>
                  <Input
                    id="registration_fee"
                    name="registration_fee"
                    type="number"
                    value={formData.registration_fee}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="max_participants" className="text-sm font-medium">
                    Nombre max de participants
                  </label>
                  <Input
                    id="max_participants"
                    name="max_participants"
                    type="number"
                    value={formData.max_participants}
                    onChange={handleChange}
                    min="1"
                    placeholder="Illimité"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Summary */}
          <Card className="bg-muted/50">
            <CardHeader>
              <CardTitle>Récapitulatif</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p className="text-sm">
                    <strong>Nom:</strong> {formData.name || <span className="text-muted-foreground">Non renseigné</span>}
                  </p>
                  <p className="text-sm">
                    <strong>Type:</strong>{' '}
                    {formData.tournament_type === 'gi' ? 'Gi' :
                     formData.tournament_type === 'nogi' ? 'No-Gi' : 'Gi & No-Gi'}
                  </p>
                  <p className="text-sm">
                    <strong>Lieu:</strong> {formData.location || <span className="text-muted-foreground">Non renseigné</span>}
                  </p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm">
                    <strong>Date:</strong>{' '}
                    {formData.start_date ? new Date(formData.start_date).toLocaleDateString('fr-FR') : <span className="text-muted-foreground">Non renseignée</span>}
                  </p>
                  <p className="text-sm">
                    <strong>Frais:</strong>{' '}
                    {formData.registration_fee ? `${formData.registration_fee} €` : 'Gratuit'}
                  </p>
                  <p className="text-sm">
                    <strong>Règlement:</strong> {formData.rules.toUpperCase()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex gap-4 justify-end">
            <Link to="/tournaments">
              <Button type="button" variant="outline">
                Annuler
              </Button>
            </Link>
            <Button
              type="submit"
              disabled={loading}
              className="min-w-[200px]"
            >
              {loading ? 'Création en cours...' : 'Créer le tournoi'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreateTournament
