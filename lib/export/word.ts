import {
  Document,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  AlignmentType,
  WidthType,
  HeadingLevel,
  ShadingType,
} from 'docx'
import type { LessonPlanContent, UserProfile } from '@/types'

export async function generateLessonPlanDocx(
  content: LessonPlanContent,
  userProfile: UserProfile
): Promise<Buffer> {
  const accentColor = userProfile.brand_color || '2D6A4F'

  const headerRows = Object.entries(content.date_identificare).map(([key, value]) =>
    new TableRow({
      children: [
        new TableCell({
          children: [new Paragraph({ children: [new TextRun({ text: key.replace(/_/g, ' ').toUpperCase(), bold: true, size: 20 })] })],
          shading: { type: ShadingType.CLEAR, color: 'auto', fill: `${accentColor}20` },
          width: { size: 30, type: WidthType.PERCENTAGE },
        }),
        new TableCell({
          children: [new Paragraph({ children: [new TextRun({ text: String(value), size: 20 })] })],
          width: { size: 70, type: WidthType.PERCENTAGE },
        }),
      ],
    })
  )

  const desfRows = content.desfasurarea_lectiei.map((etapa, index) =>
    new TableRow({
      children: [
        new TableCell({
          children: [new Paragraph({ children: [new TextRun({ text: etapa.etapa, bold: true, size: 18 })] })],
          shading: index % 2 === 0 ? { type: ShadingType.CLEAR, color: 'auto', fill: 'F5F5F5' } : undefined,
        }),
        new TableCell({
          children: [new Paragraph({ children: [new TextRun({ text: `${etapa.durata_minute} min`, size: 18 })] })],
          shading: index % 2 === 0 ? { type: ShadingType.CLEAR, color: 'auto', fill: 'F5F5F5' } : undefined,
        }),
        new TableCell({
          children: [new Paragraph({ children: [new TextRun({ text: etapa.activitate_profesor, size: 18 })] })],
          shading: index % 2 === 0 ? { type: ShadingType.CLEAR, color: 'auto', fill: 'F5F5F5' } : undefined,
        }),
        new TableCell({
          children: [new Paragraph({ children: [new TextRun({ text: etapa.activitate_elevi, size: 18 })] })],
          shading: index % 2 === 0 ? { type: ShadingType.CLEAR, color: 'auto', fill: 'F5F5F5' } : undefined,
        }),
        new TableCell({
          children: [new Paragraph({ children: [new TextRun({ text: [...etapa.metode, ...etapa.materiale].join(', '), size: 18 })] })],
          shading: index % 2 === 0 ? { type: ShadingType.CLEAR, color: 'auto', fill: 'F5F5F5' } : undefined,
        }),
      ],
    })
  )

  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            children: [new TextRun({ text: 'PLAN DE LECȚIE', bold: true, size: 32 })],
            alignment: AlignmentType.CENTER,
            heading: HeadingLevel.HEADING_1,
          }),
          new Paragraph({ text: '' }),
          new Table({
            rows: headerRows,
            width: { size: 100, type: WidthType.PERCENTAGE },
          }),
          new Paragraph({ text: '' }),
          new Paragraph({
            children: [new TextRun({ text: 'Competențe specifice', bold: true, size: 24 })],
            heading: HeadingLevel.HEADING_2,
          }),
          ...content.competente_specifice.map(
            (c, i) => new Paragraph({ children: [new TextRun({ text: `${i + 1}. ${c}`, size: 20 })] })
          ),
          new Paragraph({ text: '' }),
          new Paragraph({
            children: [new TextRun({ text: 'Obiective operaționale', bold: true, size: 24 })],
            heading: HeadingLevel.HEADING_2,
          }),
          ...content.obiective_operationale.map(
            (o) => new Paragraph({ children: [new TextRun({ text: `${o.cod}: ${o.text}`, size: 20 })] })
          ),
          new Paragraph({ text: '' }),
          new Paragraph({
            children: [new TextRun({ text: 'Desfășurarea lecției', bold: true, size: 24 })],
            heading: HeadingLevel.HEADING_2,
          }),
          new Table({
            rows: [
              new TableRow({
                children: ['Etapa', 'Durata', 'Activitate profesor', 'Activitate elevi', 'Metode/Materiale'].map(
                  (h) =>
                    new TableCell({
                      children: [new Paragraph({ children: [new TextRun({ text: h, bold: true, size: 20 })] })],
                      shading: { type: ShadingType.CLEAR, color: 'auto', fill: accentColor },
                    })
                ),
              }),
              ...desfRows,
            ],
            width: { size: 100, type: WidthType.PERCENTAGE },
          }),
          new Paragraph({ text: '' }),
          new Paragraph({
            children: [
              new TextRun({
                text: `Profesor: ${userProfile.full_name || ''} | ${userProfile.school_name || ''} | ${new Date().toLocaleDateString('ro-RO')}`,
                size: 16,
                italics: true,
              }),
            ],
            alignment: AlignmentType.CENTER,
          }),
        ],
      },
    ],
  })

  return await Packer.toBuffer(doc)
}
