import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

const MatchCardSkeleton = () => (
  <Card className="w-64">
    <CardContent className="p-4 space-y-2">
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-6 w-8" />
      </div>
      <Skeleton className="h-px w-full" />
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-6 w-8" />
      </div>
    </CardContent>
  </Card>
)

const RoundSkeleton = ({ matchCount }: { matchCount: number }) => (
  <div className="flex flex-col gap-4">
    <Skeleton className="h-6 w-24" />
    <div className="flex flex-col gap-8">
      {Array.from({ length: matchCount }).map((_, i) => (
        <MatchCardSkeleton key={i} />
      ))}
    </div>
  </div>
)

export const BracketSkeleton = () => {
  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-96" />
      </div>

      {/* Winner's Bracket */}
      <Card>
        <CardContent className="p-6">
          <Skeleton className="h-6 w-40 mb-4" />
          <div className="overflow-x-auto">
            <div className="flex gap-8 p-4 min-w-max">
              <RoundSkeleton matchCount={4} />
              <RoundSkeleton matchCount={2} />
              <RoundSkeleton matchCount={1} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Loser's Bracket */}
      <Card>
        <CardContent className="p-6">
          <Skeleton className="h-6 w-40 mb-4" />
          <div className="overflow-x-auto">
            <div className="flex gap-8 p-4 min-w-max">
              <RoundSkeleton matchCount={2} />
              <RoundSkeleton matchCount={2} />
              <RoundSkeleton matchCount={1} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Grand Final */}
      <Card>
        <CardContent className="p-6 flex justify-center">
          <div className="w-80 space-y-4">
            <Skeleton className="h-6 w-32 mx-auto" />
            <Skeleton className="h-48 w-full" />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
