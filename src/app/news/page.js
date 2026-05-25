import Link from 'next/link';
import NewsSidebar from '@/components/news/NewsSidebar';
import { getCategoryCounts, getNewsPosts, getRecentPosts } from '@/lib/content';

export const metadata = { title: 'SOS Medica Mongolia | Мэдээ' };
export const dynamic = 'force-dynamic';

function NewsPreviewCard({ post }) {
  return (
    <article className="space-y-6 border-b border-[#e5ebff] pb-12 last:border-b-0 last:pb-0">
      <img src={post.listImage} alt={post.title} className="w-full rounded-[0.6rem] object-cover" />
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[15px] text-[#4667d4]">
        <span className="inline-flex items-center gap-2">
          <i className="bi bi-calendar-event text-[1.1rem]"></i>
          {post.dateLabel}
        </span>
        <span className="inline-flex items-center gap-2">
          <i className="bi bi-person text-[1.1rem]"></i>
          By {post.author}
        </span>
        <span className="inline-flex items-center gap-2 text-[#4a66d9]">
          <i className="bi bi-eye text-[1.02rem]"></i>
          {post.views}
        </span>
        <span className="inline-flex items-center gap-2 text-[#f05a7c]">
          <i className="bi bi-heart text-[1.02rem]"></i>
          {post.likes}
        </span>
      </div>
      <h2 className="font-display text-[clamp(2.9rem,4vw,4.45rem)] font-bold leading-[0.98] tracking-tight text-[#273476]">{post.title}</h2>
      <p className="max-w-4xl text-[21px] leading-[1.55] text-[#2f3138]">{post.intro}</p>
      <Link href={`/news/${post.slug}`} className="inline-flex items-center gap-3 rounded-full bg-[#cdd9ff] px-8 py-4 text-[20px] font-semibold text-[#273476] transition hover:bg-[#b8caff]">
        Read More
        <i className="bi bi-arrow-right"></i>
      </Link>
    </article>
  );
}

export default async function NewsPage() {
  const posts = await getNewsPosts();
  const recentPosts = await getRecentPosts(posts[0]?.slug);
  const categoryCounts = await getCategoryCounts();

  return (
    <div className="bg-white pb-24">
      <section className="relative overflow-hidden">
        <img src="/img/ss.png" alt="Blog Posts" className="h-[220px] w-full object-cover object-center md:h-[280px]" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(245,248,255,0.78)_0%,rgba(245,248,255,0.62)_38%,rgba(245,248,255,0.45)_100%)]"></div>
        <div className="absolute left-0 top-0 h-full w-36 rounded-br-[10rem] bg-[#8fd1ff]/35"></div>
        <div className="absolute bottom-0 left-0 h-3 w-full bg-[#8dc8ff]"></div>
        <div className="absolute bottom-0 left-[22%] h-3 w-[34%] bg-[#273476]"></div>

        <div className="absolute inset-0 flex items-center">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="max-w-4xl">
              <div className="text-[21px] text-[#273476]">Home / News</div>
              <h1 className="mt-3 font-display text-[clamp(3.5rem,5vw,5.6rem)] font-bold leading-[0.95] tracking-tight text-[#273476]">Blog Posts</h1>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 pt-16 sm:px-6 xl:px-0">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,1fr)_410px]">
          <div className="space-y-14">
            {posts.map((post) => (
              <NewsPreviewCard key={post.slug} post={post} />
            ))}
          </div>
          <NewsSidebar recentPosts={recentPosts} categoryCounts={categoryCounts} />
        </div>
      </section>
    </div>
  );
}
