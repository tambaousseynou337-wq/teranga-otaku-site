// ===== Catalogue TERANGA OTAKU : T-shirts et pulls =====
// Pour ajouter un modèle, copie une ligne et change l'id, le nom, l'image et l'anime.
// Les images sont dans le dossier images/.

const TEES = [
  // --- One Piece ---
  { id: "t01", name: "One Piece – Zoro", img: "images/tshirt-01.jpg", anime: "One Piece", price: 7000 },
  { id: "t02", name: "One Piece – Luffy Gear 5, regard", img: "images/tshirt-02.jpg", anime: "One Piece", price: 7000 },
  { id: "t03", name: "One Piece – Trio de regards", img: "images/tshirt-03.jpg", anime: "One Piece", price: 7000 },
  { id: "t04", name: "One Piece – Nico Robin", img: "images/tshirt-04.jpg", anime: "One Piece", price: 7000 },
  { id: "t05", name: "One Piece – Brook Soulking", img: "images/tshirt-05.jpg", anime: "One Piece", price: 7000 },
  { id: "t06", name: "One Piece – Luffy Gear 5, beige", img: "images/tshirt-06.jpg", anime: "One Piece", price: 7000 },
  { id: "t07", name: "One Piece – Luffy Gear 5, manga noir", img: "images/tshirt-07.jpg", anime: "One Piece", price: 7000 },
  { id: "t08", name: "One Piece – Luffy Gear 5, poing", img: "images/tshirt-08.jpg", anime: "One Piece", price: 7000 },
  { id: "t09", name: "One Piece – Thousand Sunny", img: "images/tshirt-09.jpg", anime: "One Piece", price: 7000 },
  { id: "t10", name: "One Piece – Sanji", img: "images/tshirt-10.jpg", anime: "One Piece", price: 7000 },

  // --- Naruto ---
  { id: "t11", name: "Naruto – Symbole de Konoha", img: "images/tshirt-11.jpg", anime: "Naruto", price: 7000 },
  { id: "t12", name: "Naruto – Itachi Uchiwa", img: "images/tshirt-12.jpg", anime: "Naruto", price: 7000 },
  { id: "t13", name: "Naruto – Obito", img: "images/tshirt-13.jpg", anime: "Naruto", price: 7000 },
  { id: "t14", name: "Naruto – Jiraiya", img: "images/tshirt-14.jpg", anime: "Naruto", price: 7000 },
  { id: "t15", name: "Naruto – Rock Lee", img: "images/tshirt-15.jpg", anime: "Naruto", price: 7000 },
  { id: "t16", name: "Naruto – Sharingan", img: "images/tshirt-16.jpg", anime: "Naruto", price: 7000 },

  // --- Attack on Titan ---
  { id: "t17", name: "Attack on Titan – Levi Ackerman", img: "images/tshirt-17.jpg", anime: "Attack on Titan", price: 7000 },
  { id: "t18", name: "Attack on Titan – Regards", img: "images/tshirt-18.jpg", anime: "Attack on Titan", price: 7000 },
  { id: "t19", name: "Attack on Titan – Levi, portrait", img: "images/tshirt-19.jpg", anime: "Attack on Titan", price: 7000 },
  { id: "t20", name: "Attack on Titan – Titan assaillant", img: "images/tshirt-20.jpg", anime: "Attack on Titan", price: 7000 },

  // --- Black Clover ---
  { id: "t21", name: "Black Clover – Éclat vert", img: "images/tshirt-21.jpg", anime: "Black Clover", price: 7000 },
  { id: "t22", name: "Black Clover – Asta manga", img: "images/tshirt-22.jpg", anime: "Black Clover", price: 7000 },
  { id: "t23", name: "Black Clover – Épée sacrée", img: "images/tshirt-23.jpg", anime: "Black Clover", price: 7000 },
  { id: "t24", name: "Black Clover – Never Give Up", img: "images/tshirt-24.jpg", anime: "Black Clover", price: 7000 },
  { id: "t25", name: "Black Clover – Asta démon", img: "images/tshirt-25.jpg", anime: "Black Clover", price: 7000 },
  { id: "t26", name: "Black Clover – Samouraï", img: "images/tshirt-26.jpg", anime: "Black Clover", price: 7000 },
  { id: "t27", name: "Black Clover – Lames démoniaques", img: "images/tshirt-27.jpg", anime: "Black Clover", price: 7000 },

  // --- Jujutsu Kaisen ---
  { id: "t28", name: "Jujutsu Kaisen – Gojo manga", img: "images/tshirt-28.jpg", anime: "Jujutsu Kaisen", price: 7000 },
  { id: "t29", name: "Jujutsu Kaisen – Gojo, regard bleu", img: "images/tshirt-29.jpg", anime: "Jujutsu Kaisen", price: 7000 },

  // --- Dragon Ball ---
  { id: "t30", name: "Dragon Ball – Petit Goku", img: "images/tshirt-30.jpg", anime: "Dragon Ball", price: 7000 },

  // --- Berserk ---
  { id: "t31", name: "Berserk – Guts", img: "images/tshirt-31.jpg", anime: "Berserk", price: 7000 },

  // --- Solo Leveling ---
  { id: "t32", name: "Solo Leveling – Sung Jin-Woo", img: "images/tshirt-32.jpg", anime: "Solo Leveling", price: 7000 },

  // --- Pull-overs ---
  { id: "p01", name: "Attack on Titan – Ailes Sable (logo bataillon d'exploration)", img: "images/pull-01.jpg", anime: "Attack on Titan", type: "Pull-over", price: 10500 },
  { id: "p02", name: "One Piece – Luffy capitaine", img: "images/pull-02.jpg", anime: "One Piece", type: "Pull-over", price: 10500 },
  { id: "p03", name: "One Piece – Zoro, Regard de sabreur", img: "images/pull-03.jpg", anime: "One Piece", type: "Pull-over", price: 10500 },
  { id: "p04", name: "One Piece – Ace, Flamme de Spade", img: "images/pull-04.jpg", anime: "One Piece", type: "Pull-over", price: 10500 },
  { id: "p05", name: "One Piece – Zoro, crâne fleur de cerisier", img: "images/pull-05.jpg", anime: "One Piece", type: "Pull-over", price: 10500 },
  { id: "p06", name: "Attack on Titan – Levi, Fleurs de cerisier", img: "images/pull-06.jpg", anime: "Attack on Titan", type: "Pull-over", price: 10500 },
  { id: "p07", name: "One Piece – Luffy", img: "images/pull-07.jpg", anime: "One Piece", type: "Pull-over", price: 10500 },
  { id: "p08", name: "One Piece – Luffy Gear 5, Soleil de Nika", img: "images/pull-08.jpg", anime: "One Piece", type: "Pull-over", price: 10500 },
  { id: "p09", name: "One Piece – The Captain Luffy", img: "images/pull-09.jpg", anime: "One Piece", type: "Pull-over", price: 10500 },
  { id: "p10", name: "Naruto – Itachi, Œil du corbeau", img: "images/pull-10.jpg", anime: "Naruto", type: "Pull-over", price: 10500 },
  { id: "p11", name: "Naruto – Itachi, Clan Uchiwa", img: "images/pull-11.jpg", anime: "Naruto", type: "Pull-over", price: 10500 },
  { id: "p12", name: "Attack on Titan – Ailes Émeraude (logo bataillon d'exploration)", img: "images/pull-12.jpg", anime: "Attack on Titan", type: "Pull-over", price: 10500 },
  { id: "p13", name: "Attack on Titan – Ailes Noires (logo bataillon d'exploration)", img: "images/pull-13.jpg", anime: "Attack on Titan", type: "Pull-over", price: 10500 },
  { id: "p14", name: "One Piece – Zoro", img: "images/pull-14.jpg", anime: "One Piece", type: "Pull-over", price: 10500 },
  { id: "p15", name: "Pull-over – Modèle 15", img: "images/pull-15.jpg", anime: "Pull-over", type: "Pull-over", price: 10500 }
];
