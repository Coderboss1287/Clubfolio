import { useEffect } from 'react'

interface DocumentMetaOptions {
  title: string
  description: string
  themeColor: string
}

export function useDocumentMeta({
  title,
  description,
  themeColor,
}: DocumentMetaOptions): void {
  useEffect(() => {
    document.title = title

    const setMeta = (selector: string, content: string) => {
      const tag = document.querySelector<HTMLMetaElement>(selector)
      if (tag) {
        tag.setAttribute('content', content)
      }
    }

    setMeta('meta[name="description"]', description)
    setMeta('meta[name="theme-color"]', themeColor)
    setMeta('meta[property="og:title"]', title)
    setMeta('meta[property="og:description"]', description)
  }, [title, description, themeColor])
}
