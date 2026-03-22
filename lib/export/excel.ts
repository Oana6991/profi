import ExcelJS from 'exceljs'
import type { YearlyPlanContent } from '@/types'

export async function generateYearlyPlanXlsx(content: YearlyPlanContent): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook()
  const sheet = workbook.addWorksheet('Planificare')

  // Header rows (1-3)
  sheet.mergeCells('A1:H1')
  const titleCell = sheet.getCell('A1')
  titleCell.value = 'PLANIFICARE ANUALĂ'
  titleCell.font = { bold: true, size: 14 }
  titleCell.alignment = { horizontal: 'center', vertical: 'middle' }
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2D6A4F' } }
  titleCell.font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } }
  sheet.getRow(1).height = 30

  sheet.mergeCells('A2:H2')
  const infoCell = sheet.getCell('A2')
  infoCell.value = `Profesor: ${content.header.profesor} | Materia: ${content.header.materia} | Clasa: ${content.header.clasa} | An școlar: ${content.header.an_scolar}`
  infoCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF52B788' } }
  infoCell.font = { color: { argb: 'FFFFFFFF' } }
  infoCell.alignment = { horizontal: 'center', vertical: 'middle' }
  sheet.getRow(2).height = 20

  sheet.mergeCells('A3:H3')
  const manualCell = sheet.getCell('A3')
  manualCell.value = `Manual: ${content.header.manual} | Ore/săptămână: ${content.header.nr_ore_sapt}`
  manualCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF74C69D' } }
  manualCell.alignment = { horizontal: 'center', vertical: 'middle' }
  sheet.getRow(3).height = 20

  // Header row (4)
  const headers = ['Nr.', 'Unitatea de învățare', 'Competențe specifice', 'Conținuturi', 'Nr. ore', 'Săptămâni', 'Sem.', 'Observații']
  const headerRow = sheet.getRow(4)
  headers.forEach((h, i) => {
    const cell = headerRow.getCell(i + 1)
    cell.value = h
    cell.font = { bold: true, size: 12, color: { argb: 'FFFFFFFF' } }
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2D6A4F' } }
    cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }
    cell.border = {
      top: { style: 'thin' }, left: { style: 'thin' },
      bottom: { style: 'thin' }, right: { style: 'thin' },
    }
  })
  headerRow.height = 25

  // Freeze row 4 and enable filters
  sheet.views = [{ state: 'frozen', ySplit: 4 }]
  sheet.autoFilter = { from: 'A4', to: 'H4' }

  // Data rows
  content.unitati_invatare.forEach((unit, index) => {
    const row = sheet.addRow([
      unit.nr,
      unit.unitatea,
      unit.competente_specifice.join('\n'),
      unit.continuturi.join('\n'),
      unit.nr_ore,
      unit.saptamani,
      unit.semestru,
      unit.observatii,
    ])

    const bgColor = index % 2 === 0 ? 'FFFFFFFF' : 'FFF0F0F0'
    row.eachCell((cell) => {
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgColor } }
      cell.border = {
        top: { style: 'thin' }, left: { style: 'thin' },
        bottom: { style: 'thin' }, right: { style: 'thin' },
      }
      cell.alignment = { wrapText: true, vertical: 'top' }
    })
    row.height = 40
  })

  // Column widths
  sheet.getColumn(1).width = 5
  sheet.getColumn(2).width = 35
  sheet.getColumn(3).width = 25
  sheet.getColumn(4).width = 30
  sheet.getColumn(5).width = 8
  sheet.getColumn(6).width = 12
  sheet.getColumn(7).width = 6
  sheet.getColumn(8).width = 20

  const buffer = await workbook.xlsx.writeBuffer()
  return Buffer.from(buffer)
}
