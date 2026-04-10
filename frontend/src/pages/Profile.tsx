import { useAuth } from '../contexts/AuthContext'
import { useState } from 'react'
import { updateProfile } from '../services/auth'
import { toast } from 'react-toastify'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { User, Mail, Phone, Calendar, Edit2, Save, X, Trophy, Award, Target } from 'lucide-react'

const Profile = () => {
  const { user, updateUser } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  })
  const [loading, setLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const updated = await updateProfile(user!.id, formData)
      updateUser(updated)
      toast.success('Profil mis à jour avec succès !')
      setIsEditing(false)
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Erreur lors de la mise à jour')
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

  const getRoleBadgeVariant = (role: string): "info" | "warning" | "default" | "success" | "destructive" => {
    const variantMap: Record<string, "info" | "warning" | "default" | "success" | "destructive"> = {
      athlete: 'info',
      coach: 'warning',
      referee: 'default',
      organizer: 'success',
      admin: 'destructive'
    }
    return variantMap[role] || 'default'
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* User Card */}
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="w-32 h-32 mx-auto mb-4 rounded-full bg-primary flex items-center justify-center text-5xl text-primary-foreground font-bold">
                  {user?.first_name?.charAt(0)}{user?.last_name?.charAt(0)}
                </div>
                <h2 className="text-2xl font-bold mb-2">
                  {user?.first_name} {user?.last_name}
                </h2>
                <Badge variant={getRoleBadgeVariant(user?.role || '')} className="text-sm px-3 py-1">
                  {getRoleDisplayName(user?.role || '')}
                </Badge>
                <div className="flex items-center justify-center gap-2 mt-4 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>
                    Membre depuis {new Date(user?.created_at || Date.now()).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Statistics Card (Athletes only) */}
            {user?.role === 'athlete' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="h-5 w-5" />
                    Statistiques
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b">
                    <span className="text-muted-foreground">Tournois participés:</span>
                    <span className="font-bold text-lg">0</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b">
                    <span className="text-muted-foreground">Combats gagnés:</span>
                    <span className="font-bold text-lg">0</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-muted-foreground">Victoires par soumission:</span>
                    <span className="font-bold text-lg">0</span>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Information Card */}
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Informations personnelles
                  </CardTitle>
                  {!isEditing && (
                    <Button onClick={() => setIsEditing(true)} variant="outline" size="sm">
                      <Edit2 className="mr-2 h-4 w-4" />
                      Modifier
                    </Button>
                  )}
                </div>
              </CardHeader>

              <CardContent>
                {!isEditing ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-sm text-gray-600">Prénom</label>
                        <p className="text-lg font-medium">{user?.first_name}</p>
                      </div>
                      <div className="space-y-1">
                        <label className="text-sm text-gray-600">Nom</label>
                        <p className="text-lg font-medium">{user?.last_name}</p>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-sm text-gray-600 flex items-center gap-2">
                        <Mail className="h-3.5 w-3.5" />
                        Email
                      </label>
                      <p className="text-lg font-medium">{user?.email}</p>
                    </div>

                    <div className="space-y-1">
                      <label className="text-sm text-gray-600 flex items-center gap-2">
                        <Phone className="h-3.5 w-3.5" />
                        Téléphone
                      </label>
                      <p className="text-lg font-medium">{user?.phone || 'Non renseigné'}</p>
                    </div>

                    <div className="space-y-1">
                      <label className="text-sm text-gray-600">Genre</label>
                      <p className="text-lg font-medium">
                        {user?.gender === 'male' ? 'Homme' : user?.gender === 'female' ? 'Femme' : 'Autre'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label htmlFor="first_name" className="text-sm font-medium">
                          Prénom
                        </label>
                        <Input
                          id="first_name"
                          name="first_name"
                          value={formData.first_name}
                          onChange={handleChange}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label htmlFor="last_name" className="text-sm font-medium">
                          Nom
                        </label>
                        <Input
                          id="last_name"
                          name="last_name"
                          value={formData.last_name}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="email" className="text-sm font-medium">
                        Email
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleChange}
                          className="pl-10"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="phone" className="text-sm font-medium">
                        Téléphone
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="phone"
                          name="phone"
                          type="tel"
                          value={formData.phone}
                          onChange={handleChange}
                          className="pl-10"
                          placeholder="+33 6 12 34 56 78"
                        />
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                      <Button
                        type="submit"
                        disabled={loading}
                        className="flex-1"
                      >
                        <Save className="mr-2 h-4 w-4" />
                        {loading ? 'Enregistrement...' : 'Enregistrer'}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setIsEditing(false)
                          setFormData({
                            first_name: user?.first_name || '',
                            last_name: user?.last_name || '',
                            email: user?.email || '',
                            phone: user?.phone || '',
                          })
                        }}
                        className="flex-1"
                      >
                        <X className="mr-2 h-4 w-4" />
                        Annuler
                      </Button>
                    </div>
                  </form>
                )}
              </CardContent>
            </Card>

            {/* Athlete Profile Card (Athletes only) */}
            {user?.role === 'athlete' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Award className="h-5 w-5" />
                    Profil Athlète
                  </CardTitle>
                  <CardDescription>
                    Complétez votre profil pour participer aux tournois
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="space-y-1">
                      <label className="text-sm text-muted-foreground">Ceinture</label>
                      <p className="text-lg font-medium text-muted-foreground">Non renseignée</p>
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm text-muted-foreground">Poids</label>
                      <p className="text-lg font-medium text-muted-foreground">Non renseigné</p>
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm text-muted-foreground">Équipe</label>
                      <p className="text-lg font-medium text-muted-foreground">Non renseignée</p>
                    </div>
                  </div>
                  <div className="bg-muted rounded-lg p-4 mb-4">
                    <p className="text-sm">
                      Complétez votre profil athlète pour pouvoir vous inscrire aux tournois.
                    </p>
                  </div>
                  <Button className="w-full">
                    <Target className="mr-2 h-4 w-4" />
                    Compléter le profil athlète
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile
