import mongoose from 'mongoose';
import { Client } from 'minio';
import fetch from 'node-fetch';
import dotenv from 'dotenv';
import Mountain from './src/models/Mountain.js';
import Trail from './src/models/Trail.js';

dotenv.config();

const TARGET_TOTAL = 100;
const USER_AGENT = 'JelajahGunungApp/1.0 (educational demo; contact: admin@jelajahgunung.local)';
const BUCKET_NAME = process.env.MINIO_BUCKET_NAME || 'mountain-images';
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/jelajah-gunung';

const minioClient = new Client({
  endPoint: process.env.MINIO_ENDPOINT || 'localhost',
  port: parseInt(process.env.MINIO_PORT || '9000'),
  useSSL: process.env.MINIO_USE_SSL === 'true',
  accessKey: process.env.MINIO_ACCESS_KEY || 'minioadmin',
  secretKey: process.env.MINIO_SECRET_KEY || 'minioadmin',
});

const categoryPlans = [
  { categoryTitle: 'Kategori:Gunung di Sulawesi', region: 'Sulawesi', minimum: 12 },
  { categoryTitle: 'Kategori:Gunung di Jawa', region: 'Jawa', minimum: 20 },
  { categoryTitle: 'Kategori:Gunung di Sumatra', region: 'Sumatra', minimum: 16 },
  { categoryTitle: 'Kategori:Gunung di Kepulauan Nusa Tenggara', region: 'Nusa Tenggara', minimum: 12 },
  { categoryTitle: 'Kategori:Gunung di Kepulauan Maluku', region: 'Maluku', minimum: 8 },
  { categoryTitle: 'Kategori:Gunung di Kalimantan', region: 'Kalimantan', minimum: 8 },
  { categoryTitle: 'Kategori:Gunung di Pulau Papua', region: 'Papua', minimum: 8 },
  { categoryTitle: 'Kategori:Gunung di Selat Sunda', region: 'Selat Sunda', minimum: 4 }
];

const priorityTitles = [
  { title: 'Gunung Lokon', region: 'Sulawesi' },
  { title: 'Gunung Soputan', region: 'Sulawesi' },
  { title: 'Gunung Mahawu', region: 'Sulawesi' },
  { title: 'Gunung Klabat', region: 'Sulawesi' },
  { title: 'Gunung Karangetang', region: 'Sulawesi' },
  { title: 'Gunung Awu', region: 'Sulawesi' },
  { title: 'Gunung Ruang', region: 'Sulawesi' },
  { title: 'Gunung Bawakaraeng', region: 'Sulawesi' },
  { title: 'Gunung Latimojong', region: 'Sulawesi' },
  { title: 'Gunung Gawalise', region: 'Sulawesi' },
  { title: 'Gunung Mekongga', region: 'Sulawesi' },
  { title: 'Gunung Ambang', region: 'Sulawesi' },
  { title: 'Gunung Arjuno', region: 'Jawa' },
  { title: 'Gunung Slamet', region: 'Jawa' },
  { title: 'Gunung Sumbing (Jawa Tengah)', region: 'Jawa' },
  { title: 'Gunung Papandayan', region: 'Jawa' },
  { title: 'Gunung Tangkuban Parahu', region: 'Jawa' },
  { title: 'Gunung Galunggung', region: 'Jawa' },
  { title: 'Gunung Cikuray', region: 'Jawa' },
  { title: 'Gunung Ceremai', region: 'Jawa' },
  { title: 'Gunung Salak', region: 'Jawa' },
  { title: 'Gunung Guntur', region: 'Jawa' },
  { title: 'Gunung Pangrango', region: 'Jawa' },
  { title: 'Gunung Telomoyo', region: 'Jawa' },
  { title: 'Gunung Sibayak', region: 'Sumatra' },
  { title: 'Gunung Sinabung', region: 'Sumatra' },
  { title: 'Gunung Talang', region: 'Sumatra' },
  { title: 'Gunung Singgalang', region: 'Sumatra' },
  { title: 'Gunung Dempo', region: 'Sumatra' },
  { title: 'Gunung Rajabasa', region: 'Sumatra' },
  { title: 'Gunung Burni Telong', region: 'Sumatra' },
  { title: 'Gunung Leuser', region: 'Sumatra' },
  { title: 'Gunung Marapi', region: 'Sumatra' },
  { title: 'Gunung Talamau', region: 'Sumatra' },
  { title: 'Gunung Batur', region: 'Nusa Tenggara' },
  { title: 'Gunung Batukaru', region: 'Nusa Tenggara' },
  { title: 'Gunung Kelimutu', region: 'Nusa Tenggara' },
  { title: 'Gunung Egon', region: 'Nusa Tenggara' },
  { title: 'Gunung Inierie', region: 'Nusa Tenggara' },
  { title: 'Gunung Lewotobi', region: 'Nusa Tenggara' },
  { title: 'Gunung Mutis', region: 'Nusa Tenggara' },
  { title: 'Gunung Gamalama', region: 'Maluku' },
  { title: 'Gunung Dukono', region: 'Maluku' },
  { title: 'Gunung Ibu', region: 'Maluku' },
  { title: 'Gunung Api Banda', region: 'Maluku' },
  { title: 'Puncak Jaya', region: 'Papua' },
  { title: 'Puncak Trikora', region: 'Papua' },
  { title: 'Puncak Mandala', region: 'Papua' },
  { title: 'Gunung Arfak', region: 'Papua' },
  { title: 'Gunung Bukit Raya', region: 'Kalimantan' },
  { title: 'Gunung Palung', region: 'Kalimantan' },
  { title: 'Gunung Niut', region: 'Kalimantan' },
  { title: 'Gunung Kelam', region: 'Kalimantan' },
  { title: 'Gunung Halau-halau', region: 'Kalimantan' },
  { title: 'Anak Krakatau', region: 'Selat Sunda' },
  { title: 'Gunung Rakata', region: 'Selat Sunda' }
];

const aliasMap = new Map([
  ['Gunung Parahu', 'Gunung Prau'],
  ['Gunung Sundoro', 'Gunung Sindoro'],
  ['Gunung Argapura', 'Gunung Argopuro'],
  ['Gunung Cartenz', 'Puncak Jaya']
]);

const allowedNonGunungTitles = new Set([
  'Anak Krakatau',
  'Krakatau',
  'Banua Wuhu',
  'Buntu Sesean',
  'Dolok Imun',
  'Mount Ophir',
  'Puncak Jaya',
  'Puncak Mandala',
  'Puncak Trikora',
  'Pusuk Buhit'
]);

const skipTitlePatterns = [
  /^Daftar/i,
  /^Kategori:/i,
  /^Legenda/i,
  /^Gunung di\b/i,
  /^Pegunungan/i,
  /^Kaldera/i,
  /^Danau/i,
  /^Rawa/i,
  /^Pulau/i,
  /^Museum/i,
  /^Taman Nasional/i,
  /^Kali/i,
  /^Lapangan/i,
  /^Letusan/i,
  /^Drama /i,
  /\(film\)/i,
  /^Krakatoa:/i,
  /^Perboewatan$/i,
  /^Mbah /i,
  /^Lava /i,
  /^Jalur /i,
  /^Barisan /i,
  /^Bukit /i,
  /^Puthuk /i,
  /^Bulu /i,
  /^Huidu /i,
  /^Fulan Fehan$/i,
  /^Ile Napo$/i,
  /^Olat /i,
  /^Olet /i,
  /^Kawah /i,
  /^Serua$/i,
  /^Teon$/i,
  /^Emperor of China$/i,
  /^Manam Motu$/i,
  /^Ngga /i,
  /^Puncak-puncak /i,
  /^Bukit Batu Daya$/i
];

const foreignLocationKeywords = [
  'papua nugini',
  'papua new guinea',
  'malaysia',
  'sabah',
  'sarawak',
  'brunei'
];

const indonesiaKeywords = [
  'indonesia',
  'aceh', 'sumatera', 'sumatra', 'lampung', 'bengkulu', 'jambi', 'riau', 'kepulauan riau', 'bangka', 'belitung',
  'banten', 'jakarta', 'jawa', 'jawa barat', 'jawa tengah', 'jawa timur', 'yogyakarta', 'diy',
  'bali', 'nusa tenggara', 'lombok', 'sumbawa', 'flores', 'sumba', 'timor',
  'sulawesi', 'gorontalo', 'tomohon', 'manado', 'makassar', 'toraja', 'palu', 'kendari',
  'kalimantan', 'pontianak', 'samarinda', 'balikpapan', 'banjarmasin', 'palangka raya',
  'maluku', 'ternate', 'halmahera', 'banda', 'seram', 'ambon',
  'papua', 'jayawijaya', 'wamena', 'nabire', 'biak'
];

const candidates = [
  { title: 'Gunung Soputan', region: 'Sulawesi' },
  { title: 'Gunung Klabat', region: 'Sulawesi' },
  { title: 'Gunung Karangetang', region: 'Sulawesi' },
  { title: 'Gunung Latimojong', region: 'Sulawesi' },
  { title: 'Gunung Cikuray', region: 'Jawa' },
  { title: 'Gunung Ceremai', region: 'Jawa' },
  { title: 'Gunung Salak', region: 'Jawa' },
  { title: 'Gunung Slamet', region: 'Jawa' },
  { title: 'Gunung Papandayan', region: 'Jawa' },
  { title: 'Gunung Telomoyo', region: 'Jawa' },
  { title: 'Gunung Tangkuban Parahu', region: 'Jawa' },
  { title: 'Gunung Talang', region: 'Sumatra' },
  { title: 'Gunung Sinabung', region: 'Sumatra' },
  { title: 'Gunung Dempo', region: 'Sumatra' },
  { title: 'Gunung Marapi', region: 'Sumatra' },
  { title: 'Gunung Batur', region: 'Nusa Tenggara' },
  { title: 'Gunung Kelimutu', region: 'Nusa Tenggara' },
  { title: 'Gunung Inierie', region: 'Nusa Tenggara' },
  { title: 'Puncak Jaya', region: 'Papua' },
  { title: 'Gunung Bukit Raya', region: 'Kalimantan' },
  { title: 'Gunung Gamalama', region: 'Maluku' },
  { title: 'Gunung Dukono', region: 'Maluku' },
  { title: 'Gunung Lewotobi', region: 'Nusa Tenggara' },
  { title: 'Gunung Ranakah', region: 'Nusa Tenggara' }
];

const fallbackElevations = new Map([
  ['Gunung Soputan', 1784],
  ['Gunung Latimojong', 3478],
  ['Gunung Talang', 2597],
  ['Gunung Dempo', 3178],
  ['Gunung Batur', 1717],
  ['Gunung Gamalama', 1716],
  ['Gunung Merapi', 2968],
  ['Gunung Ijen', 2386],
  ['Gunung Kelud', 1731],
  ['Gunung Pangrango', 3019],
  ['Gunung Bawakaraeng', 2840],
  ['Gunung Lompobattang', 2892],
  ['Gunung Raung', 3344],
  ['Gunung Tambora', 2722],
  ['Gunung Kelimutu', 1639],
  ['Gunung Inierie', 2245],
  ['Gunung Inerie', 2245],
  ['Gunung Dukono', 1229],
  ['Gunung Lewotobi', 1703],
  ['Gunung Ranakah', 2350],
  ['Gunung Andong', 1726],
  ['Gunung Ungaran', 2050],
  ['Gunung Muria', 1606],
  ['Gunung Burangrang', 2050],
  ['Gunung Patuha', 2434],
  ['Gunung Binaia', 3027],
  ['Puncak Leuser', 3119],
  ['Gunung Seulawah Agam', 1726],
  ['Gunung Bandahara', 3030]
]);

const removalNames = new Set([
  'Gunung Aseupan',
  'Gunung Batu Jonggol',
  'Gunung Bijih',
  'Gunung Bintan',
  'Gunung Birah',
  'Gunung Bondang',
  'Gunung Duwur',
  'Gunung Gajah',
  'Gunung Hulu Nilo',
  'Gunung Kanamu',
  'Gunung Kaweng',
  'Gunung Kombi',
  'Gunung Kulabu',
  'Gunung Liyang',
  'Gunung Masigit',
  'Gunung Nyungcung',
  'Gunung Palasari',
  'Gunung Pangradinan',
  'Gunung Ranti',
  'Gunung Tamata',
  'Gunung Tanggang',
  'Gunung Tuleh',
  'Gunung Uyelewun'
]);

const additions = [
  { title: 'Gunung Merapi', region: 'Jawa', desiredName: 'Gunung Merapi' },
  { title: 'Gunung Ijen', region: 'Jawa', desiredName: 'Gunung Ijen' },
  { title: 'Gunung Kelud', region: 'Jawa', desiredName: 'Gunung Kelud' },
  { title: 'Gunung Pangrango', region: 'Jawa', desiredName: 'Gunung Pangrango' },
  { title: 'Gunung Bawakaraeng', region: 'Sulawesi', desiredName: 'Gunung Bawakaraeng' },
  { title: 'Gunung Lompobattang', region: 'Sulawesi', desiredName: 'Gunung Lompobattang' },
  { title: 'Gunung Raung', region: 'Jawa', desiredName: 'Gunung Raung' },
  { title: 'Gunung Tambora', region: 'Nusa Tenggara', desiredName: 'Gunung Tambora' },
  { title: 'Gunung Kelimutu', region: 'Nusa Tenggara', desiredName: 'Gunung Kelimutu' },
  { title: 'Gunung Inierie', region: 'Nusa Tenggara', desiredName: 'Gunung Inerie' },
  { title: 'Gunung Gamalama', region: 'Maluku', desiredName: 'Gunung Gamalama' },
  { title: 'Gunung Dukono', region: 'Maluku', desiredName: 'Gunung Dukono' },
  { title: 'Gunung Lewotobi', region: 'Nusa Tenggara', desiredName: 'Gunung Lewotobi' },
  { title: 'Gunung Ranakah', region: 'Nusa Tenggara', desiredName: 'Gunung Ranakah' },
  { title: 'Gunung Andong', region: 'Jawa', desiredName: 'Gunung Andong' },
  { title: 'Gunung Ungaran', region: 'Jawa', desiredName: 'Gunung Ungaran' },
  { title: 'Gunung Muria', region: 'Jawa', desiredName: 'Gunung Muria' },
  { title: 'Gunung Burangrang', region: 'Jawa', desiredName: 'Gunung Burangrang' },
  { title: 'Gunung Patuha', region: 'Jawa', desiredName: 'Gunung Patuha' },
  { title: 'Gunung Binaia', region: 'Maluku', desiredName: 'Gunung Binaia' },
  { title: 'Gunung Leuser', region: 'Sumatra', desiredName: 'Puncak Leuser' },
  { title: 'Gunung Seulawah Agam', region: 'Sumatra', desiredName: 'Gunung Seulawah Agam' },
  { title: 'Gunung Bandahara', region: 'Sumatra', desiredName: 'Gunung Bandahara' }
];

const explicitTrails = {
  'Gunung Semeru': [{ trailName: 'Jalur Ranu Pani', startPoint: 'Ranu Pani, Lumajang', distance: 16.5, description: 'Jalur utama Gunung Semeru melalui Ranu Kumbolo, Kalimati, dan summit attack ke Mahameru.' }],
  'Gunung Rinjani': [{ trailName: 'Jalur Sembalun', startPoint: 'Desa Sembalun, Lombok Timur', distance: 23, description: 'Jalur populer menuju puncak Rinjani melalui Plawangan Sembalun.' }],
  'Gunung Agung': [{ trailName: 'Jalur Pura Besakih', startPoint: 'Pura Besakih, Karangasem', distance: 7.2, description: 'Jalur utama pendakian Gunung Agung dari kawasan Pura Besakih.' }],
  'Gunung Bromo': [{ trailName: 'Jalur Cemoro Lawang', startPoint: 'Desa Cemoro Lawang, Probolinggo', distance: 3, description: 'Akses utama menuju kawah Bromo dari lautan pasir via Cemoro Lawang.' }],
  'Gunung Prau': [{ trailName: 'Jalur Patak Banteng', startPoint: 'Desa Patak Banteng, Kejajar', distance: 4, description: 'Jalur pendakian favorit menuju puncak Gunung Prau untuk berburu sunrise.' }],
  'Gunung Gede': [{ trailName: 'Jalur Cibodas', startPoint: 'Balai TNGGP Cibodas', distance: 9.7, description: 'Jalur klasik pendakian Gunung Gede melalui Telaga Biru dan Kandang Badak.' }],
  'Gunung Merbabu': [{ trailName: 'Jalur Selo', startPoint: 'Selo, Boyolali', distance: 11.5, description: 'Jalur populer ke puncak Merbabu melalui sabana luas dan punggungan terbuka.' }],
  'Gunung Lawu': [{ trailName: 'Jalur Cemoro Sewu', startPoint: 'Desa Cemoro Sewu, Magetan', distance: 7.5, description: 'Jalur cepat menuju Hargo Dumilah dari sisi Magetan.' }],
  'Gunung Sindoro': [{ trailName: 'Jalur Kledung', startPoint: 'Desa Kledung, Temanggung', distance: 9, description: 'Jalur pendakian utama Gunung Sindoro dengan jalur terbuka dan tanjakan panjang.' }],
  'Gunung Kerinci': [{ trailName: 'Jalur Kersik Tuo', startPoint: 'Kersik Tuo, Kayu Aro', distance: 14.5, description: 'Jalur utama menuju puncak Kerinci melalui pintu masuk Kersik Tuo.' }],
  'Gunung Soputan': [{ trailName: 'Jalur Silian', startPoint: 'Silian, Minahasa Tenggara', distance: 8.2, description: 'Jalur pendakian utama Gunung Soputan dari sisi Minahasa Tenggara.' }],
  'Gunung Lokon': [{ trailName: 'Jalur Kakaskasen', startPoint: 'Kakaskasen, Tomohon', distance: 6.2, description: 'Jalur populer pendakian Gunung Lokon dari kawasan Tomohon.' }],
  'Gunung Klabat': [{ trailName: 'Jalur Airmadidi', startPoint: 'Airmadidi, Minahasa Utara', distance: 7.2, description: 'Jalur pendakian utama Gunung Klabat dari sisi Airmadidi.' }],
  'Gunung Mahawu': [{ trailName: 'Jalur Rurukan', startPoint: 'Rurukan, Tomohon', distance: 3, description: 'Jalur singkat menuju kawah and puncak Gunung Mahawu.' }],
  'Gunung Karangetang': [{ trailName: 'Jalur Kampung Dame', startPoint: 'Kampung Dame, Pulau Siau', distance: 6, description: 'Jalur umum pendakian ke area pengamatan Gunung Karangetang.' }],
  'Gunung Awu': [{ trailName: 'Jalur Tahuna', startPoint: 'Tahuna, Kepulauan Sangihe', distance: 5.5, description: 'Jalur pendakian Gunung Awu dari kawasan Tahuna.' }],
  'Gunung Gawalise': [{ trailName: 'Jalur Kawatuna', startPoint: 'Kawatuna, Palu', distance: 7, description: 'Jalur pendakian umum Gunung Gawalise dari sisi Kota Palu.' }],
  'Gunung Latimojong': [{ trailName: 'Jalur Karangan', startPoint: 'Karangan, Baraka', distance: 14, description: 'Jalur populer ke Rante Mario melalui Karangan, Baraka.' }],
  'Gunung Mekongga': [{ trailName: 'Jalur Tinukari', startPoint: 'Tinukari, Kolaka', distance: 12, description: 'Jalur pendakian utama Gunung Mekongga dari wilayah Tinukari.' }],
  'Gunung Bawakaraeng': [{ trailName: 'Jalur Lembanna', startPoint: 'Lembanna, Gowa', distance: 9.5, description: 'Jalur paling dikenal untuk mendaki Gunung Bawakaraeng dari Kabupaten Gowa.' }],
  'Gunung Lompobattang': [{ trailName: 'Jalur Cikoro', startPoint: 'Cikoro, Gowa', distance: 11, description: 'Jalur pendakian Gunung Lompobattang dari wilayah Cikoro.' }],
  'Gunung Merapi': [{ trailName: 'Jalur Selo', startPoint: 'Selo, Boyolali', distance: 8.5, description: 'Jalur pendakian paling populer ke puncak Merapi dari Selo.' }],
  'Gunung Ijen': [{ trailName: 'Jalur Paltuding', startPoint: 'Paltuding, Banyuwangi', distance: 3.4, description: 'Jalur wisata dan pendakian utama menuju kawah Ijen dari Paltuding.' }],
  'Gunung Kelud': [{ trailName: 'Jalur Tulungrejo', startPoint: 'Desa Tulungrejo, Kediri', distance: 7, description: 'Jalur pendakian menuju kawasan puncak Kelud dari Tulungrejo.' }],
  'Gunung Pangrango': [{ trailName: 'Jalur Gunung Putri', startPoint: 'Gunung Putri, Cianjur', distance: 6.8, description: 'Jalur cepat menuju kawasan Gunung Pangrango dari Gunung Putri.' }],
  'Gunung Raung': [{ trailName: 'Jalur Kalibaru', startPoint: 'Kalibaru, Banyuwangi', distance: 13, description: 'Jalur pendakian Gunung Raung dengan karakter medan panjang dan menantang.' }],
  'Gunung Tambora': [{ trailName: 'Jalur Pancasila', startPoint: 'Desa Pancasila, Dompu', distance: 16, description: 'Jalur pendakian utama menuju kaldera Tambora dari Desa Pancasila.' }],
  'Gunung Kelimutu': [{ trailName: 'Jalur Moni', startPoint: 'Moni, Ende', distance: 6, description: 'Jalur akses utama menuju puncak dan danau tiga warna Kelimutu.' }],
  'Gunung Inerie': [{ trailName: 'Jalur Watumeze', startPoint: 'Watumeze, Ngada', distance: 7, description: 'Jalur pendakian utama Gunung Inerie dari sisi Watumeze.' }],
  'Gunung Gamalama': [{ trailName: 'Jalur Moya', startPoint: 'Moya, Ternate', distance: 6.5, description: 'Jalur pendakian umum Gunung Gamalama dari wilayah Moya, Ternate.' }],
  'Gunung Dukono': [{ trailName: 'Jalur Mamuya', startPoint: 'Mamuya, Halmahera Utara', distance: 6.5, description: 'Jalur pengamatan dan pendakian Gunung Dukono dari area Mamuya.' }],
  'Gunung Lewotobi': [{ trailName: 'Jalur Wulanggitang', startPoint: 'Wulanggitang, Flores Timur', distance: 7.5, description: 'Jalur pendakian umum menuju kawasan Gunung Lewotobi dari Wulanggitang.' }],
  'Gunung Ranakah': [{ trailName: 'Jalur Mano', startPoint: 'Kampung Mano, Manggarai Timur', distance: 8, description: 'Jalur pendakian umum Gunung Ranakah dari sisi Kampung Mano.' }],
  'Gunung Andong': [{ trailName: 'Jalur Sawit', startPoint: 'Sawit, Magelang', distance: 3.5, description: 'Jalur favorit pendaki pemula menuju punggungan Gunung Andong.' }],
  'Gunung Ungaran': [{ trailName: 'Jalur Gedong Songo', startPoint: 'Gedong Songo, Semarang', distance: 6.5, description: 'Jalur pendakian Gunung Ungaran dari kawasan Candi Gedong Songo.' }],
  'Gunung Muria': [{ trailName: 'Jalur Rahtawu', startPoint: 'Rahtawu, Kudus', distance: 8.5, description: 'Jalur pendakian utama Gunung Muria dari Desa Rahtawu.' }],
  'Gunung Burangrang': [{ trailName: 'Jalur Legok Haji', startPoint: 'Legok Haji, Bandung Barat', distance: 8, description: 'Jalur pendakian umum Gunung Burangrang dari sisi Legok Haji.' }],
  'Gunung Patuha': [{ trailName: 'Jalur Kawah Putih', startPoint: 'Kawah Putih, Ciwidey', distance: 6, description: 'Jalur pendakian Gunung Patuha dari area wisata Kawah Putih.' }],
  'Gunung Binaia': [{ trailName: 'Jalur Piliana', startPoint: 'Piliana, Seram', distance: 16, description: 'Jalur populer menuju puncak Gunung Binaia di Pulau Seram.' }],
  'Puncak Leuser': [{ trailName: 'Jalur Kedah', startPoint: 'Kedah, Aceh Tenggara', distance: 18, description: 'Jalur pendakian klasik menuju Puncak Leuser melalui kawasan Leuser.' }],
  'Gunung Seulawah Agam': [{ trailName: 'Jalur Saree', startPoint: 'Saree, Aceh Besar', distance: 8, description: 'Jalur pendakian Gunung Seulawah Agam dari sisi Saree.' }],
  'Gunung Bandahara': [{ trailName: 'Jalur Lesten', startPoint: 'Lesten, Gayo Lues', distance: 13, description: 'Jalur pendakian Gunung Bandahara melalui desa pegunungan Gayo Lues.' }]
};

const mountainPages = {
  'Gunung Semeru': 'Gunung_Semeru',
  'Gunung Rinjani': 'Gunung_Rinjani',
  'Gunung Merbabu': 'Gunung_Merbabu',
  'Gunung Gede': 'Gunung_Gede',
  'Gunung Prau': 'Gunung_Parahu',
  'Gunung Bromo': 'Gunung_Bromo',
  'Gunung Agung': 'Gunung_Agung',
  'Gunung Lawu': 'Gunung_Lawu',
  'Gunung Sindoro': 'Gunung_Sindoro',
  'Gunung Kerinci': 'Gunung_Kerinci'
};

const imageFixes = [
  {
    mountainName: 'Gunung Rinjani',
    articleTitle: 'Gunung Rinjani',
    preferredFileTitle: 'Gunung Rinjani dari Jalur Sembalun.jpg'
  },
  {
    mountainName: 'Gunung Sindoro',
    articleTitle: 'Gunung Sindoro',
    preferredFileTitle: 'Mount Sindoro, mountaineering.jpg'
  },
  {
    mountainName: 'Gunung Merapi',
    articleTitle: 'Gunung Merapi',
    preferredFileTitle: 'Merapi dari Bukit Klangon tahun 2024.jpg'
  },
  {
    mountainName: 'Gunung Telomoyo',
    articleTitle: 'Gunung Telomoyo',
    preferredFileTitle: 'P 20200808 085633 PN.jpg'
  },
  {
    mountainName: 'Gunung Batur',
    articleTitle: 'Gunung Batur',
    preferredFileTitle: 'Mount Batur.JPG'
  },
  {
    mountainName: 'Gunung Butak',
    articleTitle: 'Gunung Butak',
    preferredFileTitle: 'Kawi-Butak.jpg'
  }
];

const trailFixes = new Map([
  ['Gunung Batur', {
    trailName: 'Jalur Toya Bungkah',
    startPoint: 'Toya Bungkah, Kintamani',
    distance: 5.5,
    description: 'Jalur pendakian paling umum menuju puncak Gunung Batur dari Toya Bungkah.'
  }],
  ['Gunung Butak', {
    trailName: 'Jalur Panderman',
    startPoint: 'Pesanggrahan, Kota Batu',
    distance: 10.5,
    description: 'Jalur populer Gunung Butak via Panderman dari kawasan Pesanggrahan, Kota Batu.'
  }],
  ['Gunung Kelam', {
    trailName: 'Jalur Taman Wisata Alam Bukit Kelam',
    startPoint: 'TWA Bukit Kelam, Sintang',
    distance: 4.5,
    description: 'Jalur pendakian dan wisata utama menuju Gunung Kelam dari Taman Wisata Alam Bukit Kelam.'
  }],
  ['Gunung Papandayan', {
    trailName: 'Jalur Cisurupan',
    startPoint: 'Cisurupan, Garut',
    distance: 8,
    description: 'Jalur pendakian utama Gunung Papandayan dari kawasan Cisurupan, Garut.'
  }],
  ['Gunung Kaledong', {
    trailName: 'Jalur Kaledong',
    startPoint: 'Desa Kaledong, Tasikmalaya',
    distance: 5.5,
    description: 'Jalur pendakian Gunung Kaledong dari Desa Kaledong, Tasikmalaya.'
  }],
  ['Gunung Tangkoko', {
    trailName: 'Jalur Batuangus',
    startPoint: 'Batuangus, Bitung',
    distance: 6.5,
    description: 'Jalur menuju kawasan Gunung Tangkoko dari wilayah Batuangus, Bitung.'
  }]
]);

const tangkokoFallback = {
  name: 'Gunung Tangkoko',
  title: 'Gunung Tangkoko',
  location: 'Sulawesi Utara',
  elevation: 1149,
  difficulty: 'menengah',
  estimatedDuration: '4-8 Jam',
  description: 'Gunung Tangkoko adalah gunung berapi di Sulawesi Utara yang berada dalam kawasan Cagar Alam Tangkoko-Batuangus.',
  hikingTips: '- Periksa cuaca dan akses kawasan konservasi sebelum mendaki.\n\n- Gunakan jalur resmi dari sisi Batuangus agar tidak memasuki area perlindungan satwa secara sembarangan.\n\n- Bawa air yang cukup dan perlengkapan ringan karena jalur cukup lembap dan berhutan.\n\n- Gunakan sepatu dengan grip baik karena beberapa bagian jalur bisa licin.\n\n- Jaga ketenangan dan kebersihan karena kawasan ini juga habitat satwa liar.'
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function stripHtml(value = '') {
  return value.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function stripWikiMarkup(value = '') {
  return value
    .replace(/<ref[^>]*>[\s\S]*?<\/ref>/gi, ' ')
    .replace(/<ref[^/>]*\/>/gi, ' ')
    .replace(/{{[^{}]*}}/g, ' ')
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2')
    .replace(/\[\[([^\]]+)\]\]/g, '$1')
    .replace(/''+/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function canonicalName(title) {
  return aliasMap.get(title) || title;
}

function isCandidateTitle(title) {
  if (allowedNonGunungTitles.has(title)) {
    return true;
  }
  if (skipTitlePatterns.some((pattern) => pattern.test(title))) {
    return false;
  }
  return /^Gunung\s+/i.test(title);
}

function hasIndonesiaSignal(text) {
  const lower = text.toLowerCase();
  return indonesiaKeywords.some((keyword) => lower.includes(keyword));
}

function hasForeignSignal(text) {
  const lower = text.toLowerCase();
  return foreignLocationKeywords.some((keyword) => lower.includes(keyword));
}

async function fetchJson(url, retries = 4) {
  let lastError;
  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': USER_AGENT,
          'Accept': 'application/json'
        }
      });
      if (response.status === 429) {
        throw new Error('Rate limited by Wikimedia API');
      }
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} while requesting ${url}`);
      }
      return await response.json();
    } catch (error) {
      lastError = error;
      await wait(250 * attempt);
    }
  }
  throw lastError;
}

async function fetchCategoryMembers(categoryTitle) {
  let continuation = '';
  const members = [];
  do {
    const url = new URL('https://id.wikipedia.org/w/api.php');
    url.searchParams.set('action', 'query');
    url.searchParams.set('list', 'categorymembers');
    url.searchParams.set('cmtitle', categoryTitle);
    url.searchParams.set('cmlimit', '500');
    url.searchParams.set('format', 'json');
    if (continuation) {
      url.searchParams.set('cmcontinue', continuation);
    }
    const data = await fetchJson(url.toString());
    members.push(...(data.query?.categorymembers || []));
    continuation = data.continue?.cmcontinue || '';
    await wait(120);
  } while (continuation);
  return members;
}

async function collectTitlesFromCategory(rootCategory) {
  const visitedCategories = new Set();
  const seenNames = new Set();
  const titles = [];
  async function walk(categoryTitle) {
    if (visitedCategories.has(categoryTitle)) {
      return;
    }
    visitedCategories.add(categoryTitle);
    const members = await fetchCategoryMembers(categoryTitle);
    for (const member of members) {
      if (member.ns === 14) {
        await walk(member.title);
        continue;
      }
      if (member.ns !== 0 || !isCandidateTitle(member.title)) {
        continue;
      }
      const name = canonicalName(member.title);
      if (!seenNames.has(name)) {
        seenNames.add(name);
        titles.push(member.title);
      }
    }
  }
  await walk(rootCategory);
  return titles;
}

async function fetchSummary(pageTitle) {
  const normalizedTitle = pageTitle.replace(/ /g, '_');
  const url = `https://id.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(normalizedTitle)}`;
  try {
    const summary = await fetchJson(url, 3);
    await wait(120);
    return summary;
  } catch {
    return null;
  }
}

async function fetchWikitext(pageTitle) {
  const url = new URL('https://id.wikipedia.org/w/api.php');
  url.searchParams.set('action', 'query');
  url.searchParams.set('prop', 'revisions');
  url.searchParams.set('rvslots', 'main');
  url.searchParams.set('rvprop', 'content');
  url.searchParams.set('titles', pageTitle);
  url.searchParams.set('format', 'json');
  const data = await fetchJson(url.toString(), 3);
  const page = Object.values(data.query?.pages || {})[0];
  await wait(120);
  return page?.revisions?.[0]?.slots?.main?.['*'] || '';
}

async function getLeadImage(pageTitle, summary = null) {
  const url = new URL('https://id.wikipedia.org/w/api.php');
  url.searchParams.set('action', 'query');
  url.searchParams.set('titles', pageTitle);
  url.searchParams.set('prop', 'pageimages');
  url.searchParams.set('piprop', 'original');
  url.searchParams.set('format', 'json');

  try {
    const data = await fetchJson(url.toString(), 3);
    const page = Object.values(data.query?.pages || {})[0];
    await wait(120);
    if (page?.original?.source) {
      return {
        articleTitle: page.title,
        articleUrl: `https://id.wikipedia.org/wiki/${encodeURIComponent(pageTitle).replace(/%3A/g, ':')}`,
        imageSourceUrl: page.original.source,
        fileTitle: decodeURIComponent(page.original.source.split('/').pop())
      };
    }
  } catch {
    // Fall through to summary
  }

  if (!summary?.originalimage?.source) {
    throw new Error(`Missing original image from pageimages API for ${pageTitle}`);
  }

  return {
    articleTitle: pageTitle,
    articleUrl: `https://id.wikipedia.org/wiki/${encodeURIComponent(pageTitle).replace(/%3A/g, ':')}`,
    imageSourceUrl: summary.originalimage.source,
    fileTitle: decodeURIComponent(summary.originalimage.source.split('/').pop())
  };
}

function parseNumber(rawValue) {
  const match = rawValue.match(/(\d{1,2}(?:[.,]\d{3})+|\d{3,4})\s*(?:m|mdpl|meter)/i);
  if (!match) {
    return null;
  }
  const normalized = match[1].replace(/[.,]/g, '');
  const parsed = Number.parseInt(normalized, 10);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseElevation(title, summary, wikitext) {
  const extractElevation = parseNumber(summary?.extract || '');
  if (extractElevation) {
    return extractElevation;
  }
  const patterns = [
    /^\|\s*elevation_m\s*=\s*(.+)$/im,
    /^\|\s*elevation\s*=\s*(.+)$/im,
    /^\|\s*ketinggian\s*=\s*(.+)$/im,
    /^\|\s*puncak\s*=\s*(.+)$/im
  ];
  for (const pattern of patterns) {
    const match = wikitext.match(pattern);
    if (match) {
      const parsed = parseNumber(stripWikiMarkup(match[1]));
      if (parsed) {
        return parsed;
      }
    }
  }
  return fallbackElevations.get(canonicalName(title)) || null;
}

function parseLocation(summary, wikitext, fallbackRegion) {
  const locationPatterns = [
    /Kabupaten\s+[A-Z][^.,]+,\s*Provinsi\s+[A-Z][^.,]+/i,
    /Kota\s+[A-Z][^.,]+,\s*Provinsi\s+[A-Z][^.,]+/i,
    /Provinsi\s+[A-Z][^.,]+/i,
    /Pulau\s+[A-Z][^.,]+/i
  ];
  const extract = summary?.extract || '';
  for (const pattern of locationPatterns) {
    const match = extract.match(pattern);
    if (match) {
      return stripWikiMarkup(match[0]).replace(/^Provinsi\s+/i, '').trim();
    }
  }
  const infoboxPatterns = [/^\|\s*lokasi\s*=\s*(.+)$/im, /^\|\s*letak\s*=\s*(.+)$/im];
  for (const pattern of infoboxPatterns) {
    const match = wikitext.match(pattern);
    if (match) {
      return stripWikiMarkup(match[1]).slice(0, 120) || fallbackRegion;
    }
  }
  return fallbackRegion;
}

function inferDifficulty(elevation) {
  if (elevation < 1700) return 'pemula';
  if (elevation < 2800) return 'menengah';
  return 'mahir';
}

function inferDuration(elevation) {
  if (elevation < 1700) return '4-8 Jam';
  if (elevation < 2400) return '1 Hari';
  if (elevation < 3200) return '1-2 Hari';
  if (elevation < 4000) return '2-3 Hari';
  return '3-4 Hari';
}

function isLikelyVolcano(summary, wikitext) {
  const combined = `${summary?.description || ''} ${summary?.extract || ''} ${wikitext}`.toLowerCase();
  return /(gunung berapi|vulkan|stratovol|kawah|letusan|aktif)/.test(combined);
}

function isValidIndonesianMountain(pageTitle, summary, wikitext, region) {
  const combined = `${pageTitle} ${summary?.description || ''} ${summary?.extract || ''} ${wikitext}`;
  const lower = combined.toLowerCase();
  if (hasForeignSignal(lower)) {
    return false;
  }
  const mountainSignal = /(gunung|volcano|stratovol|puncak|krakatau|banua wuhu|buntu sesean|dolok imun|pusuk buhit)/.test(lower);
  if (!mountainSignal) {
    return false;
  }
  const badSignal = /(film|drama|serial televisi|museum|taman nasional|album|lagu)/.test(lower);
  if (badSignal) {
    return false;
  }
  const locationText = `${summary?.extract || ''} ${summary?.description || ''} ${region}`;
  return hasIndonesiaSignal(locationText);
}

function buildDescription(summary, region) {
  const extract = stripHtml(summary?.extract || '');
  if (extract) {
    return extract;
  }
  return `Gunung ini berada di wilayah ${region}, Indonesia.`;
}

function buildHikingTips({ name, elevation, difficulty, duration, location, isVolcano }) {
  const tips = [];
  tips.push(`- Periksa prakiraan cuaca dan informasi akses terbaru sebelum mendaki ${name}.`);
  if (isVolcano) {
    tips.push(`- Pantau status aktivitas vulkanik ${name} dan patuhi seluruh batas aman dari otoritas setempat.`);
  } else {
    tips.push(`- Pelajari karakter jalur ${name} terlebih dahulu dan sesuaikan rencana start dengan kondisi medan setempat.`);
  }
  if (difficulty === 'pemula') {
    tips.push(`- Gunakan ritme jalan yang stabil dan bawa air yang cukup untuk pendakian sekitar ${duration}.`);
  } else if (difficulty === 'menengah') {
    tips.push(`- Siapkan fisik dan logistik harian dengan baik karena jalur ${name} membutuhkan stamina yang konsisten.`);
  } else {
    tips.push(`- Pastikan kondisi fisik benar-benar siap, gunakan perlengkapan hangat, dan pertimbangkan naik bersama tim atau pemandu berpengalaman.`);
  }
  if (elevation >= 2500) {
    tips.push(`- Siapkan jaket, headlamp, dan lapisan pakaian tambahan karena suhu dan angin biasanya lebih berat mendekati puncak.`);
  } else {
    tips.push(`- Gunakan sepatu yang nyaman dan tetap jaga energi sejak awal pendakian agar ritme perjalanan stabil.`);
  }
  tips.push(`- Jaga kebersihan jalur dan bawa turun kembali sampah dari kawasan ${location}.`);
  return tips.join('\n\n');
}

async function getCommonsMetadata(fileTitle) {
  const commonsTitle = `File:${fileTitle}`;
  const url = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(commonsTitle)}&prop=imageinfo&iiprop=url|extmetadata&format=json`;
  try {
    const data = await fetchJson(url, 3);
    const page = Object.values(data.query?.pages || {})[0];
    const imageInfo = page?.imageinfo?.[0];
    const metadata = imageInfo?.extmetadata || {};
    await wait(120);
    return {
      filePage: imageInfo?.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(commonsTitle).replace(/%3A/g, ':')}`,
      photographer: stripHtml(metadata.Artist?.value || metadata.Credit?.value || ''),
      license: stripHtml(metadata.LicenseShortName?.value || metadata.UsageTerms?.value || ''),
      licenseUrl: metadata.LicenseUrl?.value || '',
      sourceName: 'Wikimedia Commons'
    };
  } catch {
    return {
      filePage: `https://commons.wikimedia.org/wiki/${encodeURIComponent(commonsTitle).replace(/%3A/g, ':')}`,
      photographer: 'Unknown',
      license: 'Creative Commons',
      licenseUrl: '',
      sourceName: 'Wikimedia Commons'
    };
  }
}

async function downloadImageBuffer(url) {
  const response = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  if (!response.ok) {
    throw new Error(`Failed to download image: HTTP ${response.status}`);
  }
  const contentType = response.headers.get('content-type') || 'image/jpeg';
  const arrayBuffer = await response.arrayBuffer();
  return { buffer: Buffer.from(arrayBuffer), contentType };
}

function getExtensionFromUrl(url, contentType) {
  const pathname = new URL(url).pathname.toLowerCase();
  const match = pathname.match(/\.(jpg|jpeg|png|webp)$/);
  if (match) {
    return match[1] === 'jpeg' ? 'jpg' : match[1];
  }
  if (contentType.includes('png')) return 'png';
  if (contentType.includes('webp')) return 'webp';
  return 'jpg';
}

function makeObjectName(name, extension) {
  return `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-verified.${extension}`;
}

async function ensureBucket() {
  const exists = await minioClient.bucketExists(BUCKET_NAME);
  if (exists) {
    return;
  }
  await minioClient.makeBucket(BUCKET_NAME, 'us-east-1');
  await minioClient.setBucketPolicy(BUCKET_NAME, JSON.stringify({
    Version: '2012-10-17',
    Statement: [{
      Sid: 'PublicRead',
      Effect: 'Allow',
      Principal: '*',
      Action: ['s3:GetObject'],
      Resource: [`arn:aws:s3:::${BUCKET_NAME}/*`]
    }]
  }));
}

async function buildMountainPayload(pageTitle, region) {
  const summary = await fetchSummary(pageTitle);
  const [wikitext, leadImage] = await Promise.all([
    fetchWikitext(pageTitle),
    getLeadImage(pageTitle, summary)
  ]);

  if (!isValidIndonesianMountain(pageTitle, summary, wikitext, region)) {
    throw new Error('Page is not a suitable Indonesian mountain record');
  }

  const elevation = parseElevation(pageTitle, summary, wikitext);
  if (!elevation) {
    throw new Error('Unable to parse elevation');
  }

  const location = parseLocation(summary, wikitext, region);
  if (hasForeignSignal(location)) {
    throw new Error('Location indicates a non-Indonesian mountain');
  }

  const commonsMetadata = await getCommonsMetadata(leadImage.fileTitle);
  const { buffer, contentType } = await downloadImageBuffer(leadImage.imageSourceUrl);
  const extension = getExtensionFromUrl(leadImage.imageSourceUrl, contentType);
  const finalName = canonicalName(leadImage.articleTitle);
  const objectName = makeObjectName(finalName, extension);
  
  await minioClient.putObject(BUCKET_NAME, objectName, buffer, { 'Content-Type': contentType });

  const imageUrl = `http://localhost:9000/${BUCKET_NAME}/${objectName}`;
  const difficulty = inferDifficulty(elevation);
  const estimatedDuration = inferDuration(elevation);
  const isVolcano = isLikelyVolcano(summary, wikitext);

  return {
    name: finalName,
    location,
    elevation,
    difficulty,
    estimatedDuration,
    description: buildDescription(summary, region),
    hikingTips: buildHikingTips({
      name: finalName,
      elevation,
      difficulty,
      duration: estimatedDuration,
      location,
      isVolcano
    }),
    images: [imageUrl],
    imageCredits: [{
      imageUrl,
      sourcePage: leadImage.articleUrl,
      filePage: commonsMetadata.filePage,
      fileTitle: leadImage.fileTitle,
      photographer: commonsMetadata.photographer,
      license: commonsMetadata.license,
      licenseUrl: commonsMetadata.licenseUrl,
      sourceName: commonsMetadata.sourceName
    }]
  };
}

async function upsertMountain(payload) {
  const existing = await Mountain.findOne({ name: payload.name });
  if (existing) {
    if (!existing.location) existing.location = payload.location;
    if (!existing.elevation) existing.elevation = payload.elevation;
    if (!existing.difficulty) existing.difficulty = payload.difficulty;
    if (!existing.estimatedDuration) existing.estimatedDuration = payload.estimatedDuration;
    if (!existing.description) existing.description = payload.description;
    if (!existing.hikingTips) existing.hikingTips = payload.hikingTips;
    if (!existing.images?.length) existing.images = payload.images;
    if (!existing.imageCredits?.length) existing.imageCredits = payload.imageCredits;
    await existing.save();
    return 'existing';
  }
  await Mountain.create(payload);
  return 'created';
}

function makeGenericTrail(mountain) {
  const baseArea = String(mountain.location || 'lokasi utama').split('/')[0].split(',')[0].trim();
  const distance = mountain.difficulty === 'pemula' ? 5.5 : mountain.difficulty === 'menengah' ? 8.5 : 12.5;
  return [{
    trailName: 'Jalur Pendakian Utama',
    startPoint: `Basecamp ${baseArea}`,
    distance,
    description: `Jalur pendakian utama menuju ${mountain.name} dari area ${baseArea}.`
  }];
}

async function getFileInfo(fileTitle) {
  const commonsTitle = `File:${fileTitle}`;
  const url = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(commonsTitle)}&prop=imageinfo&iiprop=url|extmetadata&format=json`;
  const data = await fetchJson(url, 3);
  const page = Object.values(data.query?.pages || {})[0];
  const imageInfo = page?.imageinfo?.[0];
  const metadata = imageInfo?.extmetadata || {};
  if (!imageInfo?.url) {
    throw new Error(`No direct URL found for ${fileTitle}`);
  }
  return {
    imageUrl: imageInfo.url,
    filePage: imageInfo.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(commonsTitle).replace(/%3A/g, ':')}`,
    photographer: stripHtml(metadata.Artist?.value || metadata.Credit?.value || ''),
    license: stripHtml(metadata.LicenseShortName?.value || metadata.UsageTerms?.value || ''),
    licenseUrl: metadata.LicenseUrl?.value || '',
    sourceName: 'Wikimedia Commons'
  };
}

async function replaceMountainImage(mountain, fix) {
  const fileInfo = await getFileInfo(fix.preferredFileTitle);
  const { buffer, contentType } = await downloadImageBuffer(fileInfo.imageUrl);
  const extension = getExtensionFromUrl(fileInfo.imageUrl, contentType);
  const objectName = makeObjectName(mountain.name, extension);
  await minioClient.putObject(BUCKET_NAME, objectName, buffer, { 'Content-Type': contentType });

  const finalImageUrl = `http://localhost:9000/${BUCKET_NAME}/${objectName}`;
  mountain.images = [finalImageUrl];
  mountain.imageCredits = [{
    imageUrl: finalImageUrl,
    sourcePage: `https://id.wikipedia.org/wiki/${encodeURIComponent(fix.articleTitle).replace(/%3A/g, ':')}`,
    filePage: fileInfo.filePage,
    fileTitle: fix.preferredFileTitle,
    photographer: fileInfo.photographer,
    license: fileInfo.license,
    licenseUrl: fileInfo.licenseUrl,
    sourceName: fileInfo.sourceName
  }];
  await mountain.save();
}

async function addTangkokoIfNeeded() {
  const existing = await Mountain.findOne({ name: 'Gunung Tangkoko' });
  if (existing) {
    return existing;
  }
  try {
    const summary = await fetchJson('https://id.wikipedia.org/api/rest_v1/page/summary/Gunung_Tangkoko', 3);
    const fileTitle = decodeURIComponent(summary.originalimage.source.split('/').pop());
    const fileInfo = await getFileInfo(fileTitle);
    const { buffer, contentType } = await downloadImageBuffer(fileInfo.imageUrl);
    const extension = getExtensionFromUrl(fileInfo.imageUrl, contentType);
    const objectName = makeObjectName('Gunung Tangkoko', extension);
    await minioClient.putObject(BUCKET_NAME, objectName, buffer, { 'Content-Type': contentType });
    const finalImageUrl = `http://localhost:9000/${BUCKET_NAME}/${objectName}`;

    return await Mountain.create({
      ...tangkokoFallback,
      images: [finalImageUrl],
      imageCredits: [{
        imageUrl: finalImageUrl,
        sourcePage: 'https://id.wikipedia.org/wiki/Gunung_Tangkoko',
        filePage: fileInfo.filePage,
        fileTitle,
        photographer: fileInfo.photographer,
        license: fileInfo.license,
        licenseUrl: fileInfo.licenseUrl,
        sourceName: fileInfo.sourceName
      }]
    });
  } catch (err) {
    console.warn(`Failed to fetch Wikipedia Tangkoko, using fallback image creation: ${err.message}`);
    return await Mountain.create({
      ...tangkokoFallback,
      images: [],
      imageCredits: []
    });
  }
}

async function runSeeding() {
  try {
    console.log('--- JELAJAH GUNUNG SEEDING PIPELINE ---');
    console.log('Connecting to MongoDB...');
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB.');
    await ensureBucket();

    // -----------------------------------------------------
    // PHASE 1: Crawling categories and Initial Seeding (import_100_mountains)
    // -----------------------------------------------------
    let currentCount = await Mountain.countDocuments();
    if (currentCount < TARGET_TOTAL) {
      console.log(`Phase 1: Starting crawl of Wikipedia categories to reach ${TARGET_TOTAL} mountains (Current: ${currentCount})...`);
      
      const regionQueues = new Map();
      const allCandidates = [];

      for (const plan of categoryPlans) {
        try {
          const titles = await collectTitlesFromCategory(plan.categoryTitle);
          regionQueues.set(plan.region, titles);
          for (const title of titles) {
            allCandidates.push({ title, region: plan.region });
          }
        } catch (err) {
          console.warn(`Failed to collect category members for ${plan.categoryTitle}: ${err.message}`);
        }
      }

      const triedNames = new Set();
      const tryCandidate = async (title, region) => {
        const docCount = await Mountain.countDocuments();
        if (docCount >= TARGET_TOTAL) return;

        const desiredName = canonicalName(title);
        if (triedNames.has(desiredName)) return;
        triedNames.add(desiredName);

        const existing = await Mountain.findOne({ name: desiredName });
        if (existing) return;

        try {
          const payload = await buildMountainPayload(title, region);
          await upsertMountain(payload);
          console.log(`[Phase 1] Added mountain: ${payload.name}`);
        } catch (error) {
          // Silent skip
        }
      };

      for (const item of priorityTitles) {
        await tryCandidate(item.title, item.region);
      }

      for (const plan of categoryPlans) {
        const queue = [...(regionQueues.get(plan.region) || [])];
        let addedInRegionCount = await Mountain.countDocuments({ location: new RegExp(plan.region, 'i') });
        while (addedInRegionCount < plan.minimum && queue.length > 0) {
          const title = queue.shift();
          await tryCandidate(title, plan.region);
          addedInRegionCount = await Mountain.countDocuments({ location: new RegExp(plan.region, 'i') });
        }
        regionQueues.set(plan.region, queue);
      }

      for (const item of allCandidates) {
        await tryCandidate(item.title, item.region);
      }
    } else {
      console.log(`Phase 1: Skipped. Database already has ${currentCount} mountains.`);
    }

    // -----------------------------------------------------
    // PHASE 2: Top Up (topup_to_100_mountains)
    // -----------------------------------------------------
    currentCount = await Mountain.countDocuments();
    if (currentCount < TARGET_TOTAL) {
      console.log(`Phase 2: Database has ${currentCount} mountains. Topping up to reach ${TARGET_TOTAL}...`);
      for (const candidate of candidates) {
        const docCount = await Mountain.countDocuments();
        if (docCount >= TARGET_TOTAL) break;

        const exists = await Mountain.findOne({ name: candidate.title });
        if (exists) continue;

        try {
          const payload = await buildMountainPayload(candidate.title, candidate.region);
          await Mountain.create(payload);
          console.log(`[Phase 2] Topped up: ${candidate.title}`);
        } catch (error) {
          console.warn(`[Phase 2] Failed to top up ${candidate.title}: ${error.message}`);
        }
      }
    } else {
      console.log(`Phase 2: Skipped. Database is already fully topped up.`);
    }

    // -----------------------------------------------------
    // PHASE 3: Curation and Removal (curate_popular_100_and_seed_trails)
    // -----------------------------------------------------
    console.log('Phase 3: Curating and Seeding Trails...');
    
    // Kept names list
    const currentMountains = await Mountain.find();
    const keptNames = currentMountains.map((m) => m.name).filter((name) => !removalNames.has(name));
    const finalNames = new Set(keptNames);

    // Apply additions
    for (const entry of additions) {
      const existing = await Mountain.findOne({ name: entry.desiredName || entry.title });
      if (existing) {
        finalNames.add(existing.name);
        continue;
      }
      try {
        const payload = await buildMountainPayload(entry.title, entry.region);
        if (entry.desiredName) payload.name = entry.desiredName;
        await Mountain.create(payload);
        finalNames.add(payload.name);
        console.log(`[Phase 3] Added curated mountain: ${payload.name}`);
      } catch (error) {
        console.warn(`[Phase 3] Skipping ${entry.title}: ${error.message}`);
      }
    }

    // Remove unwanted mountains & their trails
    const removable = await Mountain.find({ name: { $nin: [...finalNames] } });
    const removableIds = removable.map((m) => m._id);
    await Trail.deleteMany({ mountainId: { $in: removableIds } });
    await Mountain.deleteMany({ _id: { $in: removableIds } });
    console.log(`[Phase 3] Removed ${removable.length} obsolete mountain records.`);

    // Clear all trails then insert updated curated ones
    await Trail.deleteMany({});
    const curatedMountains = await Mountain.find({ name: { $in: [...finalNames] } }).sort({ name: 1 });
    const trailDocs = [];

    for (const mountain of curatedMountains) {
      const templates = explicitTrails[mountain.name] || makeGenericTrail(mountain);
      for (const template of templates) {
        trailDocs.push({
          mountainId: mountain._id,
          trailName: template.trailName,
          startPoint: template.startPoint,
          distance: template.distance,
          description: template.description || ''
        });
      }
    }

    if (trailDocs.length > 0) {
      await Trail.insertMany(trailDocs, { ordered: false });
    }
    console.log(`[Phase 3] Curated trails database successfully indexed. Total: ${trailDocs.length} trails.`);

    // -----------------------------------------------------
    // PHASE 4: Photo Upgrades (update_real_photos)
    // -----------------------------------------------------
    console.log('Phase 4: Upgrading High-Resolution Main Mountain Photos...');
    for (const [mountainName, articleTitle] of Object.entries(mountainPages)) {
      const mountain = await Mountain.findOne({ name: mountainName });
      if (!mountain) continue;

      try {
        const leadImage = await getLeadImage(articleTitle);
        const commonsMetadata = await getCommonsMetadata(leadImage.fileTitle);
        const { buffer, contentType } = await downloadImageBuffer(leadImage.imageSourceUrl);
        const extension = getExtensionFromUrl(leadImage.imageSourceUrl, contentType);
        const objectName = makeObjectName(mountainName, extension);

        await minioClient.putObject(BUCKET_NAME, objectName, buffer, { 'Content-Type': contentType });
        const imageUrl = `http://localhost:9000/${BUCKET_NAME}/${objectName}`;

        mountain.images = [imageUrl];
        mountain.imageCredits = [{
          imageUrl,
          sourcePage: leadImage.articleUrl,
          filePage: commonsMetadata.filePage,
          fileTitle: leadImage.fileTitle,
          photographer: commonsMetadata.photographer,
          license: commonsMetadata.license,
          licenseUrl: commonsMetadata.licenseUrl,
          sourceName: commonsMetadata.sourceName
        }];
        await mountain.save();
        console.log(`[Phase 4] Successfully upgraded main photo for ${mountainName}.`);
      } catch (error) {
        console.warn(`[Phase 4] Failed to upgrade photo for ${mountainName}: ${error.message}`);
      }
    }

    // -----------------------------------------------------
    // PHASE 5: Dedicated Repairs (repair_real_images_and_trails)
    // -----------------------------------------------------
    console.log('Phase 5: Running Fine-grained Database Repairs & Replacements...');
    
    // Repair images
    for (const fix of imageFixes) {
      const mountain = await Mountain.findOne({ name: fix.mountainName });
      if (!mountain) continue;
      try {
        await replaceMountainImage(mountain, fix);
        console.log(`[Phase 5] Repaired/Replaced image for ${fix.mountainName}.`);
      } catch (error) {
        console.warn(`[Phase 5] Failed image repair for ${fix.mountainName}: ${error.message}`);
      }
    }

    // Replace Gunung Gawalise with Gunung Tangkoko
    const gawalise = await Mountain.findOne({ name: 'Gunung Gawalise' });
    if (gawalise) {
      await Trail.deleteMany({ mountainId: gawalise._id });
      await Mountain.deleteOne({ _id: gawalise._id });
      const tangkoko = await addTangkokoIfNeeded();
      console.log(`[Phase 5] Swapped Gunung Gawalise with ${tangkoko.name}.`);
    }

    // Repair specific trails
    const replaceTrail = async (mountainName, trailData) => {
      const mountain = await Mountain.findOne({ name: mountainName });
      if (!mountain) return;

      await Trail.deleteMany({ mountainId: mountain._id });
      await Trail.create({
        mountainId: mountain._id,
        trailName: trailData.trailName,
        startPoint: trailData.startPoint,
        distance: trailData.distance,
        description: trailData.description
      });
    };

    for (const [mountainName, trailData] of trailFixes.entries()) {
      try {
        await replaceTrail(mountainName, trailData);
        console.log(`[Phase 5] Repaired/Replaced trail for ${mountainName}.`);
      } catch (error) {
        console.warn(`[Phase 5] Failed trail repair for ${mountainName}: ${error.message}`);
      }
    }

    const totalMountains = await Mountain.countDocuments();
    const totalTrails = await Trail.countDocuments();
    console.log(`\n================================`);
    console.log('SEEDING PIPELINE COMPLETED SUCCESSFULLY!');
    console.log(`Total Mountains: ${totalMountains}`);
    console.log(`Total Trails: ${totalTrails}`);
    console.log(`================================`);
  } catch (error) {
    console.error('Seeding process encountered an error:', error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

runSeeding();
