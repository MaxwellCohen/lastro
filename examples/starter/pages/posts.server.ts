// Supplies the list of posts to the page.
export const loader = () => ({ posts: [1, 2, 3].map((id) => ({ id: String(id), title: `Post ${id}` })) })
