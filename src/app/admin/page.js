import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  getManagedRouteContents,
  getNewsPosts,
  getSiteContent,
  replaceNewsPosts,
  replaceServiceItems,
  updateBranch,
  updateManagedRouteContent,
  updateQuickContact,
  updateSiteSection
} from '@/lib/content';
import { saveUploadedFile } from '@/lib/uploads';
import CopyButton from '@/components/admin/CopyButton';
import HomeHeroSlidesTableEditor from '@/components/admin/HomeHeroSlidesTableEditor';
import NewsPostsTableEditor from '@/components/admin/NewsPostsTableEditor';
import RichTextEditor from '@/components/admin/RichTextEditor';
import ServiceItemsTableEditor from '@/components/admin/ServiceItemsTableEditor';
import { isAdminAuthenticated, loginAdmin, logoutAdmin, requireAdminSession } from '@/lib/adminAuth';

export const metadata = {
  title: 'SOS Medica Mongolia | Admin CMS'
};

export const dynamic = 'force-dynamic';

const routeLabels = {
  about: 'Бидний тухай',
  services: 'Үйлчилгээ overview',
  membership: 'Гишүүнчлэл',
  careers: 'Ажлын байр'
};

const adminNavGroups = [
  {
    title: 'Нүүр',
    items: [
      ['home-banner', 'Banner'],
      ['home-panels', '3 Panel']
    ]
  },
  {
    title: 'Хуудаснууд',
    items: [
      ['page-about', 'Бидний тухай'],
      ['page-services', 'Үйлчилгээ'],
      ['page-membership', 'Гишүүнчлэл'],
      ['page-careers', 'Ажлын байр'],
      ['contact-intro', 'Холбоо барих']
    ]
  },
  {
    title: 'Сайт',
    items: [
      ['header', 'Header'],
      ['footer', 'Footer'],
      ['branches', 'Салбарууд'],
      ['quick-contacts', 'Quick contact'],
      ['news', 'Мэдээ'],
      ['media-upload', 'Media']
    ]
  }
];

const sectionLabels = {
  'home-banner': 'Нүүр > Banner',
  'home-panels': 'Нүүр > 3 Panel',
  'page-about': 'Хуудас > Бидний тухай',
  'page-services': 'Хуудас > Үйлчилгээ',
  'page-membership': 'Хуудас > Гишүүнчлэл',
  'page-careers': 'Хуудас > Ажлын байр',
  'contact-intro': 'Холбоо барих',
  header: 'Header',
  footer: 'Footer',
  branches: 'Салбарууд',
  'quick-contacts': 'Quick contact',
  news: 'Мэдээ',
  'media-upload': 'Media Upload'
};

async function resolveUploadedPath(formData, fieldName, prefix, fallback = '') {
  const file = formData.get(fieldName);
  if (file && typeof file === 'object' && 'size' in file && file.size > 0) {
    const uploadedPath = await saveUploadedFile(file, prefix);
    if (uploadedPath) return uploadedPath;
  }
  return fallback;
}

async function saveHeader(formData) {
  'use server';
  await requireAdminSession();

  await updateSiteSection('header', {
    email: String(formData.get('email') || '').trim(),
    phones: [
      String(formData.get('phonePrimary') || '').trim(),
      String(formData.get('phoneSecondary') || '').trim()
    ]
  });

  redirect('/admin?section=header&saved=header');
}

async function saveFooter(formData) {
  'use server';
  await requireAdminSession();

  await updateSiteSection('footer', {
    description: String(formData.get('description') || '').trim(),
    tagline: String(formData.get('tagline') || '').trim()
  });

  redirect('/admin?section=footer&saved=footer');
}

async function saveContactPage(formData) {
  'use server';
  await requireAdminSession();

  await updateSiteSection('contactPage', {
    eyebrow: String(formData.get('eyebrow') || '').trim(),
    title: String(formData.get('title') || '').trim(),
    description: String(formData.get('description') || '').trim()
  });

  redirect('/admin?section=contact-intro&saved=contact');
}

async function saveHomePage(formData) {
  'use server';
  await requireAdminSession();

  const currentHomePage = await getSiteContent();
  const previousHomePage = currentHomePage.homePage || { heroSlides: [], featurePanels: [] };
  const slidesJson = String(formData.get('slidesJson') || '[]');
  let heroSlides = [];

  try {
    heroSlides = JSON.parse(slidesJson)
      .map((slide) => ({
        kicker: String(slide?.kicker || '').trim(),
        title: String(slide?.title || '').trim(),
        lead: String(slide?.lead || '').trim(),
        support: String(slide?.support || '').trim(),
        image: String(slide?.image || '').trim()
      }))
      .filter((slide) => slide.title || slide.lead || slide.support || slide.image);
  } catch {
    heroSlides = previousHomePage.heroSlides || [];
  }

  const featurePanels = [0, 1, 2].map((index) => {
    const previousPanel = previousHomePage.featurePanels?.[index] || {};
    const hours = String(formData.get(`panel-${index}-hours`) || '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [label, value] = line.split('|').map((item) => item.trim());
        return { label: label || '', value: value || '' };
      })
      .filter((item) => item.label && item.value);

    return {
      title: String(formData.get(`panel-${index}-title`) || '').trim(),
      body: String(formData.get(`panel-${index}-body`) || '').trim(),
      icon: String(formData.get(`panel-${index}-icon`) || '').trim(),
      linkHref: String(formData.get(`panel-${index}-linkHref`) || '').trim(),
      linkLabel: String(formData.get(`panel-${index}-linkLabel`) || '').trim(),
      tone: String(formData.get(`panel-${index}-tone`) || '').trim(),
      hours: hours.length ? hours : previousPanel.hours || []
    };
  });

  await updateSiteSection('homePage', {
    heroSlides,
    featurePanels
  });

  const destination = String(formData.get('redirectSection') || 'home-banner').trim() || 'home-banner';
  redirect(`/admin?section=${destination}&saved=home`);
}

async function saveRouteContent(formData) {
  'use server';
  await requireAdminSession();

  const key = String(formData.get('key') || '').trim();
  await updateManagedRouteContent(key, String(formData.get('html') || ''));

  redirect(`/admin?section=page-${key}&saved=route-content`);
}

async function saveServiceItemsAction(formData) {
  'use server';
  await requireAdminSession();

  const servicesJson = String(formData.get('servicesJson') || '[]');
  let items = [];

  try {
    items = JSON.parse(servicesJson);
  } catch {
    items = [];
  }

  await replaceServiceItems(items);
  redirect('/admin?section=page-services&saved=services');
}

async function saveBranchAction(formData) {
  'use server';
  await requireAdminSession();

  const currentImage = String(formData.get('image') || '').trim();
  const imagePath = await resolveUploadedPath(
    formData,
    'imageFile',
    `branch-${String(formData.get('slug') || 'branch')}`,
    currentImage
  );

  await updateBranch({
    slug: String(formData.get('slug') || '').trim(),
    title: String(formData.get('title') || '').trim(),
    label: String(formData.get('label') || '').trim(),
    image: imagePath,
    address: String(formData.get('address') || '').trim(),
    hours: String(formData.get('hours') || '').trim(),
    phone: String(formData.get('phone') || '').trim(),
    email: String(formData.get('email') || '').trim(),
    mapQuery: String(formData.get('mapQuery') || '').trim(),
    blurb: String(formData.get('blurb') || '').trim()
  });

  redirect('/admin?section=branches&saved=branch');
}

async function saveQuickContact(formData) {
  'use server';
  await requireAdminSession();

  const lines = String(formData.get('lines') || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  await updateQuickContact({
    id: Number(formData.get('id')),
    title: String(formData.get('title') || '').trim(),
    icon: String(formData.get('icon') || '').trim(),
    lines
  });

  redirect('/admin?section=quick-contacts&saved=quick-contact');
}

async function saveNewsPostsAction(formData) {
  'use server';
  await requireAdminSession();

  const postsJson = String(formData.get('newsPostsJson') || '[]');
  let items = [];

  try {
    items = JSON.parse(postsJson);
  } catch {
    items = [];
  }

  await replaceNewsPosts(items);
  redirect('/admin?section=news&saved=news');
}

async function uploadAsset(formData) {
  'use server';
  await requireAdminSession();

  const prefix = String(formData.get('prefix') || 'asset').trim() || 'asset';
  const file = formData.get('file');
  const uploadedPath = await saveUploadedFile(file, prefix);

  if (!uploadedPath) {
    redirect('/admin?section=media-upload&uploadError=1');
  }

  redirect(`/admin?section=media-upload&uploaded=${encodeURIComponent(uploadedPath)}`);
}

async function authenticateAdmin(formData) {
  'use server';

  const username = String(formData.get('username') || '').trim();
  const password = String(formData.get('password') || '');
  const ok = await loginAdmin(username, password);

  redirect(ok ? '/admin?login=success' : '/admin?login=error');
}

async function signOutAdmin() {
  'use server';

  await logoutAdmin();
  redirect('/admin?logout=1');
}

function Field({ label, name, defaultValue, textarea = false, rows = 5, className = '', type = 'text' }) {
  const baseClass = 'mt-1.5 w-full rounded-[1.1rem] border border-slate-200 bg-white px-3.5 py-2.5 text-[14px] text-slate-800 shadow-sm outline-none transition focus:border-[#3d4faa] focus:ring-4 focus:ring-[#dbe4ff]';

  return (
    <label className={`block ${className}`}>
      <span className="text-sm font-semibold text-slate-600">{label}</span>
      {textarea ? (
        <textarea name={name} defaultValue={defaultValue} rows={rows} className={`${baseClass} min-h-[120px] resize-y`} />
      ) : (
        <input type={type} name={name} defaultValue={defaultValue} className={baseClass} />
      )}
    </label>
  );
}

function FileField({ label, name, help }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-slate-600">{label}</span>
      <input type="file" name={name} accept="image/*" className="mt-1.5 block w-full rounded-[1.1rem] border border-dashed border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-600 file:mr-4 file:rounded-full file:border-0 file:bg-[#edf2ff] file:px-3.5 file:py-1.5 file:font-semibold file:text-[#3346a0] hover:border-[#b9c9ff]" />
      {help ? <p className="mt-2 text-xs leading-6 text-slate-500">{help}</p> : null}
    </label>
  );
}

function SaveButton({ label = 'Хадгалах' }) {
  return (
    <button type="submit" className="inline-flex items-center justify-center rounded-full bg-[#273476] px-4.5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1d285f]">
      {label}
    </button>
  );
}

function SectionCard({ id, title, description, children, hideHeader = false }) {
  return (
    <section id={id} className="rounded-[1.6rem] border border-[#e6edff] bg-white p-5 shadow-[0_14px_34px_rgba(32,48,108,0.08)] sm:p-6">
      {!hideHeader ? (
        <div className="mb-5">
          <h2 className="font-display text-[1.8rem] font-bold tracking-tight text-[#273476]">{title}</h2>
          {description ? <p className="mt-1.5 text-[14px] leading-6 text-slate-600">{description}</p> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}

function FlashMessage({ kind, message }) {
  const tone = kind === 'error'
    ? 'border-red-200 bg-red-50 text-red-700'
    : 'border-emerald-200 bg-emerald-50 text-emerald-700';

  return (
    <div className={`rounded-2xl border px-4 py-3 text-sm font-medium ${tone}`}>
      {message}
    </div>
  );
}

function ImagePreview({ path, alt }) {
  if (!path) return null;

  return (
    <div className="rounded-[1rem] border border-[#dbe4ff] bg-white p-2.5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7a8fdc]">Current image</div>
          <div className="mt-1 break-all text-sm text-slate-600">{path}</div>
        </div>
        <CopyButton value={path} />
      </div>
      <img src={path} alt={alt} className="mt-2.5 h-32 w-full rounded-[1rem] object-cover" />
    </div>
  );
}

function AdminSidebar({ currentSection = 'home-banner' }) {
  return (
    <aside className="lg:sticky lg:top-4 lg:self-start">
      <div className="rounded-[1.6rem] border border-[#dfe8ff] bg-white p-4 shadow-[0_14px_34px_rgba(32,48,108,0.08)]">
        <div className="mb-4 border-b border-slate-100 pb-3">
          <div className="font-display text-[1.85rem] font-bold leading-tight text-[#273476]">Удирдлагын систем</div>
        </div>

        <div className="space-y-4">
          {adminNavGroups.map((group) => (
            <div key={group.title}>
              <div className="px-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">{group.title}</div>
              <div className="mt-1.5 space-y-0.5">
                {group.items.map(([section, label]) => {
                  const active = currentSection === section;
                  return (
                    <Link
                      key={`${group.title}-${section}`}
                      href={`/admin?section=${section}`}
                      className={[
                        'flex items-center rounded-[1rem] px-3 py-2.5 text-sm font-semibold transition',
                        active ? 'bg-[#edf2ff] text-[#3346a0]' : 'text-slate-600 hover:bg-[#f5f8ff] hover:text-[#3346a0]'
                      ].join(' ')}
                    >
                      {label}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}

export default async function AdminPage({ searchParams }) {
  const params = (await searchParams) || {};
  const authenticated = await isAdminAuthenticated();

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#f6f8ff] px-4 py-12 sm:px-6 xl:px-0">
        <div className="mx-auto max-w-xl space-y-6">
          <div className="rounded-[2rem] bg-[linear-gradient(135deg,#273476_0%,#445fd0_100%)] px-6 py-8 text-white shadow-[0_24px_70px_rgba(39,52,118,0.28)] sm:px-8">
            <div className="inline-flex rounded-full bg-white/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/90">
              Private CMS
            </div>
            <h1 className="mt-4 font-display text-[clamp(2.3rem,4vw,4rem)] font-bold tracking-tight">Admin Login</h1>
            <p className="mt-3 text-[16px] leading-8 text-white/85">
              CMS рүү орохын тулд username, password-оо оруулна уу.
            </p>
          </div>

          {params.login === 'error' ? <FlashMessage kind="error" message="Нэвтрэх мэдээлэл буруу байна." /> : null}
          {params.login === 'expired' ? <FlashMessage kind="error" message="Session хугацаа дууссан тул дахин нэвтэрнэ үү." /> : null}
          {params.logout ? <FlashMessage kind="success" message="Admin session дууслаа." /> : null}

          <SectionCard id="login" title="Нэвтрэх" description="Default credential ашиглаж байгаа бол дараа нь env-ээр сольж болно.">
            <form action={authenticateAdmin} className="space-y-4">
              <Field label="Username" name="username" defaultValue="" />
              <Field label="Password" name="password" defaultValue="" type="password" />
              <SaveButton label="Нэвтрэх" />
            </form>
          </SectionCard>
        </div>
      </div>
    );
  }

  const currentSection = String(params.section || 'home-banner');
  const site = await getSiteContent();
  const posts = await getNewsPosts();
  const routeContents = await getManagedRouteContents();
  const routeContentMap = Object.fromEntries(routeContents.map((item) => [item.key, item.html]));

  let activeSection = null;

  switch (currentSection) {
    case 'media-upload':
      activeSection = (
        <SectionCard id="media-upload" title="Зураг upload / Media Upload" description="Энэ хэсэг нь нүүрний banner зураг, салбарын зураг, мэдээний зураг болон page content дотор ашиглах зурагнуудыг системд оруулахад хэрэглэгдэнэ.">
          <form action={uploadAsset} className="grid gap-4 lg:grid-cols-[220px_minmax(0,1fr)_auto]">
            <Field label="Prefix" name="prefix" defaultValue="cms-image" />
            <FileField label="Зураг сонгох" name="file" help="Upload хийсний дараа /uploads/... зам гарч ирнэ." />
            <div className="flex items-end">
              <SaveButton label="Upload" />
            </div>
          </form>
          {params.uploaded ? (
            <div className="mt-5 rounded-[1.4rem] border border-[#dbe4ff] bg-[#f8fbff] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7a8fdc]">Uploaded path</div>
                  <div className="mt-1 break-all text-sm text-slate-700">{params.uploaded}</div>
                </div>
                <CopyButton value={params.uploaded} label="Copy path" />
              </div>
              <img src={params.uploaded} alt="Uploaded preview" className="mt-4 h-52 w-full rounded-[1.3rem] object-cover" />
            </div>
          ) : null}
        </SectionCard>
      );
      break;

    case 'header':
      activeSection = (
        <SectionCard id="header" title="Header" description="Topbar дээр харагдах email болон 2 утасны дугаарыг удирдана.">
          <form action={saveHeader} className="space-y-4">
            <Field label="Email" name="email" defaultValue={site.header?.email} />
            <Field label="Үндсэн утас" name="phonePrimary" defaultValue={site.header?.phones?.[0]} />
            <Field label="Хоёр дахь утас" name="phoneSecondary" defaultValue={site.header?.phones?.[1]} />
            <SaveButton />
          </form>
        </SectionCard>
      );
      break;

    case 'footer':
      activeSection = (
        <SectionCard id="footer" title="Footer" description="Footer-ийн үндсэн тайлбар болон доод tagline-г шинэчилнэ.">
          <form action={saveFooter} className="space-y-4">
            <Field label="Description" name="description" defaultValue={site.footer?.description} textarea />
            <Field label="Tagline" name="tagline" defaultValue={site.footer?.tagline} />
            <SaveButton />
          </form>
        </SectionCard>
      );
      break;

    case 'contact-intro':
      activeSection = (
        <SectionCard id="contact-intro" title="Contact Page Intro" description="Холбоо барих хуудасны hero доорх танилцуулга хэсэг.">
          <form action={saveContactPage} className="grid gap-4 lg:grid-cols-3">
            <Field label="Eyebrow" name="eyebrow" defaultValue={site.contactPage?.eyebrow} />
            <Field label="Title" name="title" defaultValue={site.contactPage?.title} />
            <div className="lg:col-span-3">
              <Field label="Description" name="description" defaultValue={site.contactPage?.description} textarea />
            </div>
            <SaveButton />
          </form>
        </SectionCard>
      );
      break;

    case 'home-panels':
      activeSection = (
        <SectionCard id="home-panels" title="Нүүр > 3 Panel" description="Banner-ийн доорх 3 panel-ийн мэдээллийг эндээс шинэчилнэ.">
          <form action={saveHomePage} className="space-y-8">
            <input type="hidden" name="slidesJson" value={JSON.stringify(site.homePage?.heroSlides || [])} />
            <input type="hidden" name="redirectSection" value="home-panels" />
            <div className="space-y-6">
              {(site.homePage?.featurePanels || []).map((panel, index) => (
                <div key={`panel-${index}`} className="rounded-[1.25rem] border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
                  <div className="mb-4">
                    <h3 className="font-display text-[1.5rem] font-bold text-[#273476]">Panel {index + 1}</h3>
                    <p className="text-[13px] text-slate-500">Banner-ийн доорх мэдээллийн panel</p>
                  </div>
                  <div className="grid gap-4 lg:grid-cols-2">
                    <Field label="Title" name={`panel-${index}-title`} defaultValue={panel.title} />
                    <Field label="Icon class" name={`panel-${index}-icon`} defaultValue={panel.icon} />
                    <Field label="Tone" name={`panel-${index}-tone`} defaultValue={panel.tone} />
                    <Field label="Link href" name={`panel-${index}-linkHref`} defaultValue={panel.linkHref} />
                    <Field label="Link label" name={`panel-${index}-linkLabel`} defaultValue={panel.linkLabel} />
                    <div className="lg:col-span-2">
                      <Field label="Body" name={`panel-${index}-body`} defaultValue={panel.body} textarea />
                    </div>
                    <div className="lg:col-span-2">
                      <Field label="Hours list (нэг мөр = Label | Value)" name={`panel-${index}-hours`} defaultValue={(panel.hours || []).map((item) => `${item.label} | ${item.value}`).join('\n')} textarea />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <SaveButton label="3 Panel хадгалах" />
          </form>
        </SectionCard>
      );
      break;

    case 'page-services':
      activeSection = (
        <SectionCard id="legacy-services" title="Үйлчилгээ" description="Үйлчилгээний overview card-уудыг banner шиг хүснэгтээр удирдана. Гарчиг, icon, товч тайлбар, дэлгэрэнгүй мэдээлэл эндээс шинэчлэгдэнэ.">
          <form action={saveServiceItemsAction} className="space-y-8">
            <ServiceItemsTableEditor items={site.services || []} />
            <SaveButton label="Үйлчилгээ хадгалах" />
          </form>
        </SectionCard>
      );
      break;

    case 'page-about':
    case 'page-membership':
    case 'page-careers': {
      const routeKey = currentSection.replace('page-', '');
      activeSection = (
        <SectionCard id={`legacy-${routeKey}`} title={routeLabels[routeKey] || routeKey} description="Энэ хуудасны body content-ийг эндээс шинэчилнэ. Зураг хэрэгтэй бол Media Upload-оос зам авч ашиглаарай.">
          <form action={saveRouteContent} className="space-y-6">
            <input type="hidden" name="key" value={routeKey} />
            <RichTextEditor label="HTML Content" name="html" defaultValue={routeContentMap[routeKey] || ''} />
            <SaveButton label="Body хадгалах" />
          </form>
        </SectionCard>
      );
      break;
    }

    case 'branches':
      activeSection = (
        <SectionCard id="branches" title="Салбарууд" description="Зураг, хаяг, газрын зургийн query, танилцуулга зэргийг салбар тус бүрээр засна.">
          <div className="space-y-6">
            {site.branches.map((branch) => (
              <form key={branch.slug} action={saveBranchAction} className="rounded-[1.25rem] border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
                <input type="hidden" name="slug" value={branch.slug} />
                <div className="mb-4 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="font-display text-[1.5rem] font-bold text-[#273476]">{branch.title}</h3>
                    <p className="text-[13px] text-slate-500">Slug: {branch.slug}</p>
                  </div>
                  <SaveButton label="Салбар хадгалах" />
                </div>
                <div className="grid gap-4 lg:grid-cols-2">
                  <Field label="Гарчиг" name="title" defaultValue={branch.title} />
                  <Field label="Label" name="label" defaultValue={branch.label} />
                  <Field label="Зургийн зам" name="image" defaultValue={branch.image} />
                  <FileField label="Шинэ зураг upload" name="imageFile" help="Зураг сонговол дээрх path автоматаар шинэчлэгдэнэ." />
                  <div className="lg:col-span-2">
                    <ImagePreview path={branch.image} alt={branch.title} />
                  </div>
                  <Field label="Map Query" name="mapQuery" defaultValue={branch.mapQuery} />
                  <Field label="Цагийн хуваарь" name="hours" defaultValue={branch.hours} />
                  <Field label="Утас" name="phone" defaultValue={branch.phone} />
                  <Field label="Email" name="email" defaultValue={branch.email} />
                  <Field label="Хаяг" name="address" defaultValue={branch.address} textarea />
                  <div className="lg:col-span-2">
                    <Field label="Танилцуулга" name="blurb" defaultValue={branch.blurb} textarea />
                  </div>
                </div>
              </form>
            ))}
          </div>
        </SectionCard>
      );
      break;

    case 'quick-contacts':
      activeSection = (
        <SectionCard id="quick-contacts" title="Quick Contacts" description="Contact page-ийн доод жижиг мэдээллийн card-ууд.">
          <div className="grid gap-6 lg:grid-cols-3">
            {site.quickContacts.map((item) => (
              <form key={item.id} action={saveQuickContact} className="rounded-[1.6rem] border border-slate-200 bg-slate-50/70 p-5">
                <input type="hidden" name="id" value={item.id} />
                <div className="space-y-4">
                  <Field label="Title" name="title" defaultValue={item.title} />
                  <Field label="Bootstrap Icon" name="icon" defaultValue={item.icon} />
                  <Field label="Lines (1 мөр = 1 line)" name="lines" defaultValue={item.lines.join('\n')} textarea />
                  <SaveButton label="Card хадгалах" />
                </div>
              </form>
            ))}
          </div>
        </SectionCard>
      );
      break;

    case 'news':
      activeSection = (
        <SectionCard id="news" title="Мэдээ" description="Мэдээний жагсаалт болон detail page дээр харагдах агуулгыг эндээс удирдана." hideHeader>
          <form action={saveNewsPostsAction} className="space-y-8">
            <NewsPostsTableEditor posts={posts} />
            <SaveButton label="Мэдээнүүд хадгалах" />
          </form>
        </SectionCard>
      );
      break;

    case 'home-banner':
    default:
      activeSection = (
        <SectionCard id="home-page" title="Нүүр > Banner" description="Нүүрний hero banner-уудыг хүснэгтээр удирдана.">
          <form action={saveHomePage} className="space-y-8">
            <input type="hidden" name="redirectSection" value="home-banner" />
            <HomeHeroSlidesTableEditor slides={site.homePage?.heroSlides || []} />
            {(site.homePage?.featurePanels || []).map((panel, index) => (
              <div key={`hidden-panel-${index}`} className="hidden">
                <input type="hidden" name={`panel-${index}-title`} value={panel.title || ''} readOnly />
                <input type="hidden" name={`panel-${index}-icon`} value={panel.icon || ''} readOnly />
                <input type="hidden" name={`panel-${index}-tone`} value={panel.tone || ''} readOnly />
                <input type="hidden" name={`panel-${index}-linkHref`} value={panel.linkHref || ''} readOnly />
                <input type="hidden" name={`panel-${index}-linkLabel`} value={panel.linkLabel || ''} readOnly />
                <textarea name={`panel-${index}-body`} value={panel.body || ''} readOnly hidden />
                <textarea name={`panel-${index}-hours`} value={(panel.hours || []).map((item) => `${item.label} | ${item.value}`).join('\n')} readOnly hidden />
              </div>
            ))}
            <SaveButton label="Banner хадгалах" />
          </form>
        </SectionCard>
      );
      break;
  }

  return (
    <div className="min-h-screen bg-[#f6f8ff] px-3 py-6 sm:px-4 xl:px-0">
      <div className="mx-auto max-w-[1540px] space-y-6 lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-6 lg:space-y-0">
        <AdminSidebar currentSection={currentSection} />

        <div className="space-y-6">
          <div className="rounded-[1.6rem] border border-[#dfe8ff] bg-white px-5 py-5 shadow-[0_14px_34px_rgba(32,48,108,0.08)] sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">SQLite CMS</div>
                <h1 className="mt-1.5 font-display text-[clamp(1.8rem,2.5vw,2.6rem)] font-bold tracking-tight text-[#273476]">SOS Medica Mongolia Admin</h1>
                <p className="mt-1 text-[14px] leading-6 text-slate-500">{sectionLabels[currentSection] || 'Нүүр > Banner'} section-ийг засварлаж байна.</p>
              </div>
              <form action={signOutAdmin}>
                <button type="submit" className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
                  Logout
                </button>
              </form>
            </div>
          </div>

          {params.saved ? <FlashMessage kind="success" message={`Амжилттай хадгаллаа: ${params.saved}`} /> : null}
          {params.login === 'success' ? <FlashMessage kind="success" message="Admin session идэвхжлээ." /> : null}
          {params.uploaded ? <FlashMessage kind="success" message={`Зураг upload хийгдлээ: ${params.uploaded}`} /> : null}
          {params.uploadError ? <FlashMessage kind="error" message="Зураг upload хийхэд файл сонгогдоогүй эсвэл алдаа гарлаа." /> : null}

          {activeSection}
        </div>
      </div>
    </div>
  );
}
