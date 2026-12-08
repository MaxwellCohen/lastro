// Supplies the id of one post to the page.
export const loader = ({ params }: { params: { id: string } }) => ({ id: params.id })
