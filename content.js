// Shared defaults. Put fork-specific changes in custom.js to keep future merges simple.
// {name} and {from} will use recipient and sender, respectively.
window.letter = {
  recipient: "Aurel",
  sender: "ray",
  year: "2027",
  words: {
    greeting: "Happy New Year", salutation: "For you,", dear: "sayang", signoff: "With love,",
    open: "Buka surat", playlist: "Songs for You ♡",
    memories: "Favorite memories", bouquet: "Lilies for you"
  },
  coverNote: "Ada surat kecil buat kamu di awal tahun ini.",
  newYear: {
    title: "HAPPYYY NEW YEAR, SAYANGGG 💗",
    text: "another year begins, and before anything else, i just want to say how grateful i am to have you in my life. sometimes aku masih suka mikir, dari sekian banyak orang di dunia ini, kok bisa ya orang secantik kamu milih aku :)), how lucky am i to have met someone like youuu. and honestly, getting to know you has been one of the sweetest things in my life.\n\nsebelumnyaa makasihh karena udah hadir di hidup aku dan membawa banyak hal kecil yang ternyata berarti banget buat aku. makasih untuk semua cerita random kamu, candaan kamu, tingkah gemes kamu,semua yang kamu ceritainn. i love knowing all those little things about youuu.\n\nthank you for being my favorite person. makasih karna cuma kehadiran kamu aja bisa buat hari hari aku terasa spesial setiap harinya.. thank you for all the little moments we've shared. makasih udah selalu luangin waktu buat aku, udah mau dengerin cerita aku, sayang sama aku , selalu ada buat akuu , dan yang paling penting udah sabar sama aku 🥹\n\naku juga mau bilang kalau aku suka banget liat kamu menjadi diri kamu sendiri. aku suka pas kamu excited cerita tentang sesuatu yang kamu suka, pas kamu tunjukin sisi manja dan gemes kamu, pas kamu lagi cerita random , dan kamu menjadi aurel dengan segala keunikan kamu. PLEASE NEVER LOSE THAT PART OF YOUUU!! aku harap kamu engga pernah merasa harus menjadi orang lain untuk bisa disukai atau dihargai. i love you just the way you are.\n\nand of course, i still want to know more about youuu!! masih banyak hal yang ingin aku denger , masih banyak kesukaan kamu yang ingin aku tauu , masih banyak cerita yang ingin kamu bagi, dan masih banyak little moments yang ingin aku alami bersama kamu. i hope we get to create more beautiful memories, laugh over silly things, share our random thoughts, and celebrate even the smallest achievements together.\n\naku ga tauu semua hal apa yang akan kita temui di tahun ini, tapi aku berharap akan ada banyak hal baik yang menunggu kita. aku ingin kita terus belajar memahami satu sama lain, saling menghargai, dan menikmati setiap momen yang kita punya. pelan pelan aja yaa sayang, one day at a time.\n\nonce again, HAPPY NEW YEAR, MY FAVORITE GIRLLLL!! thank you for existing, thank you for being youu , and thank you for being someone who means so much to me. i hope you never forget how precious you are and how much happiness you deserve.\n\ni love youuu so much, sayangkuuu!! my princess, my baby, my favorite girl. here's to another year of beautiful memories and hopefully many more stories together. Aamiin :33 💗"
  },
  playlistNote: "Every song has a little piece of my heart in it. I hope you feel it.",
  playlistUrl: "",
  // Only the part between from and to is played, in seconds.
  tracks: [
    { title: "Chorus", artist: "LANY", youtube: "gN79oyvYE-Q", from: 98, to: 180 },
    { title: "The Only Exception", artist: "Paramore", youtube: "z1wI2neoJSE", from: 85, to: 170 },
    { title: "Iris", artist: "Goo Goo Dolls", youtube: "DaiFxWaB_5A", from: 0, to: 75 }
  ],
  // Framing is [horizontal position %, vertical position %, zoom %].
  showCaptions: false,
  prints: [
    {title:"Aurel", photo:"photos/aurel-newyear-1.webp", frame:[50,24,100],art:1,caption:""},
    {title:"Aurel", photo:"photos/aurel-newyear-2.webp", frame:[50,13,100],art:2,caption:""}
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
      caption: "Kembang apinya keren, tapi bagian favoritku justru pas langitnya udah tenang dan kita masih duduk sebelahan." },
    { title: "Love bomb", photo: "photos/love-bomb.webp", art: 1, frame: [50, 56, 100],
      caption: "Satu love bomb dari aku, tepat kena kamu. 내 사랑 ♡" }
  ],
  apology: {
    title: "I’m sorry, sayang",
    text: "i'm really sorry for everything. maaf karena selama ini aku sering kalah sama pikiran aku sendiri sampai tanpa sadar aku malah menyakiti kamu.\n\nbeberapa bulan lalu aku lagi hectic banget, dan aku juga bilang ke kamu kalau aku lagi seperti itu..aku lagi ada di fase hidup yang rasanya banyak banget hal harus aku pikirin, mulai dari karir aku , pekerjaan aku nanti, kuliah aku, keluarga, masa depan, diri sendiri, sampai hal hal lain yang terkadang bahkan aku sendiri bingung harus mulai menyelesaikannya dari mana. di situ juga aku lagi kerja keras dan semangat banget yang gimana keseharian aku ngurusin customer dari pagi sampai malam, bahkan kadang malam sampai pagi lagi. jujur, sebenarnya aku juga capek banget, sayang. ada banyak hal yang aku pikirin, tapi aku salahnya aku pendem itu semua sendirian :(..\n\napalagi waktu bulan november kemarin, rasanya makin parah:(.. ada banyak kehilangan yang harus aku hadapi, banyak hal yang bikin aku mempertanyakan semua usaha aku selama ini. sometimes i felt like everything i've worked so hard for was just gone, and i didn't even know how to start again. aku capek, aku kecewa sama keadaan, dan terkadang aku juga ga tau harus hadapin pikiran aku sendiri gimana . aku terlalu keras sama diri aku dan sampai gabisa ngontrol emosi semuanya, sampai lupa kalau ada perasaan kamu yang juga harus aku jaga \n\npadahal di tengah semua kesibukan dan hal hal berat itu, aku juga bahagia banget karena kamu masih sama aku 🙁 walaupun aku ga tau mau ngomonginnya gimana tapi aku beneran apresiasi banget sama semua usaha kamu sayang.. aku masih inget yang pas aku beneran cape banget sama kerjaan yang padat, kerja hampir 24 jam, tapi tetap punya semangat karena ada kamu di samping aku. bahkan ketika aku capek, rasanya masih ada sesuatu yang bikin aku ingin terus berusaha. dan salah satu hal yang membuat semuanya terasa lebih ringan adalah keberadaan kamu 🙂\n\ntapi aku sadar, sesulit apa pun keadaan aku waktu itu, bukan berarti aku boleh membiarkan semuanya memengaruhi cara aku memperlakukan kamu. aku salah karena terlalu banyak memendam semuanya sendiri, terlalu keras sama diri aku sendiri , sampai terkadang aku jadi kurang peka, kurang hadir, dan tanpa sengaja membuat kamu merasa ga diperhatikan dan ga dibutuhkan. i'm sorry, really sorry sayang.. kamu juga punya perasaan yang perlu aku jaga, dan kamu engga seharusnya ikut terluka karena hal hal yang bahkan ga pernah aku ceritain ke kamu.\n\naku engga cerita semua ini supaya kamu memaklumi kesalahan akuu. aku cuma sampaikan apa yang aku rasain.. aku tau kamu juga punya banyak hal yang kamu rasain, dan aku seharusnya engga membuat kamu merasa harus menghadapi semuanya sendirian 🙁\n\ni'm sorry for losing myself in my own thoughts and making you feel lost in this relationship too.\n\naku sekarang udah banyak belajar dan aku berusaha bisa lebih baik dalam menghadapi semuanya, apapun itu.. kamu berarti banget buat aku, sayang. and you deserved so much better from me. 🤍"
  },
  flowers: "Satu bunga untuk setiap kenangan kita. Yang terakhir, untuk satu janji dariku.",
  // Keep the gift IDs in sync with gifts.js.
  gifts: {
    title: "Little things for you",
    hint: "Ada dua tas di meja, {name}. Mulai dari yang kecil?",
    done: "I wish I could see your smile while opening every little thing.",
    items: [
      { id: "liora", name: "Liora Blouse Milkmaid Top", note: "A little outfit for my prettiest girl." },
      { id: "wony", name: "Wony Top", note: "Yang ini pink. Aku langsung kepikiran kamu." },
      { id: "pin-bunny-white", name: "Flower Knows Hair Pin · White Bunny", note: "Little pretty things for my pretty princess." },
      { id: "pin-bunny-pink", name: "Flower Knows Hair Pin · Pink Bunny", note: "kamu lucu pake ini" },
      { id: "pin-ribbon", name: "Pink Satin Ribbon Hair Clip · Heart Locket", note: "Pita pink kecil, buat rambut princessku." },
      { id: "pin-snow-pink", name: "Flower Knows Hair Pin · Snowflake Pink", note: "kamu lucu pake ini" },
      { id: "puff-1", name: "Flower Knows Heart Powder Puff", note: "Lembut banget. Tapi masih kalah gemes sama kamu." },
      { id: "puff-2", name: "Flower Knows Heart Powder Puff", note: "Satu lagi, buat di tas kamu." },
      { id: "palette", name: "Flower Knows Strawberry Cupid Eyeshadow Palette", note: "Because you deserve to feel as pretty as you make my world feel." },
      { id: "liner", name: "Flower Knows Knight Unicorn Lip Liner · Strawberry Pink", note: "jujur sebenernya aku gatau alat make up, aku kira ini lipstick jir ternyata lip liner yauda deh semoga kamu suka hehe" },
      { id: "mirror", name: "Flower Knows 9th Anniversary Standing Mirror", note: "Coba lihat ke cerminnya. Itu orang favoritku." },
      { id: "blush", name: "Flower Knows Strawberry Rococo Embossed Blush · Angel Chanson", note: "Buat pipi kamu. Semoga sering merah karena aku juga." },
      { id: "comb", name: "Flower Knows 10th Anniversary Accessories Comb · Strawberry", note: "Sisir stroberi buat princessku." },
      { id: "brush", name: "Flower Knows Snow Ballet Blush Brush · Rose Pink Crystal", note: "Gagangnya kayak kristal, secantik yang bakal pakai." },
      { id: "lens", name: "MilkCreek Kitty Pink · Softlens & Lens Care", note: "Mata kamu udah cantik. Ini cuma tambahan pink sedikit." },
      { id: "nails", name: "Red Blooming Flowers Press-On Nails", note: "kamu nanti pake ini ya cantikk" },
      { id: "hairfix", name: "Savjana Rani Hair Fix · Brown", note: "Buat rambut kecil yang suka bandel." }
    ],
    // Sealed boxes on the table. Only the packaging is shown and they are never counted as opened gifts.
    boxes: [
      { id: "capy-flower", name: "CRYBABY Crying Again · Vinyl Face Plush Blind Box", note: "Yang ini masih rahasia, ya." },
      { id: "capy-lion", name: "CRYBABY Crying Round n Round · Plush Pendant Blind Box", note: "Isinya nanti kamu buka sendiri." },
      { id: "capy-piggy", name: "CRYBABY Crying Round n Round · Storage Bag Blind Box", note: "Jangan diintip dulu, buby." },
      { id: "capy-ocean", name: "CRYBABY Cry Me an Ocean · Blind Box", note: "Tebak dulu, kamu dapet yang mana?" },
      { id: "capy-card", name: "CRYBABY Crying Again · Plush Card Holder Blind Box", note: "Satu lagi yang masih tersegel." }
    ],
    finale: [
      "hehe, ini semua hadiahnya udah aku kirim depan rumah kamuuu yaa ♡",
      "semoga kamu suka sama hadiahnyaa."
    ]
  },
  promise: {
    hint: "Ada sesuatu buat kamu, princessku.",
    reveal: "Cincin kecil ini buat ngingetin aku sama janjiku ke kamu.",
    title: "My Promise ♡",
    text: "sayang, cincin ini adalah promise ring buat kamu. ini adalah janji aku sama kamu, sesuatu yang aku kasih bukan cuma supaya kamu punya cincin, tapi biar kamu inget sama aku terus :3\n\naku mau kamu tahu kalau kamu engga perlu takut sama aku. kamu juga engga perlu terus overthink tentang apapun itu. please, don't be afraid of loving me. aku engga pernah punya niat untuk mempermainkan perasaan kamu, apalagi menyia nyiakan kepercayaan yang kamu kasih ke aku.\n\naku serius sama kamu, sayang. bukan cuma untuk sekarang, bukan cuma ketika semuanya terasa mudah dan menyenangkan, tapi juga untuk hari hari ketika kita sedang menghadapi banyak hal. aku mau kamu jadi seseorang yang bisa merasa aman saat mencintai aku, seseorang yang engga harus selalu khawatir akan kehilangan kepercayaan atau mempertanyakan posisinya di hati aku.\n\naku janji akan menjaga kamu dan perasaan kamu sebaik yang aku bisa. aku janji untuk lebih jujur, lebih terbuka, lebih memahami kamu, dan nggak mengulangi hal hal yang pernah membuat kamu terluka. aku tau aku masih punya banyak kekurangan, tapi aku mau terus belajar dan membuktikannya lewat apa yang aku lakukan setiap hari.\n\naku juga engga bisa janji kalau kita engga akan pernah punya masalah. tapi aku berharap ketika masa masa sulit itu datang, kita belajar dan engga langsung menyerah satu sama lain. selama kita masih sama sama mau, aku ingin kita belajar memperbaikinya, saling mendengarkan, dan tetap memperlakukan satu sama lain dengan penuh kasih sayang.\n\nand please remember, you never have to compete for my love or wonder if you're enough for me. i want you, and i'm serious about you.\n\naku nggak tahu semua hal yang akan terjadi ke depannya, tapi aku tahu satu hal: aku ingin masa depan yang ada kamu di dalamnya.\n\nso whenever you look at this ring, remember this is my promise to you. bukan janji yang cuma indah untuk didengar hari ini, tapi janji yang ingin aku buktikan selama aku masih diberi kesempatan untuk mencintai kamu.\n\ni promise to love you sincerely, to protect your trust, and to keep choosing us.",
    closing: "with all my heart, sayang. ♡"
  },
  wishes: {
    title: "Our Wishes for 2027 ♡",
    intro: "A little letter filled with everything I hope for us and everything I wish for you this year.",
    greeting: "Sayangku,",
    text: "di tahun ini, aku punya banyak sekali harapan buat kita. aku berharap kita bisa menjadi dua orang yang lebih dewasa, lebih sabar, dan lebih terbuka satu sama lain. aku mau kita belajar untuk lebih memahami perasaan masing-masing, terutama ketika sedang menghadapi masalah. kalau ada sesuatu yang ga bagus , aku harap kita ga memilih untuk saling diam, menjauh, atau mengikuti ego kita. aku mau kita belajar untuk tetap saling mendengarkan, bahkan di saat keadaan sedang nggak mudah. kalau ada sesuatu yang kamu kurang suka dari aku, atau ada hal yang mengganggu perasaan kamu, please tell me yaa, sayang. jangan dipendam sendirian. aku mau kita bisa saling jujur tanpa harus takut untuk mengungkapkan apa yang kita rasakan.\n\naku berharap semoga tahun ini bisa menjadi tahun yang baik buat kamu jugaa yaa . semoga segala urusan kamu selalu dimudahkan, setiap langkah kamu dilancarkan, dan semua hal yang selama ini kamu impikan satu per satu bisa terwujud. Aamiin.\n\ntapi satu hal yang mau aku ingetin, jangan terlalu keras sama diri kamu sendiri yaa, sayang :)) Jangan lupa jaga kesehatan, jangan terlalu memaksakan diri, dan ingat kalau kamu juga berhak untuk istirahat dan bahagia. Kalau suatu hari kamu merasa semuanya terlalu berat, please remember that you're not alone. kamu punya aku, sayang. aku mau jadi seseorang yang bisa kamu datangi ketika dunia terasa melelahkan, tempat kamu bercerita, mengeluh, atau sekadar diam tanpa harus menjelaskan apa-apa. please libatin aku dalam cerita kamu , masalah kamu , semuanyaa, jangan semuanya dipendam sendirian lagi. kamu engga harus selalu keliatan kuat di depan aku. kalau kamu capek, sedih, kecewa, atau bahkan ingin menangis, it's okay, sayang. kamu juga engga perlu menyembunyikan perasaan kamu. aku mau kamu bisa menjadi diri kamu sendiri ketika sama aku, tanpa harus merasa perlu menjadi seseorang yang selalu baik baik saja.\n\ndan untuk kita, aku berharap semoga di tahun ini kita masih diberi kesempatan untuk bersama lagi. aku ingin kita bisa memulai semuanya dari awal, pelan pelan, dengan hati yang lebih dewasa dan pemahaman yang lebih baik. aku nggak berharap semuanya langsung sempurna, karena aku tahu membangun kembali sesuatu yang pernah terluka membutuhkan waktu dan usaha dari kita berdua. Tapi aku harap kita nggak kehilangan alasan untuk terus memperbaiki semuanya. aku ingin kita sama sama belajar mempertahankan apa yang selama ini sudah kita bangun, bukan hanya ketika semuanya terasa mudah, tapi juga ketika ada hal-hal yang menguji kita.\n\nSo, let's start this new chapter together, shall we?\n\nSemoga di tahun 2027 kita masih bisa saling menggenggam, saling mendukung, saling menyayangi, dan terus menemukan alasan untuk memilih satu sama lain.  I hope we can create more beautiful memories, and become two people who know how to love each other better than before.\n\nAnd for this new year, aku juga berdoa semoga Allah selalu menjaga kamu di mana pun kamu berada, memberikan kamu kesehatan, melancarkan segala urusan kamu, memudahkan setiap langkah yang kamu ambil, dan mengabulkan doa-doa yang selama ini kamu simpan dalam hati. Semoga kamu selalu dikelilingi orang orang baik, diberikan banyak kebahagiaan, dan dijauhkan dari segala hal yang bisa menyakiti kamu. I hope Allah makes everything you're going through a little easier and gives you more reasons to smile every day.\n\nAamiin ya Rabbal Alamin. 🤍\n\nHappy New Year, sayangku.\n\nWhatever this year brings, I hope it brings you happiness, peace, and all the beautiful things you deserve.\n\nAnd if we're given another chance to write our story together, I hope we make it a beautiful one.",
    closing: "With all my love,",
    signature: "Your boy. ♡",
    made: "Made with love ♡",
    next: "one question"
  },
  /* ---------------- Last page: "Will You Forgive Me?" ----------------
   * Every word on the last page is here.
   *
   * formUrl is where her answer is sent. To get one: sign in at formspree.io,
   * make a new form, and paste its address between the quotes, for example
   * "https://formspree.io/f/abcdwxyz". Turn CAPTCHA off in that form's settings.
   * While it is empty nothing is sent, and the page says so. */
  forgive: {
    formUrl: "https://formspree.io/f/xnpvroov",
    emailSubject: "A little message from Aurel ♡",
    emptyMessage: "(no message)",

    letter: [
      "after everything i've said, there's just one little thing i want to ask you...",
      "i know i can't turn back time or undo the things that happened, but i hope there's still a little room for me to make things better.",
      "i don't expect you to forget everything overnight. i just hope you know how much you mean to me, and how much i still want to make things right.",
      "so, there's something i've been wanting to ask you..."
    ],
    next: "one last question... ♡",

    question: "Will You Forgive Me?",
    subtitle: "whatever your answer is, i want you to know that your feelings matter to me.",
    yes: {
      button: "Yes, I forgive you ♡",
      message: "thank you, sayang... you don't know how much this means to me. i won't take this chance for granted. i'll keep learning, growing, and showing you through my actions how much you mean to me. ♡"
    },
    time: {
      button: "I still need some time...",
      message: "that's okay, sayang. you don't have to rush yourself. i understand that healing takes time, and i don't want you to feel pressured to give me an answer before you're ready. thank you for being honest with me. ♡"
    },

    reply: {
      title: "A little message for me?",
      description: "If there's anything you want to tell me, anything you've been keeping inside, or anything you want me to understand, you can write it here. I'll read every word.",
      placeholder: "write anything you want me to know, sayang...",
      note: "when you press send, your answer and your message go privately to me.",
      send: "send your little message ♡",
      sending: "sending it to me...",
      retry: "try sending it again ♡",
      success: "your message has reached me. thank you for sharing your heart with me. ♡",
      errors: {
        setup: "this little mailbox isn't open yet, so your message hasn't been sent. your words are still here.",
        offline: "it didn't get through, maybe the connection is lost. your words are still here, please try again.",
        slow: "this is taking too long, so i can't be sure it reached me. your words are still here, please try again.",
        busy: "the mailbox is a bit busy, so it hasn't been sent. please wait a moment and try again.",
        failed: "sorry, sayang, it hasn't been sent. your words are still here, please try again."
      }
    },

    back: "Kembali",
    revisit: "Baca lagi janjiku",
    restart: "Dari awal"
  }
};
