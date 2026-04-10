interface BracketMatch {
  id: string
  position: number
  round: number
  isLosers: boolean
  athlete1?: { id: string; name: string }
  athlete2?: { id: string; name: string }
  winner?: { id: string; name: string }
  nextMatchId?: string
  loserNextMatchId?: string
}

export class BracketGenerator {
  /**
   * Génère un bracket de double élimination
   */
  static generateDoubleElimination(participants: { id: string; name: string }[]): {
    winners: BracketMatch[][]
    losers: BracketMatch[][]
    grandFinal: BracketMatch
  } {
    const numParticipants = participants.length
    const rounds = Math.ceil(Math.log2(numParticipants))
    const totalSlots = Math.pow(2, rounds)

    // Mélanger les participants pour éviter les matchs prévisibles
    const shuffled = [...participants].sort(() => Math.random() - 0.5)

    // Générer le Winner's Bracket
    const winners = this.generateWinnersBracket(shuffled, totalSlots, rounds)

    // Générer le Loser's Bracket
    const losers = this.generateLosersBracket(winners, rounds)

    // Créer la grand finale
    const grandFinal: BracketMatch = {
      id: 'grand-final',
      position: 0,
      round: 0,
      isLosers: false,
      nextMatchId: undefined,
      loserNextMatchId: undefined
    }

    return { winners, losers, grandFinal }
  }

  private static generateWinnersBracket(
    participants: { id: string; name: string }[],
    totalSlots: number,
    rounds: number
  ): BracketMatch[][] {
    const bracket: BracketMatch[][] = []

    // Premier round
    const firstRound: BracketMatch[] = []
    for (let i = 0; i < totalSlots / 2; i++) {
      const athlete1 = participants[i * 2]
      const athlete2 = participants[i * 2 + 1]

      firstRound.push({
        id: `w-r1-m${i}`,
        position: i,
        round: 1,
        isLosers: false,
        athlete1: athlete1 ? { id: athlete1.id, name: athlete1.name } : undefined,
        athlete2: athlete2 ? { id: athlete2.id, name: athlete2.name } : undefined,
        nextMatchId: `w-r2-m${Math.floor(i / 2)}`,
        loserNextMatchId: `l-r1-m${i}`
      })
    }
    bracket.push(firstRound)

    // Rounds suivants
    for (let r = 2; r <= rounds; r++) {
      const round: BracketMatch[] = []
      const matchesInRound = Math.pow(2, rounds - r)

      for (let m = 0; m < matchesInRound; m++) {
        round.push({
          id: `w-r${r}-m${m}`,
          position: m,
          round: r,
          isLosers: false,
          nextMatchId: r < rounds ? `w-r${r + 1}-m${Math.floor(m / 2)}` : 'grand-final',
          loserNextMatchId: `l-r${(r - 1) * 2}-m${m}`
        })
      }
      bracket.push(round)
    }

    return bracket
  }

  private static generateLosersBracket(
    _winnersBracket: BracketMatch[][],
    winnerRounds: number
  ): BracketMatch[][] {
    const bracket: BracketMatch[][] = []
    const totalLosersRounds = (winnerRounds - 1) * 2

    for (let r = 1; r <= totalLosersRounds; r++) {
      const round: BracketMatch[] = []
      const isEvenRound = r % 2 === 0

      // Les rounds impairs reçoivent les perdants du winner's bracket
      // Les rounds pairs font jouer les gagnants entre eux
      const matchesInRound = isEvenRound
        ? Math.pow(2, winnerRounds - Math.ceil(r / 2) - 1)
        : Math.pow(2, winnerRounds - Math.floor(r / 2) - 1)

      for (let m = 0; m < matchesInRound; m++) {
        const nextRound = r < totalLosersRounds ? r + 1 : 'grand-final'
        const nextMatch = typeof nextRound === 'number' ? `l-r${nextRound}-m${Math.floor(m / 2)}` : nextRound

        round.push({
          id: `l-r${r}-m${m}`,
          position: m,
          round: r,
          isLosers: true,
          nextMatchId: nextMatch,
          loserNextMatchId: undefined // Pas de second chance dans le loser's bracket
        })
      }
      bracket.push(round)
    }

    return bracket
  }

  /**
   * Calcule la position CSS pour afficher un match
   */
  static getMatchPosition(round: number, position: number, isLosers: boolean): { x: number; y: number } {
    const roundWidth = 250
    const matchHeight = 80
    const verticalSpacing = Math.pow(2, round - 1) * matchHeight

    return {
      x: (round - 1) * roundWidth,
      y: position * verticalSpacing + (isLosers ? 500 : 0)
    }
  }

  /**
   * Avance le gagnant d'un match au prochain round
   */
  static advanceWinner(
    brackets: { winners: BracketMatch[][]; losers: BracketMatch[][]; grandFinal: BracketMatch },
    matchId: string,
    winnerId: string
  ): { winners: BracketMatch[][]; losers: BracketMatch[][]; grandFinal: BracketMatch } {
    // Clone pour immutabilité
    const newBrackets = JSON.parse(JSON.stringify(brackets))

    // Trouver le match et mettre à jour le gagnant
    let match: BracketMatch | undefined
    let isWinnersBracket = true

    for (const round of newBrackets.winners) {
      match = round.find((m: BracketMatch) => m.id === matchId)
      if (match) break
    }

    if (!match) {
      for (const round of newBrackets.losers) {
        match = round.find((m: BracketMatch) => m.id === matchId)
        if (match) {
          isWinnersBracket = false
          break
        }
      }
    }

    if (!match) return brackets

    // Déterminer le gagnant et le perdant
    const winner = match.athlete1?.id === winnerId ? match.athlete1 : match.athlete2
    const loser = match.athlete1?.id === winnerId ? match.athlete2 : match.athlete1

    if (!winner) return brackets

    match.winner = winner

    // Avancer le gagnant au prochain match
    if (match.nextMatchId && match.nextMatchId !== 'grand-final') {
      const nextMatch = this.findMatch(newBrackets, match.nextMatchId)
      if (nextMatch) {
        if (!nextMatch.athlete1) {
          nextMatch.athlete1 = winner
        } else {
          nextMatch.athlete2 = winner
        }
      }
    } else if (match.nextMatchId === 'grand-final') {
      if (!newBrackets.grandFinal.athlete1) {
        newBrackets.grandFinal.athlete1 = winner
      } else {
        newBrackets.grandFinal.athlete2 = winner
      }
    }

    // Si c'est le winner's bracket, avancer le perdant au loser's bracket
    if (isWinnersBracket && loser && match.loserNextMatchId) {
      const loserMatch = this.findMatch(newBrackets, match.loserNextMatchId)
      if (loserMatch) {
        if (!loserMatch.athlete1) {
          loserMatch.athlete1 = loser
        } else {
          loserMatch.athlete2 = loser
        }
      }
    }

    return newBrackets
  }

  private static findMatch(
    brackets: { winners: BracketMatch[][]; losers: BracketMatch[][]; grandFinal: BracketMatch },
    matchId: string
  ): BracketMatch | undefined {
    if (matchId === 'grand-final') return brackets.grandFinal

    for (const round of brackets.winners) {
      const match = round.find(m => m.id === matchId)
      if (match) return match
    }

    for (const round of brackets.losers) {
      const match = round.find(m => m.id === matchId)
      if (match) return match
    }

    return undefined
  }
}
