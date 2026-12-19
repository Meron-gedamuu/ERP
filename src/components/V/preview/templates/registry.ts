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

export function resolveDocumentTemplateIndex(templateValue?: string | number | null): number {
  if (templateValue === undefined || templateValue === null) {
    return -1
  }
  const normalized = String(templateValue).trim()
  if (!normalized) {
    return -1
  }
  const byIdIndex = DOCUMENT_TEMPLATES.findIndex((entry) => entry.id === normalized)
  if (byIdIndex >= 0) {
    return byIdIndex
  }
  if (/^\d+$/.test(normalized)) {
    const numericIndex = Number(normalized)
    if (numericIndex >= 0 && numericIndex < DOCUMENT_TEMPLATES.length) {
      return numericIndex
    }
  }
  return -1
}

export function getDocumentTemplate(templateId?: string | null): DocumentTemplateEntry {
  const index = resolveDocumentTemplateIndex(templateId)
  if (index >= 0) {
    return DOCUMENT_TEMPLATES[index]
  }
  return DOCUMENT_TEMPLATES[2]
}

export function extractVoucherDefaultTemplate(
  configs: unknown,
  expectedReference?: string | number | null,
): string | undefined {
  if (!configs) return undefined
  const list = Array.isArray(configs) ? configs : [configs]
  const normalizedRef = expectedReference !== undefined && expectedReference !== null
    ? String(expectedReference).trim()
    : ''

  const matched = list.find((conf: any) => {
    const attr = String(conf?.attribute ?? conf?.attributeDefinition ?? '').trim().toLowerCase()
    if (attr !== 'default_template') return false
    const ref = conf?.reference !== undefined && conf?.reference !== null ? String(conf.reference).trim() : ''
    if (normalizedRef && ref && ref !== normalizedRef) return false
    return true
  })

  const rawValue = (matched as any)?.currentValue
  if (rawValue === undefined || rawValue === null) return undefined
  const trimmed = String(rawValue).trim()
  return trimmed || undefined
}

export function resolveDocumentTemplate(
  assignedTemplate?: string | number | null,
): DocumentTemplateEntry {
  const assignedIndex = resolveDocumentTemplateIndex(assignedTemplate)
  if (assignedIndex >= 0) {
    return DOCUMENT_TEMPLATES[assignedIndex]
  }
  return getDocumentTemplate()
}
