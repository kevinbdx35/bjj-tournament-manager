import { useState, useEffect } from 'react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Select } from '@/components/ui/select-native'
import { Input } from '@/components/ui/input'
import { GitBranch, Trophy, ArrowLeft, RefreshCw, Users, Download, Loader2 } from 'lucide-react'
import { BracketRound } from '@/components/bracket/BracketRound'
import { BracketGenerator } from '@/utils/bracketGenerator'
import { PDFExporter } from '@/utils/pdfExport'
import { PageTransition } from '@/components/PageTransition'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import { bracketsService } from '../services/tournaments'
import { matchesService } from '../services/matches'
import { useAuth } from '../contexts/AuthContext'

// --- Demo data used when no divisionId is provided ---
const DEMO_PARTICIPANTS = [
  { id: '1', name: 'João Silva' },
  { id: '2', name: 'Lucas Santos' },
  { id: '3', name: 'Pedro Costa' },
  { id: '4', name: 'Carlos Mendes' },
  { id: '5', name: 'Rafael Lima' },
  { id: '6', name: 'André Oliveira' },
  { id: '7', name: 'Miguel Ferreira' },
  { id: '8', name: 'Bruno Alves' },
]

interface MatchResultForm {
  winner_id: string
  victory_type: string
  submission_technique: string
}

const BracketView = () => {
  const { divisionId } = useParams<{ divisionId?: string }>()
  const { user } = useAuth()
  const canFinishMatch = user?.role === 'referee' || user?.role === 'admin'

  // --- API mode state ---
  const [bracket, setBracket] = useState<any>(null)
  const [apiRounds, setApiRounds] = useState<any[][]>([])
  const [loadingBracket, setLoadingBracket] = useState(false)

  // --- Demo mode state ---
  const [demoBrackets, setDemoBrackets] = useState<{
    winners: any[][]
    losers: any[][]
    grandFinal: any
  } | null>(null)

  // --- Match result modal ---
  const [selectedMatch, setSelectedMatch] = useState<any>(null)
  const [resultForm, setResultForm] = useState<MatchResultForm>({
    winner_id: '',
    victory_type: 'points',
    submission_technique: '',
  })
  const [savingResult, setSavingResult] = useState(false)

  useEffect(() => {
    if (divisionId) {
      loadBracket()
    } else {
      generateDemoBracket()
    }
  }, [divisionId])

  // --- API mode ---
  const loadBracket = async () => {
    setLoadingBracket(true)
    try {
      const data = await bracketsService.getByDivision(divisionId!)
      setBracket(data)
      // Group matches by round
      const rounds: any[][] = []
      for (const match of data.matches ?? []) {
        const r = match.round_number - 1
        if (!rounds[r]) rounds[r] = []
        rounds[r].push(match)
      }
      // Sort each round by position
      for (const round of rounds) {
        round.sort((a: any, b: any) => a.position_in_round - b.position_in_round)
      }
      setApiRounds(rounds)
    } catch (err: any) {
      if (err.response?.status === 404) {
        toast.info('Aucun bracket généré pour cette division')
      } else {
        toast.error('Erreur lors du chargement du bracket')
      }
    } finally {
      setLoadingBracket(false)
    }
  }

  // Convert API match → BracketRound match format
  const toRoundMatch = (m: any) => ({
    id: m.id,
    athlete1: m.athlete1_id ? { id: m.athlete1_id, name: m.athlete1_name || 'Athlète' } : undefined,
    athlete2: m.athlete2_id ? { id: m.athlete2_id, name: m.athlete2_name || 'Athlète' } : undefined,
    winner: m.winner_id ? { id: m.winner_id, name: m.winner_name || '' } : undefined,
    status: m.status,
  })

  const handleApiMatchClick = (matchId: string) => {
    if (!canFinishMatch) return
    const match = bracket?.matches?.find((m: any) => m.id === matchId)
    if (!match) return
    if (match.status === 'completed') {
      toast.info('Ce match est déjà terminé')
      return
    }
    if (!match.athlete1_id && !match.athlete2_id) {
      toast.info('Aucun athlète assigné à ce match')
      return
    }
    setSelectedMatch(match)
    setResultForm({
      winner_id: match.athlete1_id || '',
      victory_type: 'points',
      submission_technique: '',
    })
  }

  const handleSaveResult = async () => {
    if (!resultForm.winner_id) {
      toast.error('Sélectionnez un vainqueur')
      return
    }
    setSavingResult(true)
    try {
      await matchesService.finish(selectedMatch.id, {
        winner_id: resultForm.winner_id,
        victory_type: resultForm.victory_type,
        submission_technique: resultForm.submission_technique || undefined,
      })
      toast.success('Résultat enregistré!')
      setSelectedMatch(null)
      loadBracket()
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erreur lors de la sauvegarde')
    } finally {
      setSavingResult(false)
    }
  }

  // --- Demo mode ---
  const generateDemoBracket = () => {
    const generated = BracketGenerator.generateDoubleElimination(DEMO_PARTICIPANTS)
    setDemoBrackets(generated)
  }

  const handleExportPDF = async () => {
    if (divisionId && bracket) {
      toast.info('Export PDF non disponible pour les brackets en direct')
      return
    }
    if (!demoBrackets) return
    try {
      toast.info('Génération du PDF en cours...')
      await PDFExporter.exportBracket('Demo-Division', demoBrackets)
      toast.success('Bracket exporté en PDF!')
    } catch {
      toast.error('Erreur lors de l\'export PDF')
    }
  }

  const totalMatches = bracket?.matches?.length ?? 0
  const completedMatches = bracket?.matches?.filter((m: any) => m.status === 'completed').length ?? 0

  return (
    <PageTransition>
      <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-full mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Link to="/tournaments" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Retour aux tournois
              </Link>
              <h1 className="text-4xl font-bold tracking-tight flex items-center gap-3">
                <GitBranch className="h-8 w-8" />
                Arbre de compétition
              </h1>
              <p className="text-muted-foreground">
                {divisionId
                  ? `Bracket en direct${bracket ? ` — ${completedMatches}/${totalMatches} matchs terminés` : ''}`
                  : `Démo double élimination — ${DEMO_PARTICIPANTS.length} participants`}
              </p>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleExportPDF} variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Exporter PDF
              </Button>
              {divisionId ? (
                <Button onClick={loadBracket} variant="outline" disabled={loadingBracket}>
                  {loadingBracket ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
                  Actualiser
                </Button>
              ) : (
                <Button onClick={generateDemoBracket} variant="outline">
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Régénérer
                </Button>
              )}
            </div>
          </div>

          <div id="bracket-container">
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <Users className="h-8 w-8 text-blue-500" />
                    <div>
                      <p className="text-2xl font-bold">
                        {divisionId
                          ? new Set(bracket?.matches?.flatMap((m: any) => [m.athlete1_id, m.athlete2_id].filter(Boolean))).size
                          : DEMO_PARTICIPANTS.length}
                      </p>
                      <p className="text-sm text-muted-foreground">Participants</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <Trophy className="h-8 w-8 text-yellow-500" />
                    <div>
                      <p className="text-2xl font-bold">
                        {divisionId ? bracket?.total_rounds ?? 0 : demoBrackets?.winners.length ?? 0}
                      </p>
                      <p className="text-sm text-muted-foreground">Rounds</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <GitBranch className="h-8 w-8 text-red-500" />
                    <div>
                      <p className="text-2xl font-bold">
                        {divisionId ? completedMatches : demoBrackets?.losers.length ?? 0}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {divisionId ? 'Matchs terminés' : 'Rounds (Losers)'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* --- API bracket --- */}
            {divisionId && (
              <>
                {loadingBracket ? (
                  <div className="flex justify-center py-16">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                  </div>
                ) : apiRounds.length === 0 ? (
                  <Card>
                    <CardContent className="py-12 text-center text-muted-foreground">
                      <GitBranch className="h-12 w-12 mx-auto mb-4 opacity-30" />
                      <p>Aucun bracket généré pour cette division.</p>
                      <p className="text-sm mt-1">Générez-le depuis la gestion des divisions.</p>
                    </CardContent>
                  </Card>
                ) : (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Trophy className="h-5 w-5 text-yellow-500" />
                        Bracket {bracket?.bracket_type === 'single_elimination' ? '— Élimination simple' : bracket?.bracket_type === 'double_elimination' ? '— Double élimination' : ''}
                      </CardTitle>
                      {canFinishMatch && (
                        <CardDescription>Cliquez sur un match pour saisir le résultat</CardDescription>
                      )}
                    </CardHeader>
                    <CardContent>
                      <div className="overflow-x-auto">
                        <div className="flex gap-8 p-4 min-w-max">
                          {apiRounds.map((round, index) => (
                            <BracketRound
                              key={`round-${index + 1}`}
                              roundNumber={index + 1}
                              matches={round.map(toRoundMatch)}
                              isLosers={false}
                              onMatchClick={handleApiMatchClick}
                            />
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </>
            )}

            {/* --- Demo bracket --- */}
            {!divisionId && demoBrackets && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Trophy className="h-5 w-5 text-yellow-500" />
                      Winner's Bracket
                    </CardTitle>
                    <CardDescription>Tableau principal — les gagnants continuent jusqu'à la finale</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <div className="flex gap-8 p-4 min-w-max">
                        {demoBrackets.winners.map((round, index) => (
                          <BracketRound
                            key={`winner-r${index + 1}`}
                            roundNumber={index + 1}
                            matches={round}
                            isLosers={false}
                            onMatchClick={(id) => toast.info(`Match ${id} — mode démo`)}
                          />
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <GitBranch className="h-5 w-5 text-red-500" />
                      Loser's Bracket
                    </CardTitle>
                    <CardDescription>Tableau de repêchage — une seconde chance</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <div className="flex gap-8 p-4 min-w-max">
                        {demoBrackets.losers.map((round, index) => (
                          <BracketRound
                            key={`loser-r${index + 1}`}
                            roundNumber={index + 1}
                            matches={round}
                            isLosers={true}
                            onMatchClick={(id) => toast.info(`Match ${id} — mode démo`)}
                          />
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-2 border-yellow-500">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Trophy className="h-6 w-6 text-yellow-500" />
                      Grande Finale
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-center p-4">
                      <div className="max-w-md">
                        <Card className="bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-950/20 dark:to-orange-950/20 border-2 border-yellow-500">
                          <CardContent className="p-6">
                            <div className="text-center space-y-4">
                              <Trophy className="h-12 w-12 mx-auto text-yellow-500" />
                              <h3 className="text-xl font-bold">Grand Final</h3>
                              <div className="space-y-3">
                                <div className="p-3 bg-background rounded-lg">
                                  <p className="text-sm text-muted-foreground">Winner's Champion</p>
                                  <p className="font-semibold">{demoBrackets.grandFinal.athlete1?.name || 'En attente...'}</p>
                                </div>
                                <Badge className="text-lg px-4 py-1">VS</Badge>
                                <div className="p-3 bg-background rounded-lg">
                                  <p className="text-sm text-muted-foreground">Loser's Champion</p>
                                  <p className="font-semibold">{demoBrackets.grandFinal.athlete2?.name || 'En attente...'}</p>
                                </div>
                              </div>
                              {demoBrackets.grandFinal.winner && (
                                <div className="mt-4 p-4 bg-green-100 dark:bg-green-900/30 rounded-lg">
                                  <Trophy className="h-8 w-8 mx-auto text-yellow-500 mb-2" />
                                  <p className="text-sm text-muted-foreground">Champion</p>
                                  <p className="text-xl font-bold">{demoBrackets.grandFinal.winner.name}</p>
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Match Result Modal */}
      <Dialog open={!!selectedMatch} onOpenChange={(open) => { if (!open) setSelectedMatch(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Saisir le résultat du match</DialogTitle>
            <DialogDescription>
              {selectedMatch?.athlete1_name} vs {selectedMatch?.athlete2_name}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Vainqueur *</label>
              <Select
                value={resultForm.winner_id}
                onChange={(e) => setResultForm({ ...resultForm, winner_id: e.target.value })}
              >
                <option value="">— Sélectionner —</option>
                {selectedMatch?.athlete1_id && (
                  <option value={selectedMatch.athlete1_id}>
                    {selectedMatch.athlete1_name || 'Athlète 1'}
                  </option>
                )}
                {selectedMatch?.athlete2_id && (
                  <option value={selectedMatch.athlete2_id}>
                    {selectedMatch.athlete2_name || 'Athlète 2'}
                  </option>
                )}
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Type de victoire *</label>
              <Select
                value={resultForm.victory_type}
                onChange={(e) => setResultForm({ ...resultForm, victory_type: e.target.value })}
              >
                <option value="points">Aux points</option>
                <option value="submission">Soumission</option>
                <option value="disqualification">Disqualification</option>
                <option value="walkover">Forfait</option>
              </Select>
            </div>

            {resultForm.victory_type === 'submission' && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Technique de soumission</label>
                <Input
                  value={resultForm.submission_technique}
                  onChange={(e) => setResultForm({ ...resultForm, submission_technique: e.target.value })}
                  placeholder="Ex: Triangle, Rear Naked Choke..."
                />
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedMatch(null)} disabled={savingResult}>
              Annuler
            </Button>
            <Button onClick={handleSaveResult} disabled={savingResult || !resultForm.winner_id}>
              {savingResult && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Valider
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageTransition>
  )
}

export default BracketView
