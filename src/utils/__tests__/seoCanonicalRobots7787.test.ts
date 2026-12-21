import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import path from 'path';
const read = (p: string) => readFileSync(path.join(process.cwd(), p), 'utf8');
describe('v7.7.87 SEO canonical/robots/sitemap', () => {
  it('privacy declares www canonical', () => {
    expect(read('public/privacy.html')).toContain('<link rel="canonical" href="https://www.ngwesaryin.cc.cd/privacy" />');
  });
  it('robots.txt real with sitemap line', () => {
    const r = read('public/robots.txt');
    expect(r).toContain('Sitemap: https://www.ngwesaryin.cc.cd/sitemap.xml');
    expect(r).not.toContain('<!doctype');
  });
  it('sitemap lists only public pages', () => {
    const s = read('public/sitemap.xml');
    expect(s).toContain('<loc>https://www.ngwesaryin.cc.cd/</loc>');
    expect(s).toContain('<loc>https://www.ngwesaryin.cc.cd/privacy</loc>');
    expect(s).not.toContain('/api/');
  });
});
