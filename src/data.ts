import { MenuItem } from './types';

export const INITIAL_MENU: MenuItem[] = [
  // Yiyecekler - Çorbalar & Başlangıçlar
  {
    id: 'f1',
    name: 'Süzme Mercimek Çorbası',
    price: 75,
    category: 'yiyecek',
    subCategory: 'Başlangıçlar',
    description: 'Kurutulmuş tereyağlı tere ekmeği ve limon ile sıcak servis edilir.',
    emoji: '🥣'
  },
  {
    id: 'f2',
    name: 'İçli Köfte (Adet)',
    price: 55,
    category: 'yiyecek',
    subCategory: 'Başlangıçlar',
    description: 'Özel baharatlı kıyma doldurulmuş, çıtır dış harçlı enfes ara sıcak.',
    emoji: '🧆'
  },
  // Yiyecekler - Kebaplar & Ana Yemekler
  {
    id: 'f3',
    name: 'Geleneksel Adana Kebap',
    price: 280,
    category: 'yiyecek',
    subCategory: 'Ana Yemekler',
    description: 'Zırhta çekilmiş kuzu kıyması, sumaklı soğan ve közlenmiş biber eşliğinde.',
    emoji: '🍢'
  },
  {
    id: 'f4',
    name: 'Urfa Kebap (Acısız)',
    price: 275,
    category: 'yiyecek',
    subCategory: 'Ana Yemekler',
    description: 'Özel marinasyonlu zırh kıyması, lavaş ve bulgur pilavı ile.',
    emoji: '🍢'
  },
  {
    id: 'f5',
    name: 'Izgara Kasap Köfte',
    price: 220,
    category: 'yiyecek',
    subCategory: 'Ana Yemekler',
    description: 'Mevsim yeşillikleri, közlenmiş domates ve patates kızartması ile.',
    emoji: '🥩'
  },
  {
    id: 'f6',
    name: 'Yoğurtlu Tavuk Şiş',
    price: 210,
    category: 'yiyecek',
    subCategory: 'Ana Yemekler',
    description: 'Terbiyeli tavuk göğsü, tava yoğurdu ve tırnak pide yatağında tereyağlı sos ile.',
    emoji: '🍗'
  },
  // Yiyecekler - Pide & Lahmacun & Fast Food
  {
    id: 'f7',
    name: 'Çıtır Lahmacun',
    price: 90,
    category: 'yiyecek',
    subCategory: 'Pide & Lahmacun',
    description: 'Klasik harçlı çıtır hamur, yanında roka, maydanoz ve limon dilimleri.',
    emoji: '🍕'
  },
  {
    id: 'f8',
    name: 'Karadeniz Karışık Pide',
    price: 240,
    category: 'yiyecek',
    subCategory: 'Pide & Lahmacun',
    description: 'Kuşbaşılı, kıymalı ve kaşarlı tereyağlı geleneksel açık pide.',
    emoji: '🍕'
  },
  {
    id: 'f9',
    name: 'Özel Kasap Burger',
    price: 230,
    category: 'yiyecek',
    subCategory: 'Sokak Lezzetleri',
    description: '150g ev yapımı burger köftesi, karamelize soğan, cheddar peyniri ve patates.',
    emoji: '🍔'
  },
  {
    id: 'f10',
    name: 'Çıtır Tavuk Sepeti',
    price: 180,
    category: 'yiyecek',
    subCategory: 'Sokak Lezzetleri',
    description: 'Pane kaplı çıtır tavuk dilimleri, parmak patates ve özel dip soslar.',
    emoji: '🍟'
  },
  // Yiyecekler - Tatlılar
  {
    id: 'f11',
    name: 'Hatay Künefesi',
    price: 130,
    category: 'yiyecek',
    subCategory: 'Tatlılar',
    description: 'Hatay peynirli, bol şerbetli ve Antep fıstıklı sıcak porsiyon.',
    emoji: '🥞'
  },
  {
    id: 'f12',
    name: 'Hafif Fırın Sütlaç',
    price: 90,
    category: 'yiyecek',
    subCategory: 'Tatlılar',
    description: 'Üzeri fırınlanmış, fındık içi parçacıkları ile süslenmiş klasik tatlı.',
    emoji: '🍧'
  },

  // İçecekler - Soğuklar
  {
    id: 'd1',
    name: 'Yayık Ayranı',
    price: 35,
    category: 'icecek',
    subCategory: 'Soğuk İçecekler',
    description: 'Bol köpüklü, soğuk ve taze tuzlu süzme ayran.',
    emoji: '🥛'
  },
  {
    id: 'd2',
    name: 'Kutu İçecek (Cola/Fanta)',
    price: 45,
    category: 'icecek',
    subCategory: 'Soğuk İçecekler',
    description: '330ml kutu gazlı içecek seçenekleri.',
    emoji: '🥤'
  },
  {
    id: 'd3',
    name: 'Acılı/Acısız Şalgam Suyu',
    price: 35,
    category: 'icecek',
    subCategory: 'Soğuk İçecekler',
    description: 'Doğal fermentasyon Adana şalgamı.',
    emoji: '🍷'
  },
  {
    id: 'd4',
    name: 'Ev Yapımı Buzlu Çay',
    price: 50,
    category: 'icecek',
    subCategory: 'Soğuk İçecekler',
    description: 'Şeftali veya Limon aramolu, nane yaprağı ve limon dilimi eşliğinde.',
    emoji: '🍹'
  },
  {
    id: 'd5',
    name: 'Maden Suyu',
    price: 25,
    category: 'icecek',
    subCategory: 'Soğuk İçecekler',
    description: 'Sade doğal maden suyu.',
    emoji: '🍾'
  },
  {
    id: 'd6',
    name: 'Cam Şişe Su (330ml)',
    price: 20,
    category: 'icecek',
    subCategory: 'Soğuk İçecekler',
    description: 'Soğuk cam şişe içme suyu.',
    emoji: '💧'
  },
  // İçecekler - Sıcaklar
  {
    id: 'd7',
    name: 'Geleneksel Türk Kahvesi',
    price: 60,
    category: 'icecek',
    subCategory: 'Sıcak İçecekler',
    description: 'Çifte kavrulmuş Türk kahvesi, çifte kavrulmuş lokum ve su ile servis edilir.',
    emoji: '☕'
  },
  {
    id: 'd8',
    name: 'Büyük Taze Demleme Çay',
    price: 25,
    category: 'icecek',
    subCategory: 'Sıcak İçecekler',
    description: 'Karadeniz harmanından demlenmiş, taze ince belli bardak çay.',
    emoji: '🍵'
  }
];
