// Integration test: renders the real app against a running, seeded backend (TEST_API_URL, default http://127.0.0.1:5056).
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { render, screen, cleanup, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HelmetProvider } from 'react-helmet-async';
import axios from 'axios';
import App from '../App.jsx';

const API = import.meta.env.VITE_API_URL + '/api';
const mount = (path) => render(<HelmetProvider><QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter initialEntries={[path]}><App /></MemoryRouter></QueryClientProvider></HelmetProvider>);
const head = (sel) => document.head.querySelector(sel);
afterEach(() => { cleanup(); localStorage.clear(); });

let enOnlySlug;
beforeAll(async () => {
  const { data: l } = await axios.post(API + '/auth/login', { email: 'admin@newsroom.local', password: 'Admin@12345' }); const H = { Authorization: 'Bearer ' + l.accessToken };
  const cats = (await axios.get(API + '/admin/categories', { headers: H })).data.items; const au = (await axios.get(API + '/admin/authors', { headers: H })).data.items[0];
  const { data } = await axios.post(API + '/admin/articles', { translations: { en: { title: 'English Only Exclusive', content: '<p>Only in English</p>' } }, category: cats[0]._id, author: au._id }, { headers: H });
  await axios.post(`${API}/admin/articles/${data.article._id}/transition`, { action: 'publish' }, { headers: H }); enOnlySlug = data.article.translations.en.slug;
});

describe('public site', () => {
  it('English homepage renders content + English chrome', async () => {
    mount('/en'); expect(await screen.findAllByText('Latest News')).not.toHaveLength(0);
    expect(screen.getAllByText(/Parliament passes landmark/).length).toBeGreaterThan(0); expect(screen.getAllByText('Subscribe').length).toBeGreaterThan(0);
    expect(document.documentElement.lang).toBe('en');
  });
  it('Hindi homepage renders Hindi nav, headlines, footer, buttons', async () => {
    mount('/hi'); expect((await screen.findAllByText('ताज़ा खबरें')).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/संसद ने ऐतिहासिक/).length).toBeGreaterThan(0); expect(screen.getAllByText('सब्सक्राइब करें').length).toBeGreaterThan(0); expect(screen.getAllByText('राष्ट्रीय').length).toBeGreaterThan(0);
    expect(screen.queryByText('Latest News')).toBeNull(); expect(document.documentElement.lang).toBe('hi');
  });
  it('root redirects to remembered language', async () => {
    localStorage.setItem('lang', 'hi'); mount('/'); expect((await screen.findAllByText('ताज़ा खबरें')).length).toBeGreaterThan(0);
  });
  it('article page: SEO tags (canonical, hreflang+x-default, og, json-ld) from backend', async () => {
    mount('/en/news/parliament-passes-landmark-digital-infrastructure-bill');
    expect(await screen.findByRole('heading', { level: 1, name: /Parliament passes/ })).toBeTruthy();
    await waitFor(() => expect(head('link[rel="canonical"]')?.href).toContain('/en/news/parliament-passes'));
    expect(head('link[rel="alternate"][hreflang="hi"]')).toBeTruthy(); expect(head('link[rel="alternate"][hreflang="x-default"]')).toBeTruthy();
    expect(head('meta[property="og:locale"]').content).toBe('en_US'); await waitFor(() => expect(JSON.parse(head('script[type="application/ld+json"]').textContent)['@type']).toBe('NewsArticle'));
  });
  it('Hindi article has Hindi canonical/OG locale and language switch lands on Hindi page', async () => {
    mount('/en/news/parliament-passes-landmark-digital-infrastructure-bill'); await screen.findByRole('heading', { level: 1, name: /Parliament passes/ });
    fireEvent.click(screen.getByText('हिन्दी'));
    expect(await screen.findByRole('heading', { level: 1, name: /संसद ने/ })).toBeTruthy();
    await waitFor(() => expect(head('link[rel="canonical"]')?.href).toContain('/hi/news/')); expect(head('meta[property="og:locale"]').content).toBe('hi_IN');
  });
  it('missing Hindi translation shows availability notice, never English as Hindi', async () => {
    mount('/hi/news/' + enOnlySlug); expect(await screen.findByText('यह लेख इस भाषा में उपलब्ध नहीं है')).toBeTruthy();
    expect(screen.queryByText('Only in English')).toBeNull(); expect(screen.getByText('पढ़ें English', { selector: 'a' })).toBeTruthy();
  });
  it('category, author, static page, search', async () => {
    mount('/en/category/technology'); expect(await screen.findByRole('heading', { level: 1, name: 'Technology' })).toBeTruthy(); expect((await screen.findAllByText(/Open-source AI/)).length).toBeGreaterThan(0); cleanup();
    mount('/hi/category/technology'); expect(await screen.findByRole('heading', { level: 1, name: 'प्रौद्योगिकी' })).toBeTruthy(); cleanup();
    mount('/en/author/newsroom-desk'); expect(await screen.findByRole('heading', { level: 1, name: 'Newsroom Desk' })).toBeTruthy(); cleanup();
    mount('/hi/page/about'); expect(await screen.findByRole('heading', { level: 1, name: 'हमारे बारे में' })).toBeTruthy(); cleanup();
    mount('/en/search?q=parliament'); expect((await screen.findAllByText(/Parliament passes/)).length).toBeGreaterThan(0); cleanup();
    mount('/en/search?q=zzzzqqq'); expect(await screen.findByText('No stories found')).toBeTruthy();
  });
  it('404 pages', async () => {
    mount('/en/news/does-not-exist'); expect(await screen.findByText('Page not found')).toBeTruthy(); cleanup(); mount('/en/zzz'); expect(await screen.findByText('Page not found')).toBeTruthy();
  });
  it('newsletter subscribe works end-to-end', async () => {
    mount('/en'); const box = await screen.findByLabelText('Your email address'); fireEvent.change(box, { target: { value: 'reader@example.com' } }); fireEvent.click(screen.getAllByText('Subscribe').find((el) => el.tagName === 'BUTTON' && box.form.contains(el)));
    expect(await screen.findByText(/You are subscribed/)).toBeTruthy();
  });
});
