import { useState, useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ClipboardList, ArrowLeft, Download, Save, Loader2 } from 'lucide-react'
import { ScoreBoard } from '@/components/scoring/ScoreBoard'
import { ScoringControls } from '@/components/scoring/ScoringControls'
import { EventHistory, ScoringEvent } from '@/components/scoring/EventHistory'
import { PageTransition } from '@/components/PageTransition'
import { toast } from 'react-toastify'
import { matchesService } from '../services/matches'

interface Score {
  points: number
  advantages: number
  penalties: number
}

interface Athlete {
  id: string
  name: string
  team?: string
}

// Demo fallback used when no matchId is present
const DEMO_ATHLETE1: Athlete = { id: 'a1', name: 'João Silva', team: 'Gracie Barra' }
const DEMO_ATHLETE2: Athlete = { id: 'a2', name: 'Lucas Santos', team: 'Alliance' }
const DEMO_DURATION = 300

const MatchScoring = () => {
  const { matchId } = useParams<{ matchId: string }>()

  const [loadingMatch, setLoadingMatch] = useState(!!matchId)
  const [athlete1, setAthlete1] = useState<Athlete>(DEMO_ATHLETE1)
  const [athlete2, setAthlete2] = useState<Athlete>(DEMO_ATHLETE2)
  const [matchInfo, setMatchInfo] = useState<{ round: string; division: string } | null>(null)
  const [matchStatus, setMatchStatus] = useState<'pending' | 'in_progress' | 'completed'>('pending')

  const [score1, setScore1] = useState<Score>({ points: 0, advantages: 0, penalties: 0 })
  const [score2, setScore2] = useState<Score>({ points: 0, advantages: 0, penalties: 0 })

  const [timeInSeconds, setTimeInSeconds] = useState(DEMO_DURATION)
  const [isRunning, setIsRunning] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [status, setStatus] = useState<'pending' | 'in_progress' | 'paused' | 'completed'>('pending')

  const [events, setEvents] = useState<ScoringEvent[]>([])

  // Track elapsed seconds for API timestamp
  const elapsedRef = useRef(0)

  // Load match from API
  useEffect(() => {
    if (!matchId) return
    const load = async () => {
      try {
        const data = await matchesService.getById(matchId)
        if (data.athlete1_id && (data as any).athlete1_name) {
          setAthlete1({ id: data.athlete1_id, name: (data as any).athlete1_name })
        }
        if (data.athlete2_id && (data as any).athlete2_name) {
          setAthlete2({ id: data.athlete2_id, name: (data as any).athlete2_name })
        }
        setMatchInfo({
          round: `Round ${data.round_number} — Match ${data.match_number}`,
          division: `Division`,
        })
        if (data.status === 'in_progress') {
          setStatus('in_progress')
          setMatchStatus('in_progress')
          setIsRunning(true)
        } else if (data.status === 'completed') {
          setStatus('completed')
          setMatchStatus('completed')
        }
        // Restore existing scores
        for (const s of data.scores ?? []) {
          if (data.athlete1_id && s.athlete_id === data.athlete1_id) {
            setScore1({ points: s.points ?? 0, advantages: s.advantages ?? 0, penalties: s.penalties ?? 0 })
          } else if (data.athlete2_id && s.athlete_id === data.athlete2_id) {
            setScore2({ points: s.points ?? 0, advantages: s.advantages ?? 0, penalties: s.penalties ?? 0 })
          }
        }
      } catch {
        toast.error('Impossible de charger le match')
      } finally {
        setLoadingMatch(false)
      }
    }
    load()
  }, [matchId])

  // Timer
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null
    if (isRunning && !isPaused && timeInSeconds > 0) {
      interval = setInterval(() => {
        setTimeInSeconds((prev) => {
          if (prev <= 1) {
            setIsRunning(false)
            setStatus('completed')
            toast.success('Temps écoulé ! Combat terminé.')
            return 0
          }
          elapsedRef.current += 1
          return prev - 1
        })
      }, 1000)
    }
    return () => { if (interval) clearInterval(interval) }
  }, [isRunning, isPaused, timeInSeconds])

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  const addEvent = (athleteId: string, type: ScoringEvent['type'], value: number, description: string) => {
    const event: ScoringEvent = {
      id: `event-${Date.now()}`,
      athleteId,
      athleteName: athleteId === athlete1.id ? athlete1.name : athlete2.name,
      type,
      value,
      timestamp: formatTime(elapsedRef.current),
      description,
    }
    setEvents((prev) => [...prev, event])
    return event
  }

  const recordApiEvent = async (
    athleteId: string | undefined,
    eventType: string,
    pointsValue = 0,
    notes?: string
  ) => {
    if (!matchId) return
    try {
      await matchesService.recordEvent(matchId, {
        athlete_id: athleteId,
        event_type: eventType as any,
        points_value: pointsValue,
        timestamp_in_match: elapsedRef.current,
        notes,
      })
    } catch {
      // Non-blocking: local state is already updated
    }
  }

  // Timer controls
  const handleStartTimer = async () => {
    if (matchId && matchStatus === 'pending') {
      try {
        await matchesService.start(matchId)
        setMatchStatus('in_progress')
      } catch (err: any) {
        toast.error(err.response?.data?.error || 'Erreur lors du démarrage')
        return
      }
    }
    if (isPaused) {
      setIsPaused(false)
      setStatus('in_progress')
      toast.info('Combat repris')
      recordApiEvent(undefined, 'resume')
    } else {
      setIsRunning(true)
      setStatus('in_progress')
      toast.success('Combat commencé !')
      recordApiEvent(undefined, 'start')
    }
  }

  const handlePauseTimer = () => {
    setIsPaused(true)
    setStatus('paused')
    toast.info('Combat en pause')
    recordApiEvent(undefined, 'pause')
  }

  const handleStopTimer = () => {
    setIsRunning(false)
    setStatus('completed')
    toast.success('Combat terminé !')
    recordApiEvent(undefined, 'end')
  }

  // Scoring
  const handleAddPoints = (athleteId: string, points: 2 | 3 | 4) => {
    const desc: Record<number, string> = { 2: 'Takedown ou Sweep', 3: 'Passage de garde', 4: 'Montée ou Prise de dos' }
    if (athleteId === athlete1.id) setScore1((prev) => ({ ...prev, points: prev.points + points }))
    else setScore2((prev) => ({ ...prev, points: prev.points + points }))
    addEvent(athleteId, 'points', points, desc[points])
    recordApiEvent(athleteId, 'points', points, desc[points])
    toast.success(`+${points} pts pour ${athleteId === athlete1.id ? athlete1.name : athlete2.name}`)
  }

  const handleRemovePoints = (athleteId: string, points: number) => {
    if (athleteId === athlete1.id) setScore1((prev) => ({ ...prev, points: Math.max(0, prev.points - points) }))
    else setScore2((prev) => ({ ...prev, points: Math.max(0, prev.points - points) }))
    toast.info('Points retirés')
  }

  const handleAddAdvantage = (athleteId: string) => {
    if (athleteId === athlete1.id) setScore1((prev) => ({ ...prev, advantages: prev.advantages + 1 }))
    else setScore2((prev) => ({ ...prev, advantages: prev.advantages + 1 }))
    addEvent(athleteId, 'advantage', 1, 'Avantage accordé')
    recordApiEvent(athleteId, 'advantage', 0, 'Avantage')
    toast.info(`Avantage pour ${athleteId === athlete1.id ? athlete1.name : athlete2.name}`)
  }

  const handleRemoveAdvantage = (athleteId: string) => {
    if (athleteId === athlete1.id) setScore1((prev) => ({ ...prev, advantages: Math.max(0, prev.advantages - 1) }))
    else setScore2((prev) => ({ ...prev, advantages: Math.max(0, prev.advantages - 1) }))
  }

  const handleAddPenalty = (athleteId: string) => {
    if (athleteId === athlete1.id) setScore1((prev) => ({ ...prev, penalties: prev.penalties + 1 }))
    else setScore2((prev) => ({ ...prev, penalties: prev.penalties + 1 }))
    addEvent(athleteId, 'penalty', 1, 'Pénalité infligée')
    recordApiEvent(athleteId, 'penalty', 0, 'Pénalité')
    toast.warning(`Pénalité pour ${athleteId === athlete1.id ? athlete1.name : athlete2.name}`)
  }

  const handleRemovePenalty = (athleteId: string) => {
    if (athleteId === athlete1.id) setScore1((prev) => ({ ...prev, penalties: Math.max(0, prev.penalties - 1) }))
    else setScore2((prev) => ({ ...prev, penalties: Math.max(0, prev.penalties - 1) }))
  }

  const handleSubmission = (athleteId: string) => {
    setIsRunning(false)
    setStatus('completed')
    addEvent(athleteId, 'submission', 0, 'Victoire par soumission !')
    recordApiEvent(athleteId, 'submission', 0, 'Soumission')
    toast.success(`${athleteId === athlete1.id ? athlete1.name : athlete2.name} gagne par soumission !`)
  }

  const handleDisqualification = (athleteId: string) => {
    setIsRunning(false)
    setStatus('completed')
    addEvent(athleteId, 'disqualification', 0, 'Disqualification')
    recordApiEvent(athleteId, 'penalty', 0, 'Disqualification')
    toast.error(`${athleteId === athlete1.id ? athlete1.name : athlete2.name} est disqualifié !`)
  }

  const handleUndoEvent = (eventId: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== eventId))
    toast.info('Événement annulé (local uniquement)')
  }

  const handleSaveMatch = async () => {
    if (!matchId) {
      toast.info('Mode démo — aucun match sélectionné')
      return
    }

    // Determine winner by IBJJF tiebreak rules: points → advantages → penalties
    const s1 = score1, s2 = score2
    let winner: Athlete | null = null
    let victoryType = 'points'

    const lastEvent = events[events.length - 1]
    if (lastEvent?.type === 'submission') {
      winner = lastEvent.athleteId === athlete1.id ? athlete1 : athlete2
      victoryType = 'submission'
    } else if (lastEvent?.type === 'disqualification') {
      // The disqualified athlete loses — winner is the other
      winner = lastEvent.athleteId === athlete1.id ? athlete2 : athlete1
      victoryType = 'disqualification'
    } else if (s1.points !== s2.points) {
      winner = s1.points > s2.points ? athlete1 : athlete2
    } else if (s1.advantages !== s2.advantages) {
      winner = s1.advantages > s2.advantages ? athlete1 : athlete2
    } else if (s1.penalties !== s2.penalties) {
      // Fewer penalties wins
      winner = s1.penalties < s2.penalties ? athlete1 : athlete2
    }

    if (!winner) {
      toast.warning('Égalité parfaite — désignez un vainqueur manuellement ou prolongez le combat')
      return
    }

    try {
      await matchesService.finish(matchId, {
        winner_id: winner.id,
        victory_type: victoryType,
      })
      setStatus('completed')
      setMatchStatus('completed')
      toast.success(`Match terminé — victoire de ${winner.name}`)
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erreur lors de la sauvegarde')
    }
  }

  const handleExportResults = () => {
    const results = {
      athlete1: { ...athlete1, score: score1 },
      athlete2: { ...athlete2, score: score2 },
      events,
      duration: elapsedRef.current,
    }
    console.log('Export:', results)
    toast.success('Résultats exportés dans la console')
  }

  if (loadingMatch) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <PageTransition>
      <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Link to="/tournaments" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Retour aux tournois
              </Link>
              <h1 className="text-4xl font-bold tracking-tight flex items-center gap-3">
                <ClipboardList className="h-8 w-8" />
                Scoring de combat
              </h1>
              <p className="text-muted-foreground">Interface temps réel pour les arbitres</p>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSaveMatch} variant="outline" disabled={status !== 'completed' && status !== 'in_progress'}>
                <Save className="mr-2 h-4 w-4" />
                Sauvegarder
              </Button>
              <Button onClick={handleExportResults} variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Exporter
              </Button>
            </div>
          </div>

          {/* Match Info */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>{matchInfo?.division || 'Mode démo'}</CardTitle>
                  <CardDescription>{matchInfo?.round || 'Aucun match sélectionné'}</CardDescription>
                </div>
                <Badge variant={status === 'completed' ? 'secondary' : 'default'}>
                  {status === 'pending' && 'En attente'}
                  {status === 'in_progress' && 'En cours'}
                  {status === 'paused' && 'Pause'}
                  {status === 'completed' && 'Terminé'}
                </Badge>
              </div>
            </CardHeader>
          </Card>

          {/* Score Board */}
          <ScoreBoard
            athlete1={athlete1}
            athlete2={athlete2}
            score1={score1}
            score2={score2}
            time={formatTime(timeInSeconds)}
            status={status}
          />

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <ScoringControls
                onStartTimer={handleStartTimer}
                onPauseTimer={handlePauseTimer}
                onStopTimer={handleStopTimer}
                onAddPoints={handleAddPoints}
                onRemovePoints={handleRemovePoints}
                onAddAdvantage={handleAddAdvantage}
                onRemoveAdvantage={handleRemoveAdvantage}
                onAddPenalty={handleAddPenalty}
                onRemovePenalty={handleRemovePenalty}
                onSubmission={handleSubmission}
                onDisqualification={handleDisqualification}
                athlete1Id={athlete1.id}
                athlete2Id={athlete2.id}
                athlete1Name={athlete1.name}
                athlete2Name={athlete2.name}
                isRunning={isRunning}
                isPaused={isPaused}
              />
            </div>
            <div className="lg:col-span-1">
              <EventHistory events={events} onUndoEvent={handleUndoEvent} />
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  )
}

export default MatchScoring
