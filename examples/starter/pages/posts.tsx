import { ___ChainComponent } from '@maxwellcohen/lastro/router'

export default function ___PostsComponent({ posts }: { posts: { id: string; title: string }[] }) {
  return (
    <main>
      <h1>Posts</h1>
      <ul>
        {posts.map((post) => (
          <li key={post.id}>
            <___ChainComponent href={`/posts/${post.id}`}>{post.title}</___ChainComponent>
          </li>
        ))}
      </ul>
    </main>
  )
}
