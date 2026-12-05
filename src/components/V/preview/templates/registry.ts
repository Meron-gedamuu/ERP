import type * as React from 'react'
import PreviewBody from '../previewBody'
import PreviewFooterComponent from '../footerComponent'
import { DocumentPrintPdf } from '../documentPrintPdf'
import ModernMinimalistBody from './modern-minimalist/Body'
import ModernMinimalistFooter from './modern-minimalist/Footer'
import { ModernMinimalistPdf } from './modern-minimalist/Pdf'
import ClassicCorporateBody from './classic-corporate/Body'
import ClassicCorporateFooter from './classic-corporate/Footer'
import { ClassicCorporatePdf } from './classic-corporate/Pdf'
import ExecutiveBannerBody from './executive-banner/Body'
import ExecutiveBannerFooter from './executive-banner/Footer'
import { ExecutiveBannerPdf } from './executive-banner/Pdf'
import CompactDensityBody from './compact-density/Body'
import CompactDensityFooter from './compact-density/Footer'
import { CompactDensityPdf } from './compact-density/Pdf'
import type { DocumentPrintPdfProps, DocumentTemplateId, IFooterProps, IPreviewBodyProps } from './shared/types'

export interface DocumentTemplateEntry {
  id: DocumentTemplateId
  name: string
  description: string
  Body: React.ForwardRefExoticComponent<IPreviewBodyProps & React.RefAttributes<unknown>>
  Footer: React.ForwardRefExoticComponent<IFooterProps & React.RefAttributes<unknown>>
  Pdf: React.ComponentType<DocumentPrintPdfProps>
}

export const DOCUMENT_TEMPLATES: DocumentTemplateEntry[] = [
  {
    id: 'default',
    name: 'Editorial Accent (Default)',
    description: 'Signature left accent bar with soft tinted paper panels and classic structured tables.',
    Body: PreviewBody,
    Footer: PreviewFooterComponent,
    Pdf: DocumentPrintPdf,
  },
  {
    id: 'modern-minimalist',
    name: 'Modern Minimalist',
    description: 'Clean whitespace, thin hairlines, and refined typographic hierarchy with zero clutter.',
    Body: ModernMinimalistBody,
    Footer: ModernMinimalistFooter,
    Pdf: ModernMinimalistPdf,
  },
  {
    id: 'classic-corporate',
    name: 'Classic Corporate',
    description: 'Boxed header, full-width top accent bar, shaded panel headers, and striped grid table.',
    Body: ClassicCorporateBody,
    Footer: ClassicCorporateFooter,
    Pdf: ClassicCorporatePdf,
  },
  {
    id: 'executive-banner',
    name: 'Executive Banner',
    description: 'Full-bleed colored header block with high-contrast secondary accents and bold totals.',
    Body: ExecutiveBannerBody,
    Footer: ExecutiveBannerFooter,
    Pdf: ExecutiveBannerPdf,
  },
  {
    id: 'compact-density',
    name: 'Compact / High-Density',
    description: 'Ink-saving, tight-spacing layout optimized for long item lists and fast printing.',
    Body: CompactDensityBody,
    Footer: CompactDensityFooter,
    Pdf: CompactDensityPdf,
  },
]

const TEMPLATE_MAP: Record<string, DocumentTemplateEntry> = Object.fromEntries(
  DOCUMENT_TEMPLATES.map((entry) => [entry.id, entry]),
)

export function getDocumentTemplate(templateId?: string | null): DocumentTemplateEntry {
  if (templateId && TEMPLATE_MAP[templateId]) {
    return TEMPLATE_MAP[templateId]
  }
  return DOCUMENT_TEMPLATES[1]
}
