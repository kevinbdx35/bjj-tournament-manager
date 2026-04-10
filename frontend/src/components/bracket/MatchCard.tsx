import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Trophy, User } from 'lucide-react'
import { motion } from 'framer-motion'

interface Athlete {
  id: string
  name: string
}

interface MatchCardProps {
  matchId: string
  athlete1?: Athlete
  athlete2?: Athlete
  winner?: Athlete
  isLosers?: boolean
  onClick?: () => void
}

export const MatchCard = ({ matchId, athlete1, athlete2, winner, isLosers, onClick }: MatchCardProps) => {
  const isMatchComplete = !!winner
  const isBye = (!athlete1 && athlete2) || (athlete1 && !athlete2)

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
      whileHover={{ scale: 1.02 }}
    >
      <Card
        className={`relative cursor-pointer transition-all ${
          isMatchComplete ? 'border-green-500' : 'border-gray-300'
        } ${isLosers ? 'bg-red-50 dark:bg-red-950/20' : 'bg-blue-50 dark:bg-blue-950/20'} hover:shadow-lg`}
        onClick={onClick}
      >
        <div className="p-3 space-y-2 min-w-[200px]">
          {/* Match ID */}
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-muted-foreground font-mono">{matchId}</span>
            {isLosers && (
              <Badge variant="destructive" className="text-xs">
                Losers
              </Badge>
            )}
          </div>

          {/* Athlete 1 */}
          <div
            className={`flex items-center gap-2 p-2 rounded ${
              winner?.id === athlete1?.id
                ? 'bg-green-100 dark:bg-green-900/30 font-semibold'
                : 'bg-background'
            }`}
          >
            <User className="h-3 w-3" />
            <span className="text-sm flex-1 truncate">
              {athlete1?.name || <span className="text-muted-foreground italic">En attente</span>}
            </span>
            {winner?.id === athlete1?.id && <Trophy className="h-4 w-4 text-yellow-500" />}
          </div>

          {/* VS Divider */}
          <div className="text-center">
            <span className="text-xs font-semibold text-muted-foreground">VS</span>
          </div>

          {/* Athlete 2 */}
          <div
            className={`flex items-center gap-2 p-2 rounded ${
              winner?.id === athlete2?.id
                ? 'bg-green-100 dark:bg-green-900/30 font-semibold'
                : 'bg-background'
            }`}
          >
            <User className="h-3 w-3" />
            <span className="text-sm flex-1 truncate">
              {athlete2?.name || <span className="text-muted-foreground italic">En attente</span>}
            </span>
            {winner?.id === athlete2?.id && <Trophy className="h-4 w-4 text-yellow-500" />}
          </div>

          {/* Bye indicator */}
          {isBye && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <Badge variant="secondary" className="text-xs">
                BYE
              </Badge>
            </div>
          )}

          {/* Status indicator */}
          {isMatchComplete && (
            <div className="absolute -top-2 -right-2">
              <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                <Trophy className="h-3 w-3 text-white" />
              </div>
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  )
}
