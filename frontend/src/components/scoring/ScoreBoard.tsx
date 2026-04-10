import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Trophy, AlertCircle } from 'lucide-react'
import { motion } from 'framer-motion'

interface Athlete {
  id: string
  name: string
  team?: string
}

interface Score {
  points: number
  advantages: number
  penalties: number
}

interface ScoreBoardProps {
  athlete1: Athlete
  athlete2: Athlete
  score1: Score
  score2: Score
  time: string
  status: 'pending' | 'in_progress' | 'paused' | 'completed'
}

export const ScoreBoard = ({ athlete1, athlete2, score1, score2, time, status }: ScoreBoardProps) => {
  const athlete1Winning = score1.points > score2.points
  const athlete2Winning = score2.points > score1.points
  const isTie = score1.points === score2.points

  return (
    <Card className="overflow-hidden">
      {/* Timer */}
      <div className="bg-primary text-primary-foreground py-4 px-6 text-center">
        <div className="flex items-center justify-center gap-2">
          <div className="text-5xl font-mono font-bold tracking-wider">{time}</div>
          {status === 'in_progress' && (
            <motion.div
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="w-3 h-3 bg-red-500 rounded-full"
            />
          )}
        </div>
        <div className="mt-2">
          <Badge variant={status === 'in_progress' ? 'destructive' : 'secondary'}>
            {status === 'pending' && 'En attente'}
            {status === 'in_progress' && 'En cours'}
            {status === 'paused' && 'Pause'}
            {status === 'completed' && 'Terminé'}
          </Badge>
        </div>
      </div>

      {/* Scores */}
      <div className="grid grid-cols-2 divide-x">
        {/* Athlete 1 */}
        <motion.div
          className={`p-6 ${
            athlete1Winning ? 'bg-green-50 dark:bg-green-950/20' : ''
          }`}
          animate={athlete1Winning ? { scale: [1, 1.02, 1] } : {}}
          transition={{ duration: 0.3 }}
        >
          <div className="text-center space-y-3">
            {athlete1Winning && (
              <Trophy className="h-8 w-8 mx-auto text-yellow-500" />
            )}

            <div>
              <h3 className="text-2xl font-bold truncate">{athlete1.name}</h3>
              {athlete1.team && (
                <p className="text-sm text-muted-foreground">{athlete1.team}</p>
              )}
            </div>

            {/* Points */}
            <div className="bg-background rounded-lg p-4">
              <p className="text-sm text-muted-foreground mb-1">Points</p>
              <p className="text-6xl font-bold text-green-600 dark:text-green-400">
                {score1.points}
              </p>
            </div>

            {/* Advantages & Penalties */}
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-blue-50 dark:bg-blue-950/20 rounded-lg p-3">
                <p className="text-xs text-muted-foreground">Avantages</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {score1.advantages}
                </p>
              </div>
              <div className="bg-red-50 dark:bg-red-950/20 rounded-lg p-3">
                <p className="text-xs text-muted-foreground">Pénalités</p>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                  {score1.penalties}
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Athlete 2 */}
        <motion.div
          className={`p-6 ${
            athlete2Winning ? 'bg-green-50 dark:bg-green-950/20' : ''
          }`}
          animate={athlete2Winning ? { scale: [1, 1.02, 1] } : {}}
          transition={{ duration: 0.3 }}
        >
          <div className="text-center space-y-3">
            {athlete2Winning && (
              <Trophy className="h-8 w-8 mx-auto text-yellow-500" />
            )}

            <div>
              <h3 className="text-2xl font-bold truncate">{athlete2.name}</h3>
              {athlete2.team && (
                <p className="text-sm text-muted-foreground">{athlete2.team}</p>
              )}
            </div>

            {/* Points */}
            <div className="bg-background rounded-lg p-4">
              <p className="text-sm text-muted-foreground mb-1">Points</p>
              <p className="text-6xl font-bold text-green-600 dark:text-green-400">
                {score2.points}
              </p>
            </div>

            {/* Advantages & Penalties */}
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-blue-50 dark:bg-blue-950/20 rounded-lg p-3">
                <p className="text-xs text-muted-foreground">Avantages</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {score2.advantages}
                </p>
              </div>
              <div className="bg-red-50 dark:bg-red-950/20 rounded-lg p-3">
                <p className="text-xs text-muted-foreground">Pénalités</p>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                  {score2.penalties}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Tie Warning */}
      {isTie && status === 'in_progress' && (
        <div className="bg-yellow-50 dark:bg-yellow-950/20 border-t border-yellow-200 dark:border-yellow-800 p-3">
          <div className="flex items-center justify-center gap-2 text-yellow-800 dark:text-yellow-400">
            <AlertCircle className="h-4 w-4" />
            <p className="text-sm font-medium">Égalité - Les avantages départageront</p>
          </div>
        </div>
      )}
    </Card>
  )
}
