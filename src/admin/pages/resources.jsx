import { useAuth } from '../AuthContext.jsx';
import { adm, errMsg } from '../api.js';
import ResourcePage from '../ResourcePage.jsx';
import { Pill, btn2, useToast, confirmAsk } from '../ui.jsx';
const thumb = (m) => (m?.urls?.thumb ? <img src={m.urls.thumb} alt="" className="w-10 h-10 object-cover rounded" /> : <span className="w-10 h-10 bg-slate-100 rounded inline-block" />);
const yes = (b) => (b ? <Pill s="published" /> : <Pill s="draft" />);

export const Categories = () => <ResourcePage title="Categories" path="categories" singular="category"
  columns={[{ label: '', render: (c) => thumb(c.image) }, { label: 'Name (EN)', render: (c) => <b>{c.name.en}</b> }, { label: 'नाम (HI)', render: (c) => c.name.hi }, { label: 'Slug', render: (c) => c.slug }, { label: 'Order', render: (c) => c.order }, { label: 'On home', render: (c) => yes(c.showOnHome) }, { label: 'Active', render: (c) => yes(c.active) }]}
  fields={[{ name: 'name', label: 'Name', type: 'bi', required: true }, { name: 'slug', label: 'Slug (blank = auto)', type: 'text', optionalEmpty: true }, { name: 'description', label: 'Description', type: 'bi-area' }, { name: 'image', label: 'Category image', type: 'media', usage: 'category' }, { name: 'order', label: 'Display order', type: 'number' }, { name: 'showOnHome', label: 'Show on homepage', type: 'check', default: true }, { name: 'active', label: 'Active', type: 'check', default: true }, { name: 'seo', label: 'SEO settings', type: 'seo' }]} />;

export const Authors = () => <ResourcePage title="Authors" path="authors" singular="author"
  columns={[{ label: '', render: (a) => thumb(a.photo) }, { label: 'Name', render: (a) => <b>{a.name.en}</b> }, { label: 'Designation', render: (a) => a.designation?.en }, { label: 'Slug', render: (a) => a.slug }, { label: 'Active', render: (a) => yes(a.active) }]}
  fields={[{ name: 'name', label: 'Name', type: 'bi', required: true }, { name: 'designation', label: 'Designation', type: 'bi' }, { name: 'slug', label: 'Slug (blank = auto)', type: 'text', optionalEmpty: true }, { name: 'bio', label: 'Biography', type: 'bi-area' }, { name: 'photo', label: 'Profile photo', type: 'media', usage: 'author' }, { name: 'email', label: 'Email', type: 'email', optionalEmpty: true }, { name: 'social', label: 'Social links', type: 'social' }, { name: 'active', label: 'Active', type: 'check', default: true }, { name: 'seo', label: 'SEO / profile indexing', type: 'seo' }]} />;

export const Breaking = () => <ResourcePage title="Breaking news" path="breaking-news" singular="ticker item"
  columns={[{ label: 'Text (EN)', render: (b) => <b>{b.text.en}</b> }, { label: 'हिन्दी', render: (b) => b.text.hi || <span className="text-amber-600 text-xs">missing — hidden on /hi</span> }, { label: 'Priority', render: (b) => b.priority }, { label: 'Expires', render: (b) => (b.expiresAt ? new Date(b.expiresAt).toLocaleString() : '—') }, { label: 'Active', render: (b) => yes(b.active) }]}
  fields={[{ name: 'text', label: 'Ticker text', type: 'bi', required: true }, { name: 'url', label: 'Link URL (optional, e.g. /en/news/slug)', type: 'text', optionalEmpty: true }, { name: 'priority', label: 'Priority (higher first)', type: 'number' }, { name: 'expiresAt', label: 'Auto-expire at', type: 'datetime' }, { name: 'active', label: 'Active', type: 'check', default: true }]} />;

const PLACEMENTS = ['header', 'sidebar', 'inline', 'footer', 'homepage-mid', 'article-top', 'article-bottom'];
export const Ads = () => <ResourcePage title="Advertisements" path="advertisements" singular="advertisement"
  columns={[{ label: '', render: (a) => thumb(a.image) }, { label: 'Name', render: (a) => <b>{a.name}</b> }, { label: 'Placement', render: (a) => a.placement }, { label: 'Impressions', render: (a) => a.impressions }, { label: 'Clicks', render: (a) => a.clicks }, { label: 'Active', render: (a) => yes(a.active) }]}
  fields={[{ name: 'name', label: 'Name', type: 'text', required: true }, { name: 'placement', label: 'Placement', type: 'select', options: PLACEMENTS, default: 'sidebar' }, { name: 'image', label: 'Banner image', type: 'media', usage: 'advertisement' }, { name: 'url', label: 'Click-through URL', type: 'url', optionalEmpty: true }, { name: 'altText', label: 'Alt text', type: 'text' }, { name: 'html', label: 'Custom HTML (optional, replaces image)', type: 'text' }, { name: 'startsAt', label: 'Starts at', type: 'datetime' }, { name: 'endsAt', label: 'Ends at', type: 'datetime' }, { name: 'active', label: 'Active', type: 'check', default: true }]} />;

export const Pages = () => <ResourcePage title="Static pages" path="pages" singular="page"
  columns={[{ label: 'Title', render: (p) => <b>{p.title.en}</b> }, { label: 'हिन्दी', render: (p) => p.title.hi }, { label: 'URL', render: (p) => `/page/${p.slug}` }, { label: 'Status', render: (p) => <Pill s={p.status} /> }]}
  fields={[{ name: 'title', label: 'Title', type: 'bi', required: true }, { name: 'slug', label: 'Slug (blank = auto)', type: 'text', optionalEmpty: true }, { name: 'content', label: 'Content', type: 'bi-rich' }, { name: 'status', label: 'Status', type: 'select', options: ['published', 'draft'], default: 'published' }, { name: 'seo', label: 'Page SEO', type: 'seo' }]} />;

export function Newsletters() {
  const toast = useToast();
  return <ResourcePage title="Newsletters" path="newsletters" singular="newsletter"
    columns={[{ label: 'Subject (EN)', render: (n) => <b>{n.subject.en}</b> }, { label: 'Status', render: (n) => <Pill s={n.status === 'sent' ? 'published' : 'draft'} /> }, { label: 'Recipients', render: (n) => n.recipients ?? '—' }, { label: 'Sent', render: (n) => (n.sentAt ? new Date(n.sentAt).toLocaleString() : '—') }]}
    fields={[{ name: 'subject', label: 'Subject', type: 'bi', required: true }, { name: 'body', label: 'Body', type: 'bi-area' }]}
    rowActions={(n, refresh) => n.status !== 'sent' && <button className={btn2 + ' !py-1'} onClick={async () => { if (!confirmAsk('Send this newsletter to all active subscribers?')) return; try { const { data } = await adm.post(`/newsletters/${n._id}/send`); toast(`Marked sent to ${data.recipients} subscriber(s). ${data.note}`); refresh(); } catch (e) { toast(errMsg(e), 'err'); } }}>Send</button>} />;
}
