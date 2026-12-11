export interface BrandSession {
  kind: 'brand'
  name: string
  designation: string
  email: string
  companyName: string
  companyDomain: string
  verified: true
  loggedInAt: string
}

export interface ClubSession {
  kind: 'club'
  studentName: string
  collegeId: string
  collegeName: string
  studentEmail: string
  verified: true
  loggedInAt: string
}
