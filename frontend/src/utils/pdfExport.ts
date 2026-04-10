import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

export class PDFExporter {
  /**
   * Export an HTML element to PDF
   */
  static async exportElementToPDF(
    elementId: string,
    filename: string = 'export.pdf',
    options?: {
      orientation?: 'portrait' | 'landscape'
      format?: string
    }
  ): Promise<void> {
    const element = document.getElementById(elementId)
    if (!element) {
      throw new Error(`Element with id "${elementId}" not found`)
    }

    // Convert element to canvas
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff'
    })

    const imgData = canvas.toDataURL('image/png')
    const imgWidth = canvas.width
    const imgHeight = canvas.height

    // Create PDF
    const pdf = new jsPDF({
      orientation: options?.orientation || 'landscape',
      unit: 'px',
      format: [imgWidth, imgHeight]
    })

    pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight)
    pdf.save(filename)
  }

  /**
   * Export bracket view to PDF
   */
  static async exportBracket(
    divisionName: string,
    _bracketData: {
      winners: any[][]
      losers: any[][]
      grandFinal: any
    }
  ): Promise<void> {
    const filename = `bracket-${divisionName.replace(/\s+/g, '-').toLowerCase()}.pdf`
    await this.exportElementToPDF('bracket-container', filename, {
      orientation: 'landscape'
    })
  }

  /**
   * Export tournament results to PDF
   */
  static exportResults(
    tournamentName: string,
    results: {
      division: string
      winner: string
      runnerUp: string
      third?: string
    }[]
  ): void {
    const pdf = new jsPDF()

    // Title
    pdf.setFontSize(20)
    pdf.text(tournamentName, 20, 20)
    pdf.setFontSize(14)
    pdf.text('Résultats du tournoi', 20, 30)

    // Results table
    let y = 50
    pdf.setFontSize(12)

    results.forEach((result) => {
      if (y > 270) {
        pdf.addPage()
        y = 20
      }

      pdf.setFontSize(14)
      pdf.text(`${result.division}`, 20, y)
      y += 10

      pdf.setFontSize(11)
      pdf.text(`🥇 1er: ${result.winner}`, 30, y)
      y += 7
      pdf.text(`🥈 2e: ${result.runnerUp}`, 30, y)
      y += 7

      if (result.third) {
        pdf.text(`🥉 3e: ${result.third}`, 30, y)
        y += 7
      }

      y += 10
    })

    pdf.save(`resultats-${tournamentName.replace(/\s+/g, '-').toLowerCase()}.pdf`)
  }

  /**
   * Export check-in list to PDF
   */
  static exportCheckInList(
    tournamentName: string,
    athletes: {
      name: string
      team?: string
      division: string
      checkedIn: boolean
      checkInTime?: string
    }[]
  ): void {
    const pdf = new jsPDF()

    // Title
    pdf.setFontSize(20)
    pdf.text('Liste de présence', 20, 20)
    pdf.setFontSize(14)
    pdf.text(tournamentName, 20, 30)

    // Stats
    const total = athletes.length
    const present = athletes.filter(a => a.checkedIn).length
    pdf.setFontSize(11)
    pdf.text(`Total: ${total} | Présents: ${present} | Absents: ${total - present}`, 20, 40)

    // Table headers
    let y = 55
    pdf.setFontSize(10)
    pdf.setFont('helvetica', 'bold')
    pdf.text('Nom', 20, y)
    pdf.text('Équipe', 70, y)
    pdf.text('Division', 110, y)
    pdf.text('Statut', 160, y)
    pdf.text('Heure', 180, y)

    y += 5
    pdf.line(20, y, 190, y)
    y += 7

    // Table content
    pdf.setFont('helvetica', 'normal')
    athletes.forEach((athlete) => {
      if (y > 280) {
        pdf.addPage()
        y = 20
      }

      pdf.text(athlete.name, 20, y)
      pdf.text(athlete.team || '-', 70, y)
      pdf.text(athlete.division, 110, y)
      pdf.text(athlete.checkedIn ? '✓' : '✗', 165, y)
      pdf.text(athlete.checkInTime || '-', 180, y)
      y += 7
    })

    pdf.save(`check-in-${tournamentName.replace(/\s+/g, '-').toLowerCase()}.pdf`)
  }

  /**
   * Export division information to PDF
   */
  static exportDivisionInfo(
    tournamentName: string,
    divisions: {
      name: string
      gender: string
      beltRank: string
      weightClass: string
      bracketType: string
      registeredCount: number
      maxParticipants?: number
    }[]
  ): void {
    const pdf = new jsPDF()

    // Title
    pdf.setFontSize(20)
    pdf.text('Divisions du tournoi', 20, 20)
    pdf.setFontSize(14)
    pdf.text(tournamentName, 20, 30)

    let y = 50

    divisions.forEach((division) => {
      if (y > 260) {
        pdf.addPage()
        y = 20
      }

      // Division name
      pdf.setFontSize(14)
      pdf.setFont('helvetica', 'bold')
      pdf.text(division.name, 20, y)
      y += 8

      // Division details
      pdf.setFontSize(10)
      pdf.setFont('helvetica', 'normal')
      pdf.text(`Genre: ${division.gender}`, 30, y)
      y += 6
      pdf.text(`Ceinture: ${division.beltRank}`, 30, y)
      y += 6
      pdf.text(`Catégorie de poids: ${division.weightClass}`, 30, y)
      y += 6
      pdf.text(`Type de bracket: ${division.bracketType}`, 30, y)
      y += 6
      pdf.text(
        `Inscrits: ${division.registeredCount}${division.maxParticipants ? ` / ${division.maxParticipants}` : ''}`,
        30,
        y
      )
      y += 12
    })

    pdf.save(`divisions-${tournamentName.replace(/\s+/g, '-').toLowerCase()}.pdf`)
  }
}
