import { notFound } from 'next/navigation';
import NewsArticlePage from '@/components/news/NewsArticlePage';
import { getCategoryCounts, getNewsPost, getNewsPosts, getRecentPosts } from '@/lib/content';

export const metadata = { title: 'SOS Medica Mongolia | Эмнэлгийн лаборатори итгэмжлэл' };
export const dynamic = 'force-dynamic';

export default async function LaboratoryAccreditationPage() {
  const post = await getNewsPost('laboratory-accreditation');
  const posts = await getNewsPosts();
  if (!post) notFound();

  const recentPosts = await getRecentPosts(post.slug);
  const categoryCounts = await getCategoryCounts();
  const currentIndex = posts.findIndex((item) => item.slug === post.slug);
  const prevPost = posts[(currentIndex - 1 + posts.length) % posts.length];
  const nextPost = posts[(currentIndex + 1) % posts.length];

  return <NewsArticlePage post={post} recentPosts={recentPosts} categoryCounts={categoryCounts} prevPost={prevPost} nextPost={nextPost} />;
}
