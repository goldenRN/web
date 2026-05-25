import Link from 'next/link';

export default function NewsSidebar({ recentPosts, categoryCounts }) {
  return (
    <aside className="space-y-8">
      <div className="rounded-[1.8rem] border border-[#d9e2fb] bg-white p-5 shadow-[0_18px_40px_rgba(61,79,170,0.08)]">
        <div className="flex items-center rounded-[1.1rem] bg-[#273476] px-5 py-4 text-white shadow-[0_14px_34px_rgba(39,52,118,0.22)]">
          <input
            type="text"
            placeholder="Search"
            className="w-full bg-transparent text-lg placeholder:text-white/75 focus:outline-none"
          />
          <i className="bi bi-search text-2xl"></i>
        </div>
      </div>

      <div className="rounded-[1.8rem] border border-[#d9e2fb] bg-white p-6 shadow-[0_18px_40px_rgba(61,79,170,0.08)]">
        <h3 className="font-display text-[3rem] font-bold leading-none tracking-tight text-[#273476]">Recent Posts</h3>
        <div className="mt-6 space-y-4">
          {recentPosts.map((post) => (
            <Link key={post.slug} href={`/news/${post.slug}`} className="flex gap-4 transition hover:opacity-85">
              <img src={post.listImage} alt={post.title} className="h-20 w-20 rounded-xl object-cover" />
              <div className="min-w-0">
                <div className="text-[13px] text-[#6ca8ff]">{post.dateLabel}</div>
                <div className="mt-1 leading-6 text-[#23242c]">{post.title}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <div className="rounded-[1.8rem] border border-[#d9e2fb] bg-white p-6 shadow-[0_18px_40px_rgba(61,79,170,0.08)]">
        <h3 className="font-display text-[3rem] font-bold leading-none tracking-tight text-[#273476]">Categories</h3>
        <div className="mt-6 space-y-4">
          {Object.entries(categoryCounts).map(([category, count]) => (
            <div key={category} className="flex items-center justify-between gap-3 rounded-[1rem] border border-transparent px-4 py-3 transition hover:border-[#d9e2fb] hover:bg-[#fbfcff]">
              <span className="text-[18px] text-[#2b2f3d]">{category}</span>
              <span className="inline-flex h-10 min-w-10 items-center justify-center rounded-full bg-[#6bb4ff] px-3 text-[18px] font-semibold text-white">{count}</span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
