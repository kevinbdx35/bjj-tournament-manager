import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select-native'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { ArrowLeft, Plus, Users, Edit, Trash2, Weight, Award, Calendar, GitBranch, Loader2 } from 'lucide-react'
import { PageTransition } from '@/components/PageTransition'
import { toast } from 'react-toastify'
import { divisionsService } from '../services/tournaments'
import { Division } from '../types'

interface DivisionWithCount extends Division {
  registered_count?: number
}

const emptyForm = {
  name: '',
  gender: 'male',
  min_age: '',
  max_age: '',
  belt_rank: 'white',
  weight_class: '',
  min_weight_kg: '',
  max_weight_kg: '',
  bracket_type: 'single_elimination',
  max_participants: '',
}

const DivisionManagement = () => {
  const { tournamentId } = useParams<{ tournamentId: string }>()
  const [divisions, setDivisions] = useState<DivisionWithCount[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [generatingId, setGeneratingId] = useState<string | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingDivision, setEditingDivision] = useState<DivisionWithCount | null>(null)
  const [formData, setFormData] = useState(emptyForm)

  useEffect(() => {
    if (tournamentId) loadDivisions()
  }, [tournamentId])

  const loadDivisions = async () => {
    try {
      const data = await divisionsService.getByTournament(tournamentId!)
      setDivisions(data as DivisionWithCount[])
    } catch {
      toast.error('Impossible de charger les divisions')
    } finally {
      setLoading(false)
    }
  }

  const handleOpenDialog = (division?: DivisionWithCount) => {
    if (division) {
      setEditingDivision(division)
      setFormData({
        name: division.name,
        gender: division.gender || 'male',
        min_age: division.min_age?.toString() || '',
        max_age: division.max_age?.toString() || '',
        belt_rank: division.belt_rank || 'white',
        weight_class: division.weight_class || '',
        min_weight_kg: division.min_weight_kg?.toString() || '',
        max_weight_kg: division.max_weight_kg?.toString() || '',
        bracket_type: division.bracket_type,
        max_participants: division.max_participants?.toString() || '',
      })
    } else {
      setEditingDivision(null)
      setFormData(emptyForm)
    }
    setIsDialogOpen(true)
  }

  const handleSaveDivision = async () => {
    if (!formData.name.trim()) {
      toast.error('Le nom de la division est obligatoire')
      return
    }

    setSaving(true)
    try {
      const payload: Partial<Division> = {
        tournament_id: tournamentId,
        name: formData.name,
        gender: formData.gender as Division['gender'],
        min_age: formData.min_age ? parseInt(formData.min_age) : undefined,
        max_age: formData.max_age ? parseInt(formData.max_age) : undefined,
        belt_rank: formData.belt_rank || undefined,
        weight_class: formData.weight_class || undefined,
        min_weight_kg: formData.min_weight_kg ? parseFloat(formData.min_weight_kg) : undefined,
        max_weight_kg: formData.max_weight_kg ? parseFloat(formData.max_weight_kg) : undefined,
        bracket_type: formData.bracket_type as Division['bracket_type'],
        max_participants: formData.max_participants ? parseInt(formData.max_participants) : undefined,
      }

      if (editingDivision) {
        const updated = await divisionsService.update(editingDivision.id, payload)
        setDivisions((prev) => prev.map((d) => d.id === editingDivision.id ? { ...updated, registered_count: d.registered_count } : d))
        toast.success('Division modifiée')
      } else {
        const created = await divisionsService.create(payload)
        setDivisions((prev) => [...prev, created as DivisionWithCount])
        toast.success('Division créée')
      }
      setIsDialogOpen(false)
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erreur lors de la sauvegarde')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteDivision = async (divisionId: string) => {
    if (!window.confirm('Supprimer cette division ? Cette action est irréversible.')) return
    try {
      await divisionsService.delete(divisionId)
      setDivisions((prev) => prev.filter((d) => d.id !== divisionId))
      toast.success('Division supprimée')
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erreur lors de la suppression')
    }
  }

  const handleGenerateBracket = async (divisionId: string) => {
    setGeneratingId(divisionId)
    try {
      await divisionsService.generateBracket(divisionId)
      toast.success('Bracket généré avec succès !')
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erreur lors de la génération du bracket')
    } finally {
      setGeneratingId(null)
    }
  }

  const getBeltColor = (belt: string) => {
    const colors: Record<string, string> = {
      white: 'bg-gray-200 text-gray-800',
      blue: 'bg-blue-500 text-white',
      purple: 'bg-purple-500 text-white',
      brown: 'bg-amber-700 text-white',
      black: 'bg-black text-white',
    }
    return colors[belt] || 'bg-gray-200 text-gray-800'
  }

  return (
    <PageTransition>
      <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Link to={`/tournaments/${tournamentId}`} className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Retour au tournoi
              </Link>
              <h1 className="text-4xl font-bold tracking-tight flex items-center gap-3">
                <Users className="h-8 w-8" />
                Gestion des Divisions
              </h1>
              <p className="text-muted-foreground">Créez et gérez les divisions pour votre tournoi</p>
            </div>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => handleOpenDialog()} size="lg">
                  <Plus className="mr-2 h-5 w-5" />
                  Nouvelle Division
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingDivision ? 'Modifier la division' : 'Créer une nouvelle division'}
                  </DialogTitle>
                  <DialogDescription>
                    Définissez les critères de la division (âge, poids, ceinture, genre)
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Nom de la division *</label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Ex: Adulte Homme Blanc Poids Léger"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Genre</label>
                      <Select value={formData.gender} onChange={(e) => setFormData({ ...formData, gender: e.target.value })}>
                        <option value="male">Homme</option>
                        <option value="female">Femme</option>
                        <option value="mixed">Mixte</option>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Ceinture</label>
                      <Select value={formData.belt_rank} onChange={(e) => setFormData({ ...formData, belt_rank: e.target.value })}>
                        <option value="white">Blanche</option>
                        <option value="blue">Bleue</option>
                        <option value="purple">Violette</option>
                        <option value="brown">Marron</option>
                        <option value="black">Noire</option>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Type de bracket</label>
                      <Select value={formData.bracket_type} onChange={(e) => setFormData({ ...formData, bracket_type: e.target.value })}>
                        <option value="single_elimination">Simple élimination</option>
                        <option value="double_elimination">Double élimination</option>
                        <option value="round_robin">Round Robin</option>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Tranche d'âge</label>
                    <div className="grid grid-cols-2 gap-4">
                      <Input type="number" value={formData.min_age} onChange={(e) => setFormData({ ...formData, min_age: e.target.value })} placeholder="Âge min" />
                      <Input type="number" value={formData.max_age} onChange={(e) => setFormData({ ...formData, max_age: e.target.value })} placeholder="Âge max" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Catégorie de poids</label>
                    <Input value={formData.weight_class} onChange={(e) => setFormData({ ...formData, weight_class: e.target.value })} placeholder="Ex: Poids Léger" className="mb-2" />
                    <div className="grid grid-cols-2 gap-4">
                      <Input type="number" step="0.1" value={formData.min_weight_kg} onChange={(e) => setFormData({ ...formData, min_weight_kg: e.target.value })} placeholder="Poids min (kg)" />
                      <Input type="number" step="0.1" value={formData.max_weight_kg} onChange={(e) => setFormData({ ...formData, max_weight_kg: e.target.value })} placeholder="Poids max (kg)" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Nombre maximum de participants</label>
                    <Input type="number" value={formData.max_participants} onChange={(e) => setFormData({ ...formData, max_participants: e.target.value })} placeholder="Laissez vide pour illimité" />
                  </div>
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)} disabled={saving}>Annuler</Button>
                  <Button onClick={handleSaveDivision} disabled={saving}>
                    {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {editingDivision ? 'Modifier' : 'Créer'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <Users className="h-8 w-8 text-blue-500" />
                  <div>
                    <p className="text-2xl font-bold">{divisions.length}</p>
                    <p className="text-sm text-muted-foreground">Divisions</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <Award className="h-8 w-8 text-yellow-500" />
                  <div>
                    <p className="text-2xl font-bold">
                      {divisions.reduce((sum, d) => sum + (d.registered_count ?? 0), 0)}
                    </p>
                    <p className="text-sm text-muted-foreground">Inscrits au total</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <Weight className="h-8 w-8 text-green-500" />
                  <div>
                    <p className="text-2xl font-bold">
                      {divisions.filter((d) => (d.registered_count ?? 0) > 0).length}
                    </p>
                    <p className="text-sm text-muted-foreground">Divisions actives</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Divisions List */}
          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : divisions.length === 0 ? (
            <Card>
              <CardContent className="text-center py-16 space-y-4">
                <Users className="h-16 w-16 mx-auto text-muted-foreground" />
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold">Aucune division créée</h3>
                  <p className="text-muted-foreground">Commencez par créer votre première division</p>
                </div>
                <Button onClick={() => handleOpenDialog()}>
                  <Plus className="mr-2 h-4 w-4" />
                  Créer une division
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {divisions.map((division) => (
                <Card key={division.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <CardTitle className="text-lg line-clamp-2">{division.name}</CardTitle>
                        <CardDescription className="mt-2 flex flex-wrap gap-1">
                          {division.belt_rank && (
                            <Badge className={getBeltColor(division.belt_rank)}>{division.belt_rank}</Badge>
                          )}
                          {division.gender && (
                            <Badge variant="outline">{division.gender === 'male' ? 'Homme' : division.gender === 'female' ? 'Femme' : 'Mixte'}</Badge>
                          )}
                        </CardDescription>
                      </div>
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost" onClick={() => handleOpenDialog(division)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => handleDeleteDivision(division.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {(division.min_age || division.max_age) && (
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>
                          {division.min_age && division.max_age ? `${division.min_age}-${division.max_age} ans` : division.min_age ? `${division.min_age}+ ans` : `Jusqu'à ${division.max_age} ans`}
                        </span>
                      </div>
                    )}
                    {(division.min_weight_kg || division.max_weight_kg) && (
                      <div className="flex items-center gap-2 text-sm">
                        <Weight className="h-4 w-4 text-muted-foreground" />
                        <span>
                          {division.min_weight_kg && division.max_weight_kg ? `${division.min_weight_kg}-${division.max_weight_kg} kg` : division.max_weight_kg ? `Jusqu'à ${division.max_weight_kg} kg` : `${division.min_weight_kg}+ kg`}
                        </span>
                      </div>
                    )}
                    <div className="pt-2 border-t">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Inscrits:</span>
                        <span className="font-semibold">
                          {division.registered_count ?? 0}
                          {division.max_participants ? ` / ${division.max_participants}` : ''}
                        </span>
                      </div>
                      {division.max_participants && (
                        <div className="mt-2 w-full bg-muted rounded-full h-2">
                          <div
                            className="bg-primary h-2 rounded-full transition-all"
                            style={{ width: `${Math.min(((division.registered_count ?? 0) / division.max_participants) * 100, 100)}%` }}
                          />
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 flex-wrap pt-1">
                      <Badge variant="secondary" className="text-xs">
                        {division.bracket_type === 'single_elimination' ? 'Simple élim.' : division.bracket_type === 'double_elimination' ? 'Double élim.' : 'Round Robin'}
                      </Badge>
                      <Link to={`/brackets/${division.id}`}>
                        <Badge variant="outline" className="text-xs cursor-pointer hover:bg-accent">
                          <GitBranch className="mr-1 h-3 w-3" />
                          Voir bracket
                        </Badge>
                      </Link>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full mt-2"
                      onClick={() => handleGenerateBracket(division.id)}
                      disabled={generatingId === division.id}
                    >
                      {generatingId === division.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <GitBranch className="mr-2 h-4 w-4" />}
                      Générer le bracket
                    </Button>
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

export default DivisionManagement
