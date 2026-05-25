export default function NewsMetaRow({ post, compact = false }) {
  const size = compact ? 'text-[14px]' : 'text-[15px]';

  return (
    <div className={`flex flex-wrap items-center gap-x-5 gap-y-2 ${size} text-[#4667d4]`}>
      <span className="inline-flex items-center gap-2">
        <i className="bi bi-calendar-event text-[1.15rem]"></i>
        {post.dateLabel}
      </span>
      <span className="inline-flex items-center gap-2">
        <i className="bi bi-person text-[1.15rem]"></i>
        {post.author}
      </span>
      <span className="inline-flex items-center gap-2 text-[#4a66d9]">
        <i className="bi bi-eye text-[1.05rem]"></i>
        {post.views}
      </span>
      <span className="inline-flex items-center gap-2 text-[#f05a7c]">
        <i className="bi bi-heart text-[1.05rem]"></i>
        {post.likes}
      </span>
    </div>
  );
}
