import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Clock, Plus, Minus, AlertTriangle, Trophy } from 'lucide-react'

/** Local UI type for live scoring display — distinct from the backend ScoringEvent in types/index.ts */
export interface ScoringEvent {
  id: string
  athleteId: string
  athleteName: string
  type: 'points' | 'advantage' | 'penalty' | 'submission' | 'disqualification'
  value: number
  timestamp: string
  description: string
}

interface EventHistoryProps {
  events: ScoringEvent[]
  onUndoEvent?: (eventId: string) => void
}

export const EventHistory = ({ events, onUndoEvent }: EventHistoryProps) => {
  const getEventIcon = (type: string) => {
    switch (type) {
      case 'points':
        return <Plus className="h-4 w-4 text-green-600" />
      case 'advantage':
        return <Plus className="h-4 w-4 text-blue-600" />
      case 'penalty':
        return <AlertTriangle className="h-4 w-4 text-red-600" />
      case 'submission':
        return <Trophy className="h-4 w-4 text-yellow-600" />
      case 'disqualification':
        return <Minus className="h-4 w-4 text-red-600" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const getEventColor = (type: string) => {
    switch (type) {
      case 'points':
        return 'bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800'
      case 'advantage':
        return 'bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800'
      case 'penalty':
        return 'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800'
      case 'submission':
        return 'bg-yellow-50 dark:bg-yellow-950/20 border-yellow-200 dark:border-yellow-800'
      case 'disqualification':
        return 'bg-red-100 dark:bg-red-950/30 border-red-300 dark:border-red-700'
      default:
        return 'bg-muted'
    }
  }

  const getEventLabel = (type: string, value: number) => {
    switch (type) {
      case 'points':
        return `+${value} points`
      case 'advantage':
        return 'Avantage'
      case 'penalty':
        return 'Pénalité'
      case 'submission':
        return 'Soumission'
      case 'disqualification':
        return 'Disqualification'
      default:
        return type
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Historique du combat
          <Badge variant="secondary" className="ml-auto">
            {events.length} événement{events.length > 1 ? 's' : ''}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          {events.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Clock className="h-12 w-12 mx-auto mb-2 opacity-30" />
              <p className="text-sm">Aucun événement enregistré</p>
            </div>
          ) : (
            <div className="space-y-2">
              {events.map((event, index) => (
                <div
                  key={event.id}
                  className={`flex items-center gap-3 p-3 rounded-lg border ${getEventColor(
                    event.type
                  )}`}
                >
                  {getEventIcon(event.type)}

                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm">{event.athleteName}</span>
                      <Badge variant="outline" className="text-xs">
                        {getEventLabel(event.type, event.value)}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {event.description}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-muted-foreground font-mono">
                      {event.timestamp}
                    </p>
                    {onUndoEvent && index === events.length - 1 && (
                      <button
                        onClick={() => onUndoEvent(event.id)}
                        className="text-xs text-muted-foreground hover:text-foreground mt-1"
                      >
                        Annuler
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
