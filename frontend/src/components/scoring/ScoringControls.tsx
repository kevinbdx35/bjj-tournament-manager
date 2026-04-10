import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Play,
  Pause,
  StopCircle,
  Plus,
  Minus,
  AlertTriangle,
  Trophy,
  Target,
  Shield
} from 'lucide-react'

interface ScoringControlsProps {
  onStartTimer: () => void
  onPauseTimer: () => void
  onStopTimer: () => void
  onAddPoints: (athleteId: string, points: 2 | 3 | 4) => void
  onRemovePoints: (athleteId: string, points: number) => void
  onAddAdvantage: (athleteId: string) => void
  onRemoveAdvantage: (athleteId: string) => void
  onAddPenalty: (athleteId: string) => void
  onRemovePenalty: (athleteId: string) => void
  onSubmission: (athleteId: string) => void
  onDisqualification: (athleteId: string) => void
  athlete1Id: string
  athlete2Id: string
  athlete1Name: string
  athlete2Name: string
  isRunning: boolean
  isPaused: boolean
}

export const ScoringControls = ({
  onStartTimer,
  onPauseTimer,
  onStopTimer,
  onAddPoints,
  onRemovePoints,
  onAddAdvantage,
  onRemoveAdvantage,
  onAddPenalty,
  onRemovePenalty,
  onSubmission,
  onDisqualification,
  athlete1Id,
  athlete2Id,
  athlete1Name,
  athlete2Name,
  isRunning,
  isPaused
}: ScoringControlsProps) => {
  return (
    <div className="space-y-4">
      {/* Timer Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Contrôle du chronomètre</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Button
              onClick={onStartTimer}
              disabled={isRunning && !isPaused}
              className="flex-1"
              size="lg"
            >
              <Play className="mr-2 h-5 w-5" />
              {isPaused ? 'Reprendre' : 'Démarrer'}
            </Button>
            <Button
              onClick={onPauseTimer}
              disabled={!isRunning || isPaused}
              variant="outline"
              className="flex-1"
              size="lg"
            >
              <Pause className="mr-2 h-5 w-5" />
              Pause
            </Button>
            <Button
              onClick={onStopTimer}
              disabled={!isRunning}
              variant="destructive"
              className="flex-1"
              size="lg"
            >
              <StopCircle className="mr-2 h-5 w-5" />
              Terminer
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Scoring Grid */}
      <div className="grid grid-cols-2 gap-4">
        {/* Athlete 1 Controls */}
        <Card className="bg-blue-50/50 dark:bg-blue-950/10">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Shield className="h-4 w-4" />
              {athlete1Name}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* Points */}
            <div className="space-y-2">
              <p className="text-sm font-medium">Points</p>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  onClick={() => onAddPoints(athlete1Id, 2)}
                  className="bg-green-600 hover:bg-green-700"
                  size="sm"
                >
                  +2
                </Button>
                <Button
                  onClick={() => onAddPoints(athlete1Id, 3)}
                  className="bg-green-600 hover:bg-green-700"
                  size="sm"
                >
                  +3
                </Button>
                <Button
                  onClick={() => onAddPoints(athlete1Id, 4)}
                  className="bg-green-600 hover:bg-green-700"
                  size="sm"
                >
                  +4
                </Button>
              </div>
              <Button
                onClick={() => onRemovePoints(athlete1Id, 1)}
                variant="outline"
                size="sm"
                className="w-full"
              >
                <Minus className="mr-1 h-3 w-3" />
                Annuler dernier point
              </Button>
            </div>

            {/* Advantages */}
            <div className="space-y-2">
              <p className="text-sm font-medium">Avantages</p>
              <div className="flex gap-2">
                <Button
                  onClick={() => onAddAdvantage(athlete1Id)}
                  variant="outline"
                  size="sm"
                  className="flex-1 bg-blue-100 dark:bg-blue-900/30"
                >
                  <Plus className="mr-1 h-3 w-3" />
                  Ajouter
                </Button>
                <Button
                  onClick={() => onRemoveAdvantage(athlete1Id)}
                  variant="outline"
                  size="sm"
                  className="flex-1"
                >
                  <Minus className="mr-1 h-3 w-3" />
                  Retirer
                </Button>
              </div>
            </div>

            {/* Penalties */}
            <div className="space-y-2">
              <p className="text-sm font-medium">Pénalités</p>
              <div className="flex gap-2">
                <Button
                  onClick={() => onAddPenalty(athlete1Id)}
                  variant="outline"
                  size="sm"
                  className="flex-1 bg-red-100 dark:bg-red-900/30"
                >
                  <Plus className="mr-1 h-3 w-3" />
                  Ajouter
                </Button>
                <Button
                  onClick={() => onRemovePenalty(athlete1Id)}
                  variant="outline"
                  size="sm"
                  className="flex-1"
                >
                  <Minus className="mr-1 h-3 w-3" />
                  Retirer
                </Button>
              </div>
            </div>

            {/* Victory */}
            <div className="pt-2 border-t space-y-2">
              <Button
                onClick={() => onSubmission(athlete1Id)}
                className="w-full bg-yellow-600 hover:bg-yellow-700"
                size="sm"
              >
                <Trophy className="mr-2 h-4 w-4" />
                Soumission
              </Button>
              <Button
                onClick={() => onDisqualification(athlete2Id)}
                variant="destructive"
                size="sm"
                className="w-full"
              >
                <AlertTriangle className="mr-2 h-4 w-4" />
                DQ Adversaire
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Athlete 2 Controls */}
        <Card className="bg-red-50/50 dark:bg-red-950/10">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Target className="h-4 w-4" />
              {athlete2Name}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* Points */}
            <div className="space-y-2">
              <p className="text-sm font-medium">Points</p>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  onClick={() => onAddPoints(athlete2Id, 2)}
                  className="bg-green-600 hover:bg-green-700"
                  size="sm"
                >
                  +2
                </Button>
                <Button
                  onClick={() => onAddPoints(athlete2Id, 3)}
                  className="bg-green-600 hover:bg-green-700"
                  size="sm"
                >
                  +3
                </Button>
                <Button
                  onClick={() => onAddPoints(athlete2Id, 4)}
                  className="bg-green-600 hover:bg-green-700"
                  size="sm"
                >
                  +4
                </Button>
              </div>
              <Button
                onClick={() => onRemovePoints(athlete2Id, 1)}
                variant="outline"
                size="sm"
                className="w-full"
              >
                <Minus className="mr-1 h-3 w-3" />
                Annuler dernier point
              </Button>
            </div>

            {/* Advantages */}
            <div className="space-y-2">
              <p className="text-sm font-medium">Avantages</p>
              <div className="flex gap-2">
                <Button
                  onClick={() => onAddAdvantage(athlete2Id)}
                  variant="outline"
                  size="sm"
                  className="flex-1 bg-blue-100 dark:bg-blue-900/30"
                >
                  <Plus className="mr-1 h-3 w-3" />
                  Ajouter
                </Button>
                <Button
                  onClick={() => onRemoveAdvantage(athlete2Id)}
                  variant="outline"
                  size="sm"
                  className="flex-1"
                >
                  <Minus className="mr-1 h-3 w-3" />
                  Retirer
                </Button>
              </div>
            </div>

            {/* Penalties */}
            <div className="space-y-2">
              <p className="text-sm font-medium">Pénalités</p>
              <div className="flex gap-2">
                <Button
                  onClick={() => onAddPenalty(athlete2Id)}
                  variant="outline"
                  size="sm"
                  className="flex-1 bg-red-100 dark:bg-red-900/30"
                >
                  <Plus className="mr-1 h-3 w-3" />
                  Ajouter
                </Button>
                <Button
                  onClick={() => onRemovePenalty(athlete2Id)}
                  variant="outline"
                  size="sm"
                  className="flex-1"
                >
                  <Minus className="mr-1 h-3 w-3" />
                  Retirer
                </Button>
              </div>
            </div>

            {/* Victory */}
            <div className="pt-2 border-t space-y-2">
              <Button
                onClick={() => onSubmission(athlete2Id)}
                className="w-full bg-yellow-600 hover:bg-yellow-700"
                size="sm"
              >
                <Trophy className="mr-2 h-4 w-4" />
                Soumission
              </Button>
              <Button
                onClick={() => onDisqualification(athlete1Id)}
                variant="destructive"
                size="sm"
                className="w-full"
              >
                <AlertTriangle className="mr-2 h-4 w-4" />
                DQ Adversaire
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Info Panel */}
      <Card className="bg-muted/50">
        <CardContent className="py-3">
          <div className="flex flex-wrap gap-2 text-xs">
            <Badge variant="outline">2 pts = Takedown, Sweep</Badge>
            <Badge variant="outline">3 pts = Guard Pass</Badge>
            <Badge variant="outline">4 pts = Mount, Back Control</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
