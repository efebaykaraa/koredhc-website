export const DOC_URL = 'https://docs.google.com/document/d/1nc_KwqSwAvGHg_FjUFke6bK92ctAOYeaC0XIg02z8tY/edit?tab=t.0';
export const readerUrl = `${import.meta.env.BASE_URL}okuyucu/`;
// icon: 24x24 çizgi ikon (SVG iç içeriği)
export const folders = [
  { title: 'Tarih ve dış politika', slug: 'tarih-ve-dis-politika', color: '#c8102e',
    icon: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.2 3 3.2 15 0 18M12 3c-3.2 3-3.2 15 0 18"/>',
    desc: 'Kore Savaşı, ABD müdahalesi ve KDHC’nin uluslararası ilişkileri.',
    items: [['Kore Savaşı ve ABD müdahalesi', 'kore-savasi'], ['Uluslararası ilişkiler', 'dis-politika']] },
  { title: 'Medya ve iddialar', slug: 'medya-ve-iddialar', color: '#1c4f9c',
    icon: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h5M7 13h10M7 16.5h10"/><rect x="14" y="7.5" width="3" height="3" rx=".5"/>',
    desc: 'İltica anlatıları, medya finansmanı ve KDHC hakkında yaygın iddialar.',
    items: [['İltica anlatıları', 'iltica-ve-propaganda'], ['Medya finansmanı', 'medya-ve-finansman'], ['Yaygın iddialar', 'yaygin-iddialar']] },
  { title: 'Toplum ve düşünce', slug: 'toplum-ve-dusunce', color: '#a8651a',
    icon: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-4 2.7-6 6-6s6 2 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M16.5 14c2.8 0 4.5 1.8 4.5 5"/>',
    desc: 'Gündelik yaşamı anlatan kaynaklar ve Juche üzerine metinler.',
    items: [['Gündelik yaşam', 'gundelik-yasam'], ['Juche üzerine', 'juche']] },
  { title: 'Kaynak arşivi', slug: 'kaynak-arsivi', color: '#2d6a4f',
    icon: '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10h14V9M10 13h4"/>',
    desc: 'Belgeseller, yazılı kaynaklar, diğer derlemeler ve görseller.',
    items: [['Belgeseller', 'belgeseller-ve-videolar'], ['Yazılı kaynaklar', 'yazilar-ve-belgeler'], ['Diğer derlemeler', 'diger-derlemeler'], ['Görseller', 'gorseller']] }
].map((folder) => ({
  ...folder,
  items: folder.items.map(([title, slug]) => {
    const path = `${folder.slug.replaceAll('-', '_')}/${slug}`;
    return { title, path, hash: `#oku/${folder.slug}/${slug}` };
  })
}));
