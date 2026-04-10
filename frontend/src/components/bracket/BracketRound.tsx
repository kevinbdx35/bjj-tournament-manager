import { MatchCard } from './MatchCard'

interface Athlete {
  id: string
  name: string
}

interface BracketMatch {
  id: string
  position: number
  round: number
  isLosers: boolean
  athlete1?: Athlete
  athlete2?: Athlete
  winner?: Athlete
  nextMatchId?: string
  loserNextMatchId?: string
}

interface BracketRoundProps {
  roundNumber: number
  matches: BracketMatch[]
  isLosers?: boolean
  onMatchClick?: (matchId: string) => void
}

export const BracketRound = ({ roundNumber, matches, isLosers, onMatchClick }: BracketRoundProps) => {
  return (
    <div className="flex flex-col gap-4 min-w-[220px]">
      {/* Round Header */}
      <div className="text-center sticky top-0 bg-background z-10 py-2 border-b">
        <h3 className="font-semibold text-sm">
          {isLosers ? `Losers R${roundNumber}` : `Round ${roundNumber}`}
        </h3>
        <p className="text-xs text-muted-foreground">{matches.length} match{matches.length > 1 ? 'es' : ''}</p>
      </div>

      {/* Matches */}
      <div className="flex flex-col gap-8">
        {matches.map((match) => (
          <MatchCard
            key={match.id}
            matchId={match.id}
            athlete1={match.athlete1}
            athlete2={match.athlete2}
            winner={match.winner}
            isLosers={isLosers}
            onClick={() => onMatchClick?.(match.id)}
          />
        ))}
      </div>
    </div>
  )
}
