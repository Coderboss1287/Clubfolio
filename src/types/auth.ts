export type BrandAccountType = 'corporate' | 'standard'

export interface BrandSession {
  kind: 'brand'
  role: 'brand'
  name: string
  designation: string
  roleTitle: string
  email: string
  companyName: string
  companyDomain: string
  accountType: BrandAccountType
  brandLink?: string
  verified: true
  loggedInAt: string
}

export interface ClubSession {
  kind: 'club'
  role: 'club'
  name: string
  email: string
  studentName: string
  collegeId?: string
  collegeName?: string
  college?: {
    id?: string
    name?: string
  }
  studentEmail: string
  verified: true
  loggedInAt: string
}
