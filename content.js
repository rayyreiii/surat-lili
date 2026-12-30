// Shared defaults. Put fork-specific changes in custom.js to keep future merges simple.
// {name} and {from} will use recipient and sender, respectively.
window.letter = {
  recipient: "sayang",
  sender: "aku",
  year: "2027",
  words: {
    greeting: "Happy New Year", salutation: "For you,", signoff: "With love,",
    open: "Buka surat", wish: "Satu harapanku", playlist: "Our playlist",
    memories: "Favorite memories", bouquet: "Lilies for you",
    yes: "Yes", time: "I think I need more time 🙁"
  },
  coverNote: "Ada surat kecil buat kamu di awal tahun ini.",
  newYear: {
    title: "Happy New Year, cantik",
    text: "Hai, {name}.\n\nDari semua hal yang aku tunggu di tahun baru ini, salah satunya sederhana banget. Aku pengin denger kamu bilang, “Eh, aku mau cerita.”\n\nI’m all ears, buby. Ceritain yang seru, yang bikin capek, sampai hal kecil yang bikin kamu ketawa sendiri."
  },
  wish: "Semoga tahun ini lembut sama kamu. Semoga kita punya banyak waktu buat hal-hal kecil seperti itu.",
  playlistNote: "Kalau kamu mau, putar satu sambil baca suratku.",
  playlistUrl: "",
  tracks: [
    { title: "Midnight Lilies", artist: "Piano", src: "audio/lilies.mp3", art: 2 },
    { title: "Paper Stars", artist: "Music box", src: "audio/paper.mp3", art: 1 },
    { title: "Sunday Morning", artist: "Acoustic", src: "audio/dawn.mp3", art: 0 }
  ],
  // Framing is [horizontal position %, vertical position %, zoom %].
  showCaptions: false,
  prints: [
    {title:"Aurel · pita", photo:"photos/aurel-bow.png", frame:[50,30,100],art:1,caption:""},
    {title:"Aurel · stroberi", photo:"photos/aurel-strawberry.png", frame:[50,35,100],art:2,caption:""}
  ],
  sky: {
    title:"I love u in every universe", text:"Kalau kita ketemu lagi di server lain, aku tetep nyari kamu duluan.",
    names: [
      {title:"sayang",text:"Kembang apinya udah habis. Aku masih pengin duduk di sebelah kamu."},
      {title:"cantik",text:"Aku suka cara kamu senyum pas lagi iseng pakai filter."},
      {title:"buby",text:"Lagunya udah selesai. Mau joget satu lagu lagi sama aku?"},
      {title:"gemesku",text:"Topi merah, kacamata merah, terus tiba-tiba ada kumisnya juga."},
      {title:"manisku",text:"Hati kecil dari dua jari kamu itu boleh aku simpen, kan?"},
      {title:"princessku",text:"Dari semua dunia yang bisa aku bayangin, favoritku yang ada kamu."}
    ]
  },
  portraits: [
    {title:"Potret 1", photo:"photos/orbit-1.webp",art:0,portrait:true,caption:""},
    {title:"Potret 2", photo:"photos/orbit-2.webp",art:0,portrait:true,caption:""},
    { title: "Kumis favoritku", photo: "photos/kumis.webp", video: "photos/kumis.mp4", art: 0, portrait: true, silent: true,
      caption: "Aku udah coba lihat ini tanpa ketawa. Terus kamu muncul pakai topi beruang sama kumis itu. Ya udah, aku kalah, gemesku." },
    {title:"Potret 4", photo:"photos/orbit-4.webp",art:0,portrait:true,caption:""},
    {title:"Potret 5", photo:"photos/orbit-5.webp",art:0,portrait:true,caption:""},
    {title:"Potret 6", photo:"photos/orbit-6.webp",art:0,portrait:true,caption:""},
    {title:"Potret 3", photo:"photos/orbit-3.webp",art:0,portrait:true,caption:""},
    { title: "One little heart", photo: "photos/heart.webp", video: "photos/heart.mp4", art: 2, portrait: true, silent: true,
      caption: "Di antara semua foto kamu, aku paling suka yang terakhir. Hati kecil dari dua jari kamu itu, boleh aku simpan, cantik?" },
    {title:"Potret 8", photo:"photos/orbit-8.webp",art:0,portrait:true,caption:""},
    {title:"Potret 7", photo:"photos/orbit-7.webp",art:0,portrait:true,caption:""}
  ],
  memories: [
    { title: "Matchy matchy", photo: "photos/matching.webp", art: 1, frame: [41, 100, 166],
      caption: "Rambut putih, baju hitam, terus kamu pose gitu. Ini sih foto yang bikin aku senyum tiap buka galeri." },
    { title: "Dua meong", photo: "photos/cats.webp", art: 0, frame: [36, 72, 141], landscape: true,
      caption: "Yang satu merah, yang satu pink. Kok bisa ya, dua kucing kecil ini bikin aku segemes itu? Gemesku, kamu lucu banget." },
    { title: "Rame-rame", photo: "photos/group.webp", art: 2, frame: [50, 92, 100],
      caption: "Coba lihat foto ini. Dari semua yang ada di sini, tebak siapa yang paling pertama aku cari?" },
    { title: "Our little dance", photo: "photos/dance.webp", video: "photos/dance.mp4", art: 1,
      caption: "Satu server rame banget, kita berdua malah asyik joget. One more dance, buby?" },
    { title: "Miaw <3", photo: "photos/snow.webp", art: 2, frame: [50, 77, 100],
      caption: "Di bawah lampu, di tengah salju, berdiri sebelahan sama kamu. Aku suka banget foto ini, sayang." },
    { title: "Di atas kota", photo: "photos/fireworks.webp", video: "photos/fireworks.mp4", art: 0, landscape: true,
      caption: "Kembang apinya keren, tapi bagian favoritku justru pas langitnya udah tenang dan kita masih duduk sebelahan." }
  ],
  apology: {
    title: "I’m sorry, sayang",
    text: "Aku minta maaf udah bikin kamu sedih. Aku sadar ada hal yang harus aku perbaiki dari caraku memperlakukan kamu. Itu tanggung jawabku.\n\nAku pengin denger apa yang kamu rasain, kapan pun kamu siap cerita. Kamu nggak perlu buru-buru jawab surat ini.\n\nTake your time, manisku."
  },
  flowers: "Satu bunga untuk setiap kenangan kita. Yang terakhir, untuk satu janji dariku.",
  // Keep the gift IDs in sync with gifts.js.
  gifts: {
    title: "Little things for you",
    hint: "Mau buka yang mana, {name}?",
    delivery: "hehe, itu semua hadiahnya udah aku kirim ke depan rumah kamuuu ♡",
    wish: "semoga kamu suka semuanya yaa.",
    done: "there are still so many little things I want to give you. but most importantly, I hope these gifts make you smile.",
    items: [
      { id: "liora", name: "Liora Blouse Milkmaid Top", note: "A little outfit for my prettiest girl." },
      { id: "wony", name: "Wony Top", note: "Yang ini pink. Aku langsung kepikiran kamu." },
      { id: "pin-bunny-white", name: "Flower Knows Hair Pin · White Bunny", note: "Little pretty things for my pretty princess." },
      { id: "pin-bunny-pink", name: "Flower Knows Hair Pin · Pink Bunny", note: "Dua kelinci, nempel terus. Kayak kita." },
      { id: "pink-ribbon", name: "Pita satin pink · liontin hati", note: "Pita kecil buat rambut cantikmu. Lihat hati kecilnya, deh." },
      { id: "pin-snow-pink", name: "Flower Knows Hair Pin · Snowflake Pink", note: "Kayak salju waktu kita berdiri di bawah lampu itu." },
      { id: "puff-1", name: "Flower Knows Heart Powder Puff", note: "Lembut banget. Tapi masih kalah gemes sama kamu." },
      { id: "puff-2", name: "Flower Knows Heart Powder Puff", note: "Satu lagi, buat di tas kamu." },
      { id: "palette", name: "Flower Knows Strawberry Cupid Eyeshadow Palette", note: "Because you deserve to feel as pretty as you make my world feel." },
      { id: "liner", name: "Flower Knows Knight Unicorn Lip Liner · Strawberry Pink", note: "Gambarin satu hati buat aku, ya." },
      { id: "mirror", name: "Flower Knows 9th Anniversary Standing Mirror", note: "Coba lihat ke cerminnya. Itu orang favoritku." },
      { id: "blush", name: "Flower Knows Strawberry Rococo Embossed Blush · Angel Chanson", note: "Buat pipi kamu. Semoga sering merah karena aku juga." },
      { id: "comb", name: "Flower Knows 10th Anniversary Accessories Comb · Strawberry", note: "Sisir stroberi buat princessku." },
      { id: "brush", name: "Flower Knows Snow Ballet Blush Brush · Rose Pink Crystal", note: "Gagangnya kayak kristal, secantik yang bakal pakai." },
      { id: "lens-1", name: "MilkCreek · kotak perawatan lensa 01", note: "Yang tutupnya pink ini buat di rumah, buby." },
      { id: "lens-2", name: "MilkCreek · kotak perawatan lensa 02", note: "Yang satu ini bisa ikut kamu ke mana-mana." },
      { id: "nails", name: "Red Blooming Flowers Press-On Nails", note: "Sepuluh jari, bunganya mekar semua." },
      { id: "hairfix", name: "Savjana Rani Hair Fix · Brown", note: "Buat rambut kecil yang suka bandel." },
      { id: "contact-a", name: "Softlens pink · 01", note: "Aku tetep paling suka lihat mata kamu pas lagi ketawa." },
      { id: "contact-b", name: "Softlens pink · 02", note: "Sepasang, kayak dua meong di atap tadi." },
      { id: "capy-1", name: "CRYBABY · Crying Again", note: "Kira-kira dapet yang mana ya, sayang?" },
      { id: "capy-2", name: "CRYBABY · Crying Round n Round", note: "Lihat pipinya itu, cantik. Gemes banget, kan?" },
      { id: "capy-3", name: "CRYBABY · Round n Round Pink", note: "Yang pink ini langsung bikin aku inget kamu, buby." },
      { id: "capy-4", name: "CRYBABY · Cry Me an Ocean", note: "Kecil-kecil, tapi mukanya paling niat. Kayak siapa, gemesku?" },
      { id: "capy-5", name: "CRYBABY · Crying Again Card Holder", note: "Nanti pas dibuka, kasih lihat aku juga ya, manisku." },
      { id: "lily-gift", name: "Lili pink buat kamu", note: "Kali ini lilinya bisa kamu peluk beneran, princessku." },
      { id: "heart-ring", name: "S925 · Angel Heart", note: "Hati kecil warna pink, persis yang aku pilih buat kamu." }
    ]
  },
  promise: {
    hint: "Ada sesuatu buat kamu, princessku.",
    reveal: "Cincin kecil ini buat ngingetin aku sama janjiku ke kamu.",
    title: "My promise to you",
    text: "Princessku, aku janji bakal lebih sabar. Kalau kita beda pendapat, aku mau dengerin kamu sampai selesai sebelum aku jawab. Kalau aku butuh waktu buat tenang, aku akan bilang dan kita tentuin kapan lanjut ngobrol.\n\nAku tahu satu surat nggak cukup. Aku mau buktiin lewat caraku memperlakukan kamu, mulai hari ini."
  },
  question: "Will u forgive me?",
  yes: {
    title: "Makasih, sayang",
    text: "Makasih ya, udah maafin aku. Aku janji, aku ga bakal gini lagi. Aku bakal buktiin itu pelan-pelan, tiap hari."
  },
  time: {
    title: "Take your time, buby",
    text: "Gapapa, ya. Makasih udah mau baca. Ambil waktu sebanyak yang kamu butuhin. Aku bakal kasih kamu ruang."
  }
};
