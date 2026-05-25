import Link from 'next/link';
import { getNewsPosts } from '@/lib/content';

function getHomeBadge(post) {
  if (post.slug === 'internal-training') return '2026 оны 1 сар';
  if (post.slug === 'accreditation-renewed') return '2025';
  return '2026';
}

export default async function HomeNewsSection() {
  const featuredPosts = (await getNewsPosts()).slice(0, 4);

  return (
    <section className="bg-white px-4 py-16 sm:px-6 xl:px-0">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-4xl text-center">
          <div className="text-[13px] font-bold uppercase tracking-[0.34em] text-[#67a8ff]">
            Better Information, Better Health
          </div>
          <h2 className="mt-4 font-serif text-[clamp(2.4rem,4vw,4rem)] font-semibold tracking-tight text-[#273476]">
            News
          </h2>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          {featuredPosts.map((post) => (
            <Link
              key={post.slug}
              href={`/news/${post.slug}`}
              className="group flex overflow-hidden rounded-[1.4rem] border border-[#edf1ff] bg-white shadow-[0_14px_34px_rgba(61,79,170,0.08)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_46px_rgba(61,79,170,0.14)]"
            >
              <div className="w-[170px] shrink-0 overflow-hidden sm:w-[190px]">
                <img
                  src={post.listImage}
                  alt={post.title}
                  className="h-full min-h-[175px] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                />
              </div>

              <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
                <div className="text-[13px] font-medium leading-5 text-[#67a8ff]">
                  {post.dateLabel} | By {post.author}
                </div>

                <h3 className="mt-2.5 font-body text-[clamp(1.42rem,1.6vw,1.82rem)] font-medium leading-[1.2] tracking-tight text-[#222b4d] group-hover:text-[#273476]">
                  {post.title}
                </h3>

                <div className="mt-auto pt-3">
                  <div className="flex items-center gap-4 text-[14px] font-medium text-[#6e7de2]">
                    <span className="inline-flex items-center gap-2">
                      <i className="bi bi-eye text-[16px]"></i>
                      {post.views}
                    </span>
                    <span className="inline-flex items-center gap-2 text-[#ef6f8f]">
                      <i className="bi bi-heart text-[16px]"></i>
                      {post.likes}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
