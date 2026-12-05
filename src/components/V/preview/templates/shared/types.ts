import type * as React from 'react'

export type DocumentTemplateId =
  | 'default'
  | 'modern-minimalist'
  | 'classic-corporate'
  | 'executive-banner'
  | 'compact-density'

export interface IPreviewBodyProps {
  printValues: 'None' | 'UnitAmountOnly' | 'SubtotalOnly'
  documentAttachment: any
  companyInfo: any
  isFromPreparation: boolean
  showGrandTotalInfo?: boolean
  hideVatColumn?: boolean
  dId?: string
  category: any[]
  categoryInputValue: string
  setCategoryInputValue: React.Dispatch<React.SetStateAction<string>>
  setCategory: React.Dispatch<React.SetStateAction<any[]>>
  type: 'L' | 'NL'
  hasReferenceColumn?: boolean
  shipmentGroupedLineitemDisplay?: boolean
  showAncestorReference?: boolean
  enableLineitemRemoval?: boolean
  showItemCodeInsteadOfName?: boolean
  showOnlyGrandTotal?: boolean
  targetCharacterToHideItemSpecification?: string
  hideItemSpecification?: boolean
  printArticleCode?: boolean
  totalItems?: number
}

export interface IFooterProps {
  activity_data: any[]
  documentDef: string
  showStamp?: boolean
}

export interface DocumentPrintPdfProps {
  documentAttachment: any
  companyInfo: any
  brandingDetails?: any
  printValues: 'None' | 'UnitAmountOnly' | 'SubtotalOnly'
  hideVatColumn?: boolean
  printArticleCode?: boolean
  showItemCodeInsteadOfName?: boolean
  showOnlyGrandTotal?: boolean
  hideItemSpecification?: boolean
  targetCharacterToHideItemSpecification?: string
  isEmbasku?: boolean
  isEmbaskuDomain?: boolean
  type: 'L' | 'NL'
  categoryCodes?: string[]
  showTotalNumberOfItems?: boolean
  paperSize?: string
  logoSrc?: string
  headerImageSrc?: string
  stampSrc?: string
  footerImageSrc?: string
  documentStates?: any[]
  showStamp?: boolean
}
