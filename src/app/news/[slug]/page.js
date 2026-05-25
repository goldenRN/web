import { notFound } from 'next/navigation';
import NewsArticlePage from '@/components/news/NewsArticlePage';
import { getCategoryCounts, getNewsPost, getNewsPosts, getRecentPosts } from '@/lib/content';

export const dynamic = 'force-dynamic';

export async function generateStaticParams() {
  const posts = await getNewsPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }) {
  const resolved = await params;
  const post = await getNewsPost(resolved.slug);
  return {
    title: post ? `SOS Medica Mongolia | ${post.title}` : 'SOS Medica Mongolia | Мэдээ'
  };
}

export default async function NewsSlugPage({ params }) {
  const resolved = await params;
  const posts = await getNewsPosts();
  const post = posts.find((item) => item.slug === resolved.slug);
  if (!post) notFound();

  const recentPosts = await getRecentPosts(post.slug);
  const categoryCounts = await getCategoryCounts();
  const currentIndex = posts.findIndex((item) => item.slug === post.slug);
  const prevPost = posts[(currentIndex - 1 + posts.length) % posts.length];
  const nextPost = posts[(currentIndex + 1) % posts.length];

  return <NewsArticlePage post={post} recentPosts={recentPosts} categoryCounts={categoryCounts} prevPost={prevPost} nextPost={nextPost} />;
}
