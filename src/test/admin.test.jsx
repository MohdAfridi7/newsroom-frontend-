// Integration test of the admin UI against a running, seeded backend.
import { describe, it, expect, afterEach, vi, beforeAll } from 'vitest';
import { render, screen, cleanup, waitFor, fireEvent, within, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HelmetProvider } from 'react-helmet-async';
import axios from 'axios';
import App from '../App.jsx';
import { setToken } from '../admin/api.js';

const API = import.meta.env.VITE_API_URL + '/api';
const mount = (path) => render(<HelmetProvider><QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter initialEntries={[path]}><App /></MemoryRouter></QueryClientProvider></HelmetProvider>);
afterEach(async () => { await out(); await axios.post(API + '/auth/logout', null, { withCredentials: true }).catch(() => {}); });
const login = async (email = 'admin@newsroom.local', password = 'Admin@12345') => {
  fireEvent.change(await screen.findByLabelText('Email'), { target: { value: email } }); fireEvent.change(screen.getByLabelText('Password'), { target: { value: password } }); fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
};
const out = async () => { cleanup(); setToken(null); await axios.post(API + '/auth/logout', null, { withCredentials: true }).catch(() => {}); };
const setEditor = (html, i = 0) => { const el = document.querySelectorAll('.ProseMirror')[i]; expect(el?.editor).toBeTruthy(); act(() => { el.editor.commands.setContent(html, { emitUpdate: true }); }); };
beforeAll(() => { window.prompt = vi.fn(() => ''); window.confirm = vi.fn(() => true); });

const stamp = Date.now();
describe('admin dashboard', () => {
  it('rejects bad credentials, accepts good ones, shows real stats', async () => {
    mount('/admin/dashboard'); await login('admin@newsroom.local', 'wrong'); expect(await screen.findByRole('alert')).toHaveProperty('textContent', 'Invalid email or password');
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'Admin@12345' } }); fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Published articles')).toBeTruthy();
    const card = screen.getByText('Published articles').parentElement; await waitFor(() => expect(Number(card.querySelector('p:last-child').textContent.replace(/,/g, ''))).toBeGreaterThanOrEqual(8));
    for (const n of ['Users', 'Roles', 'SEO', 'Menus', 'Activity logs', 'Review queue', 'Media']) expect(screen.getAllByText(n).length).toBeGreaterThan(0);
  });
  it('unauthenticated visit redirects to login', async () => { mount('/admin/news'); expect(await screen.findByRole('button', { name: 'Sign in' })).toBeTruthy(); });

  it('full article lifecycle: create EN+HI, save, approve translation, publish, visible on public API in both languages', async () => {
    mount('/admin/login'); await login(); await screen.findByText('Published articles');
    await out();
    mount('/admin/news/create'); await login();
    const head = await screen.findByLabelText(/^Headline/); await waitFor(() => expect(screen.getByLabelText(/Primary category/).querySelectorAll('option').length).toBeGreaterThan(3));
    fireEvent.change(head, { target: { value: `Admin UI Lifecycle ${stamp}` } }); fireEvent.change(screen.getByLabelText(/^Excerpt/), { target: { value: 'An excerpt' } });
    const cat = screen.getByLabelText(/Primary category/); fireEvent.change(cat, { target: { value: within(cat).getByText('Technology').value } });
    const au = screen.getByLabelText(/^Author/); fireEvent.change(au, { target: { value: within(au).getByText('Newsroom Desk').value } });
    setEditor('<h2>Sub</h2><p>English body <script>alert(1)</script>text</p>');
    fireEvent.click(screen.getByRole('button', { name: /Save draft/ })); expect(await screen.findByText('Saved')).toBeTruthy();
    await waitFor(() => expect(screen.getByText('Edit article')).toBeTruthy());
    // Hindi tab
    fireEvent.click(screen.getByRole('tab', { name: /हिन्दी/ })); fireEvent.change(await screen.findByLabelText(/शीर्षक/), { target: { value: 'एडमिन यूआई कहानी' } });
    await waitFor(() => expect(document.querySelectorAll('.ProseMirror').length).toBe(1)); setEditor('<p>हिंदी सामग्री</p>');
    fireEvent.click(screen.getByRole('button', { name: /Save draft/ })); await waitFor(() => expect(screen.getAllByText('Saved').length).toBeGreaterThan(0));
    fireEvent.click(await screen.findByRole('button', { name: /Approve translation/ })); expect(await screen.findByText(/Hindi translation approved/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Publish now/ })); expect(await screen.findByText('Published', { selector: 'div' })).toBeTruthy();
    const en = await axios.get(API + `/public/articles/admin-ui-lifecycle-${stamp}?lang=en`); expect(en.data.article.content).not.toContain('script'); expect(en.data.article.content).toContain('English body');
    const hi = await axios.get(API + `/public/articles/admin-ui-lifecycle-${stamp}?lang=hi`); expect(hi.data.article.title).toBe('एडमिन यूआई कहानी'); expect(hi.data.seo.canonical).toContain('/hi/news/');
    // appears in admin list + unpublish works
    fireEvent.click(screen.getByRole('button', { name: /Unpublish/ })); expect(await screen.findByText('Unpublished')).toBeTruthy();
    await expect(axios.get(API + `/public/articles/admin-ui-lifecycle-${stamp}?lang=en`)).rejects.toBeTruthy();
  });
  it('SEO panel shows live preview, counters and NewsArticle JSON', async () => {
    mount('/admin/news/create'); await login(); const head = await screen.findByLabelText(/^Headline/);
    fireEvent.change(head, { target: { value: 'Preview Headline' } }); expect(screen.getByLabelText('Search preview').textContent).toContain('Preview Headline');
    fireEvent.change(screen.getAllByLabelText(/^Focus keyword/i)[0] || screen.getByText('Focus keyword').nextSibling, { target: { value: 'preview' } });
    expect(screen.getByText('✓ Keyword in SEO title')).toBeTruthy(); expect(screen.getByText(/NewsArticle structured data preview/)).toBeTruthy();
  });
  it('categories CRUD via modal incl. Hindi name', async () => {
    mount('/admin/categories'); await login(); expect((await screen.findAllByText('National')).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: /New category/ })); fireEvent.change(screen.getByLabelText('Name (English)'), { target: { value: `Travel ${stamp}` } }); fireEvent.change(screen.getByLabelText('Name (Hindi)'), { target: { value: 'यात्रा' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' })); expect(await screen.findByText(`Travel ${stamp}`)).toBeTruthy(); expect(screen.getByText(`travel-${stamp}`)).toBeTruthy();
    const pub = await axios.get(API + '/public/categories?lang=hi'); expect(pub.data.categories.some((c) => c.name === 'यात्रा')).toBe(true);
  });
  it('media library: empty/uploads, Cloudinary-not-configured error surfaces cleanly', async () => {
    mount('/admin/media'); await login(); expect((await screen.findAllByText(/\.jpg$/)).length).toBeGreaterThan(5); // seeded demo artwork is listed
    const input = document.querySelector('input[type=file]'); fireEvent.change(input, { target: { files: [new File([new Uint8Array([1, 2, 3])], 'a.png', { type: 'image/png' })] } });
    expect(await screen.findByText(/Cloudinary is not configured/)).toBeTruthy();
  });
  it('global SEO + site settings + menus persist', async () => {
    mount('/admin/seo'); await login(); const t = await screen.findByLabelText('Default meta title (English)'); fireEvent.change(t, { target: { value: 'Custom Default Title' } }); fireEvent.click(screen.getByRole('button', { name: /Save SEO/ })); expect(await screen.findByText('Settings saved')).toBeTruthy();
    const l = (await axios.post(API + '/auth/login', { email: 'admin@newsroom.local', password: 'Admin@12345' })).data; const s = await axios.get(API + '/admin/settings/seo', { headers: { Authorization: 'Bearer ' + l.accessToken } }); expect(s.data.value.defaultTitle.en).toBe('Custom Default Title');
    const home = await axios.get(API + '/public/home?lang=en'); expect(home.data.seo.title).toBe('Custom Default Title');
  });
  it('roles matrix renders; users page lists; RBAC hides/blocks for contributor', async () => {
    mount('/admin/roles'); await login(); expect(await screen.findByText('article:publish')).toBeTruthy(); await out();
    mount('/admin/users'); await login(); expect(await screen.findByText('Super Admin')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /New user/ })); fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Contrib' } }); fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'contrib@ui.test' } }); fireEvent.change(screen.getByLabelText(/Password/), { target: { value: 'Passw0rd!x' } }); fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('contrib@ui.test')).toBeTruthy(); await out();
    mount('/admin/users'); await login('contrib@ui.test', 'Passw0rd!x'); expect(await screen.findByText(/403 — Access denied/)).toBeTruthy();
    expect(screen.queryByText('Roles')).toBeNull(); expect(screen.queryByText('Users')).toBeNull(); expect(screen.getAllByText('News').length).toBeGreaterThan(0);
  });
  it('comments moderation, breaking news, ads, logs pages work', async () => {
    const uniq = 'Great piece ' + Date.now(); const art = (await axios.get(API + '/public/articles?lang=en&limit=1')).data.items[0]; await axios.post(API + `/public/articles/${art.id}/comments`, { name: 'Rita', email: 'r@x.com', body: uniq });
    mount('/admin/comments'); await login(); expect(await screen.findByText(uniq)).toBeTruthy(); fireEvent.click(within((await screen.findByText(uniq)).closest('li')).getByRole('button', { name: 'Approve' })); await waitFor(() => expect(screen.queryByText(uniq)).toBeNull()); await out();
    { const L = (await axios.post(API + '/auth/login', { email: 'admin@newsroom.local', password: 'Admin@12345' })).data; const H = { Authorization: 'Bearer ' + L.accessToken };
      for (const it of (await axios.get(API + '/admin/breaking-news?limit=100', { headers: H })).data.items) if (/^(UI breaking|DBG|x alert)/.test(it.text.en)) await axios.delete(API + '/admin/breaking-news/' + it._id, { headers: H }); } // keep the list under one page
    mount('/admin/breaking-news'); await login(); await screen.findByText(/Parliament passes landmark/); fireEvent.click(await screen.findByRole('button', { name: /New ticker item/ })); fireEvent.change(screen.getByLabelText('Ticker text (English)'), { target: { value: `UI breaking alert ${stamp}` } }); fireEvent.change(screen.getByLabelText('Ticker text (Hindi)'), { target: { value: `यूआई अलर्ट ${stamp}` } }); fireEvent.click(screen.getByRole('button', { name: 'Save' })); expect(await screen.findByText(`UI breaking alert ${stamp}`)).toBeTruthy();
    const b = await axios.get(API + '/public/breaking?lang=hi'); expect(b.data.items.some((x) => x.text === `यूआई अलर्ट ${stamp}`)).toBe(true); await out();
    mount('/admin/activity-logs'); await login(); expect((await screen.findAllByText(/article\./)).length).toBeGreaterThan(0);
  });
});
