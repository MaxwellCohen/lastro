import { PAGES } from '../../data/pages'

// A static export cannot ask a server which pages exist, so the build asks this list instead.
export const paths = PAGES.map((p) => ({ section: p.section, slug: p.slug }))
