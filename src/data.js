export const STORE = {
  name: 'Camilan & Kerajinan Bu Siti',
  owner: 'Ibu Siti',
  village: 'Desa Kebonagung, Sidoarjo',
  tagline: 'Spesialis olahan pangan camilan tradisional renyah & kerajinan kriya tangan khas desa.',
  story:
    'Bermula dari 5 tahun lalu menitipkan keripik singkong renyah di warung sekitar dan melayani pesanan tetangga desa, Ibu Siti kini memasarkan produknya secara digital agar camilan khas desanya dikenal luas sekaligus memberdayakan kelompok ibu-ibu pengrajin anyaman di Desa Kebonagung, Sidoarjo.',
  address: 'Jl. Dusun Kebonagung No. 18, RT 04 / RW 02, Desa Kebonagung, Kec. Sukodono, Kab. Sidoarjo, Jawa Timur 61258',
  lat: -7.4192,
  lng: 112.675,
  hours: 'Senin – Minggu: 08.00 - 17.00 WIB',
  wa: '6281944916665',
  rating: 4.9,
  sold: 850,
  spotlightImage: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=800&q=80',
}

export const CATEGORIES = ['Olahan Pangan & Camilan', 'Kriya & Kerajinan Tangan']
export const TYPES = ['Handmade', 'Organik']
export const UNITS = ['pack', 'buah', 'toples']

const std = (p) => [
  { label: '250 gram', note: 'Kemasan Praktis', price: p },
  { label: '500 gram', note: 'Ukuran Pas Keluarga', price: Math.round((p * 1.87) / 1000) * 1000 },
  { label: '1kg', note: 'Paling Hemat', price: Math.round((p * 3.47) / 1000) * 1000 },
]

const U = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=600&q=80`

const base = {
  store: STORE.name,
  category: CATEGORIES[0],
  type: 'Handmade',
  unit: 'pack',
  pirt: '2063515010482-26',
  image: '',
}

export const SEED_PRODUCTS = [
  { ...base, id: 1, name: 'Keripik Singkong Renyah Gurih Bu Siti 250g', emoji: '🥔', color: '#fde68a', type: 'Organik', price: 15000, oldPrice: 18000, stock: 40, featured: true, tag: 'Best Seller Bu Siti', rating: 5.0, reviews: 84, sold: 320, variants: std(15000), image: U('photo-1621447504864-d8686e12698c'),
    desc: 'Keripik singkong khas desa olahan Ibu Siti dibuat dari singkong mentega kualitas nomor satu hasil panen kebun desa sekitar Sidoarjo. Diiris tipis dengan ketebalan presisi, digoreng renyah dengan minyak kelapa jernih murni, serta dibumbui bawang putih asli dan garam laut alami. Teksturnya renyah empuk tidak keras di gigi.' },
  { ...base, id: 2, name: 'Keripik Singkong Pedas Manis Balado Bu Siti 250g', emoji: '🌶️', color: '#fecaca', type: 'Organik', price: 16000, stock: 45, featured: true, tag: 'Favorit Pelanggan', rating: 4.9, reviews: 62, sold: 290, variants: std(16000), image: U('photo-1599490659213-e2b9527bd087'),
    desc: 'Balutan bumbu cabai dan gula merah karamel pedas manis yang meresap sempurna pada irisan singkong renyah.' },
  { ...base, id: 3, name: 'Rengginang Ketan Gurih Terasi Bu Siti 300g', emoji: '🍘', color: '#fed7aa', type: 'Handmade', price: 20000, stock: 35, unit: 'toples', featured: true, tag: 'Resep 5 Tahun', rating: 4.8, reviews: 45, sold: 245, variants: std(20000), image: U('photo-1604908176997-125f25cc6f3d'),
    desc: 'Rengginang beras ketan asli yang dicetak manual dan dijemur alami dengan aroma terasi udang khas Sidoarjo.' },
  { ...base, id: 4, name: 'Keripik Tempe Renyah Daun Jeruk Bu Siti 200g', emoji: '🍃', color: '#bbf7d0', type: 'Organik', price: 18000, stock: 40, featured: true, tag: 'Aroma Daun Jeruk', rating: 4.9, reviews: 38, sold: 210, variants: std(18000), image: U('photo-1513456852971-30c0b8199d4d'),
    desc: 'Irisan tempe kedelai lokal tipis dan renyah dengan taburan irisan daun jeruk purut wangi.' },
  { ...base, id: 5, name: 'Rempeyek Kacang Gurih Renyah Bu Siti 250g', emoji: '🥜', color: '#fde68a', type: 'Handmade', price: 18000, stock: 35, tag: 'Gurih Rempah', rating: 4.9, reviews: 31, sold: 195, variants: std(18000), image: U('photo-1565299624946-b28f40a0ae38'),
    desc: 'Rempeyek tepung beras renyah bertabur kacang tanah pilihan dan bumbu kencur khas rumahan.' },
  { ...base, id: 6, name: 'Kembang Goyang Wijen Renyah Bu Siti 250g', emoji: '🌼', color: '#fcd9a8', type: 'Handmade', price: 17000, stock: 30, unit: 'toples', tag: 'Camilan Tradisional', rating: 4.8, reviews: 25, sold: 175, variants: std(17000), image: U('photo-1558961363-fa8fdf82db35'),
    desc: 'Kue tradisional kembang goyang manis gurih dengan taburan biji wijen sangrai.' },
  { ...base, id: 7, name: 'Tas Anyaman Pandan Tangan Khas Sidoarjo', emoji: '👜', color: '#e7d3b0', type: 'Handmade', category: CATEGORIES[1], price: 75000, stock: 18, unit: 'buah', featured: true, tag: 'Kriya Unggulan', pirt: '', rating: 5.0, reviews: 31, sold: 140, variants: [{ label: 'Standar', note: 'Ukuran sedang', price: 75000 }], image: U('photo-1590874103328-eac38a683ce7'),
    desc: 'Tas anyaman daun pandan kering buatan tangan pengrajin perempuan Desa Kebonagung, kuat dan ramah lingkungan.' },
  { ...base, id: 8, name: 'Keripik Pisang Madu Manis Gurih Bu Siti 250g', emoji: '🍌', color: '#fef08a', type: 'Organik', price: 17000, stock: 40, tag: 'Madu Alami', rating: 4.8, reviews: 20, sold: 160, variants: std(17000), image: U('photo-1528750997573-59b89d56f4f7'),
    desc: 'Pisang kepok matang pohon yang diolah renyah dengan lapisan madu hutan alami.' },
]

export const SEED_ORDERS = [
  { id: 'PSD-18867', date: '31 Okt 2026', name: 'Budi Santoso', items: 1, payment: 'QRIS', courier: 'kurir_desa', total: 25000, status: 'Diterima' },
  { id: 'PSD-40093', date: '31 Okt 2026', name: 'Budi Santoso', items: 7, payment: 'QRIS', courier: 'kurir_desa', total: 100000, status: 'Selesai' },
  { id: 'PSD-42284', date: '31 Okt 2026', name: 'Aliff', items: 1, payment: 'QRIS', courier: 'kurir_desa', total: 25000, status: 'Diterima' },
  { id: 'PSD-11948', date: '31 Okt 2026', name: 'Aliff', items: 1, payment: 'QRIS', courier: 'kurir_desa', total: 25000, status: 'Diterima' },
  { id: 'PSD-91024', date: '28 Okt 2026', name: 'Budi Santoso', items: 2, payment: 'COD', courier: 'kurir_desa', total: 36000, status: 'Diterima' },
  { id: 'PSD-88492', date: '28 Okt 2026', name: 'Budi Santoso', items: 3, payment: 'QRIS', courier: 'kurir_desa', total: 55000, status: 'Dikirim' },
]

export const SEED_REVIEWS = [
  { id: 1, productId: 1, name: 'Budi Santoso', rating: 5, date: '28 Okt 2026', text: 'Keripik singkong Bu Siti benar-benar renyah dan gurih alami! Tidak berminyak dan gurihnya pas. Sudah langganan berkali-kali.' },
  { id: 2, productId: 1, name: 'Firna Nakhwa', rating: 5, date: '28 Okt 2026', text: 'Enak banget, rasa singkongnya manis gurih alami. Cocok buat teman kerja di kantor.' },
]

export const SEED_USERS = [
  { id: 1, name: 'Ibu Siti', email: 'siti@desantara.id', password: 'siti123', role: 'seller', phone: '081944916665' },
  { id: 2, name: 'Budi Santoso', email: 'budi@email.com', password: 'budi123', role: 'buyer', phone: '08123456789' },
]

export const rupiah = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID')
