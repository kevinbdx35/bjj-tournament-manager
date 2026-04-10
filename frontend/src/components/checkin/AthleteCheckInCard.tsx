import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { UserCheck, UserX, QrCode } from 'lucide-react'
import QRCode from 'react-qr-code'
import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface Athlete {
  id: string
  name: string
  team?: string
  division: string
  checkedIn: boolean
  checkInTime?: string
}

interface AthleteCheckInCardProps {
  athlete: Athlete
  onCheckIn: (athleteId: string) => void
  onCheckOut: (athleteId: string) => void
}

export const AthleteCheckInCard = ({ athlete, onCheckIn, onCheckOut }: AthleteCheckInCardProps) => {
  const [showQR, setShowQR] = useState(false)

  const qrValue = JSON.stringify({
    athleteId: athlete.id,
    name: athlete.name,
    division: athlete.division,
    timestamp: new Date().toISOString()
  })

  return (
    <>
      <Card className={athlete.checkedIn ? 'border-green-500' : ''}>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <CardTitle className="text-lg">{athlete.name}</CardTitle>
              {athlete.team && (
                <p className="text-sm text-muted-foreground">{athlete.team}</p>
              )}
            </div>
            <Badge variant={athlete.checkedIn ? 'default' : 'secondary'}>
              {athlete.checkedIn ? (
                <UserCheck className="mr-1 h-3 w-3" />
              ) : (
                <UserX className="mr-1 h-3 w-3" />
              )}
              {athlete.checkedIn ? 'Présent' : 'Absent'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Division</p>
            <p className="text-sm font-medium">{athlete.division}</p>
          </div>

          {athlete.checkedIn && athlete.checkInTime && (
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Heure d'arrivée</p>
              <p className="text-sm font-medium">{athlete.checkInTime}</p>
            </div>
          )}

          <div className="flex gap-2 pt-2">
            {!athlete.checkedIn ? (
              <>
                <Button
                  onClick={() => onCheckIn(athlete.id)}
                  className="flex-1"
                  size="sm"
                >
                  <UserCheck className="mr-2 h-4 w-4" />
                  Check-in
                </Button>
                <Button
                  onClick={() => setShowQR(true)}
                  variant="outline"
                  size="sm"
                >
                  <QrCode className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <Button
                onClick={() => onCheckOut(athlete.id)}
                variant="outline"
                className="flex-1"
                size="sm"
              >
                <UserX className="mr-2 h-4 w-4" />
                Annuler
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={showQR} onOpenChange={setShowQR}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>QR Code - {athlete.name}</DialogTitle>
            <DialogDescription>
              Scannez ce code pour effectuer le check-in
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-center p-6 bg-white rounded-lg">
            <QRCode value={qrValue} size={200} />
          </div>
          <div className="text-center text-sm text-muted-foreground">
            ID: {athlete.id}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
