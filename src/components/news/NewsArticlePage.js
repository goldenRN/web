import Link from 'next/link';
import NewsMetaRow from '@/components/news/NewsMetaRow';
import NewsSidebar from '@/components/news/NewsSidebar';

export default function NewsArticlePage({ post, recentPosts, categoryCounts, prevPost, nextPost }) {
  return (
    <div className="bg-white pb-24">
      <section className="relative overflow-hidden">
        <img src={post.heroImage} alt={post.title} className="h-[360px] w-full object-cover md:h-[420px]" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(245,248,255,0.82)_0%,rgba(245,248,255,0.68)_38%,rgba(245,248,255,0.55)_100%)]"></div>
        <div className="absolute left-0 top-0 h-full w-32 rounded-br-[10rem] bg-[#8fd1ff]/35"></div>
        <div className="absolute bottom-0 left-0 h-3 w-full bg-[#8dc8ff]"></div>
        <div className="absolute bottom-0 left-[22%] h-3 w-[34%] bg-[#273476]"></div>

        <div className="absolute inset-0 flex items-center">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="max-w-4xl">
              <div className="text-[21px] text-[#273476]">Home / News / {post.category}</div>
              <h1 className="mt-3 font-display text-[clamp(3.2rem,5vw,5.4rem)] font-bold leading-[0.95] tracking-tight text-[#273476]">
                {post.title}
              </h1>
              <div className="mt-4"><NewsMetaRow post={post} /></div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 pt-16 sm:px-6 xl:px-0">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,1fr)_410px]">
          <article>
            <img src={post.contentImage} alt={post.title} className="w-full object-cover" />
            <div className="mt-6"><NewsMetaRow post={post} compact /></div>
            <h2 className="mt-4 font-display text-[clamp(2.4rem,3.3vw,3.2rem)] font-bold leading-[1.08] tracking-tight text-[#273476]">
              {post.title}
            </h2>
            <p className="mt-6 text-justify text-[19px] leading-[1.8] text-[#2f3138] sm:text-[20px]">
              {post.intro}
            </p>
            <div className="mt-5 space-y-6 text-[18px] leading-[1.9] text-[#2f3138] sm:text-[19px]">
              {post.paragraphs.map((paragraph) => (
                <p key={paragraph} className="text-justify">
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="mt-12 flex flex-col gap-4 sm:flex-row sm:justify-between">
              <Link href={`/news/${prevPost.slug}`} className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#cdd9ff] px-8 py-3 text-[18px] font-semibold text-[#273476] transition hover:bg-[#b8caff]">
                <i className="bi bi-arrow-left"></i>
                Previous Article
              </Link>
              <Link href={`/news/${nextPost.slug}`} className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#cdd9ff] px-8 py-3 text-[18px] font-semibold text-[#273476] transition hover:bg-[#b8caff]">
                Next Article
                <i className="bi bi-arrow-right"></i>
              </Link>
            </div>
          </article>

          <NewsSidebar recentPosts={recentPosts} categoryCounts={categoryCounts} />
        </div>
      </section>
    </div>
  );
}
