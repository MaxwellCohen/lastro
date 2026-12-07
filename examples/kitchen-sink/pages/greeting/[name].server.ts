// Supplies the visitor's name and its length to the page.
export const loader = ({ params }: { params: { name: string } }) => ({
  name: params.name,
  count: params.name.length,
})
