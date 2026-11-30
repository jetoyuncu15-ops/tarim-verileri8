import type { RegionSupply } from "@/types";

// 81 il — 2025-2026 TÜİK ve Kalkınma Ajansları tarım raporları verisi
const rawProvinces: RegionSupply[] = [
  {
    "city": "Adana",
    "lat": 37,
    "lng": 35.3213,
    "zone": "Akdeniz",
    "products": [
      {
        "name": "Mısır",
        "supply": 1741,
        "demand": 1963
      },
      {
        "name": "Pamuk",
        "supply": 1160,
        "demand": 1262
      },
      {
        "name": "Narenciye",
        "supply": 939,
        "demand": 891
      },
      {
        "name": "Soğan",
        "supply": 652,
        "demand": 679
      },
      {
        "name": "Karpuz",
        "supply": 358,
        "demand": 313
      }
    ],
    "totalSupply": 4850,
    "totalDemand": 5108,
    "balance": -5.05,
    "status": "balanced"
  },
  {
    "city": "Adıyaman",
    "lat": 37.7648,
    "lng": 38.2786,
    "zone": "Güneydoğu Anadolu",
    "products": [
      {
        "name": "Badem",
        "supply": 1950,
        "demand": 1100
      },
      {
        "name": "Tütün",
        "supply": 1100,
        "demand": 950
      },
      {
        "name": "Arpa",
        "supply": 720,
        "demand": 1200
      },
      {
        "name": "Mercimek",
        "supply": 350,
        "demand": 700
      }
    ],
    "totalSupply": 4120,
    "totalDemand": 3950,
    "balance": 4.3,
    "status": "balanced"
  },
  {
    "city": "Afyonkarahisar",
    "lat": 38.7507,
    "lng": 30.5567,
    "zone": "Ege",
    "products": [
      {
        "name": "Haşhaş (Kapsül/Tohum)",
        "supply": 3100,
        "demand": 1200
      },
      {
        "name": "Yem Bitkileri (Slajlık Mısır)",
        "supply": 2800,
        "demand": 4300
      },
      {
        "name": "Kiraz",
        "supply": 1900,
        "demand": 2600
      }
    ],
    "totalSupply": 7800,
    "totalDemand": 8100,
    "balance": -3.7,
    "status": "balanced"
  },
  {
    "city": "Ağrı",
    "lat": 39.7191,
    "lng": 43.0503,
    "zone": "Doğu Anadolu",
    "products": [
      {
        "name": "Arpa ve Yonca (Yemlik)",
        "supply": 2200,
        "demand": 2650
      },
      {
        "name": "Buğday",
        "supply": 1100,
        "demand": 1300
      },
      {
        "name": "Şeker Pancarı",
        "supply": 500,
        "demand": 200
      }
    ],
    "totalSupply": 3800,
    "totalDemand": 4150,
    "balance": -8.43,
    "status": "balanced"
  },
  {
    "city": "Aksaray",
    "lat": 38.3687,
    "lng": 34.037,
    "zone": "İç Anadolu",
    "products": [
      {
        "name": "Yonca (Kaba Yem)",
        "supply": 1900,
        "demand": 1400
      },
      {
        "name": "Şeker Pancarı",
        "supply": 1200,
        "demand": 1350
      },
      {
        "name": "Buğday",
        "supply": 800,
        "demand": 1400
      }
    ],
    "totalSupply": 3900,
    "totalDemand": 4150,
    "balance": -6.02,
    "status": "balanced"
  },
  {
    "city": "Amasya",
    "lat": 40.6499,
    "lng": 35.8353,
    "zone": "Karadeniz",
    "products": [
      {
        "name": "Meyve (Amasya Elması/Kiraz)",
        "supply": 2400,
        "demand": 1100
      },
      {
        "name": "Kuru Soğan",
        "supply": 1600,
        "demand": 950
      },
      {
        "name": "Şeker Pancarı",
        "supply": 900,
        "demand": 2250
      }
    ],
    "totalSupply": 4900,
    "totalDemand": 4300,
    "balance": 13.95,
    "status": "balanced"
  },
  {
    "city": "Ankara",
    "lat": 39.9334,
    "lng": 32.8597,
    "zone": "İç Anadolu",
    "products": [
      {
        "name": "Buğday (Ekmeklik)",
        "supply": 5400,
        "demand": 6200
      },
      {
        "name": "Kuru Soğan",
        "supply": 3900,
        "demand": 2400
      },
      {
        "name": "Havuç",
        "supply": 2200,
        "demand": 4200
      }
    ],
    "totalSupply": 11500,
    "totalDemand": 12800,
    "balance": -10.15,
    "status": "balanced"
  },
  {
    "city": "Antalya",
    "lat": 36.8969,
    "lng": 30.7133,
    "zone": "Akdeniz",
    "products": [
      {
        "name": "Sera Domatesi/Biber",
        "supply": 9800,
        "demand": 3100
      },
      {
        "name": "Narenciye (Portakal/Muz)",
        "supply": 6400,
        "demand": 4300
      },
      {
        "name": "Avokado / Tropikal Meyveler",
        "supply": 2100,
        "demand": 1200
      },
      {
        "name": "Buğday",
        "supply": 1500,
        "demand": 3800
      }
    ],
    "totalSupply": 19800,
    "totalDemand": 12400,
    "balance": 59.67,
    "status": "balanced"
  },
  {
    "city": "Ardahan",
    "lat": 41.1105,
    "lng": 42.7022,
    "zone": "Doğu Anadolu",
    "products": [
      {
        "name": "Arpa (Yemlik)",
        "supply": 750,
        "demand": 950
      },
      {
        "name": "Kaba Yem (Mera/Saman)",
        "supply": 500,
        "demand": 450
      },
      {
        "name": "Buğday",
        "supply": 150,
        "demand": 180
      }
    ],
    "totalSupply": 1400,
    "totalDemand": 1580,
    "balance": -11.39,
    "status": "balanced"
  },
  {
    "city": "Artvin",
    "lat": 41.1828,
    "lng": 41.8277,
    "zone": "Karadeniz",
    "products": [
      {
        "name": "Yaş Çay Yaprağı",
        "supply": 1400,
        "demand": 1100
      },
      {
        "name": "Zeytin (Artvin Butko)",
        "supply": 950,
        "demand": 800
      },
      {
        "name": "Fındık",
        "supply": 750,
        "demand": 400
      },
      {
        "name": "Narenciye",
        "supply": 300,
        "demand": 900
      }
    ],
    "totalSupply": 3400,
    "totalDemand": 3200,
    "balance": 6.25,
    "status": "balanced"
  },
  {
    "city": "Aydın",
    "lat": 37.856,
    "lng": 27.8416,
    "zone": "Ege",
    "products": [
      {
        "name": "Kuru İncir",
        "supply": 4900,
        "demand": 1100
      },
      {
        "name": "Zeytin (Sofralık)",
        "supply": 3100,
        "demand": 2400
      },
      {
        "name": "Kütlü Pamuk",
        "supply": 1800,
        "demand": 3700
      }
    ],
    "totalSupply": 9800,
    "totalDemand": 7200,
    "balance": 36.11,
    "status": "balanced"
  },
  {
    "city": "Balıkesir",
    "lat": 39.6484,
    "lng": 27.8826,
    "zone": "Marmara",
    "products": [
      {
        "name": "Zeytin (Edremit Yağlık)",
        "supply": 5400,
        "demand": 3900
      },
      {
        "name": "Çeltik (Pirinç)",
        "supply": 4100,
        "demand": 2800
      },
      {
        "name": "Yem Bitkileri (Slajlık Mısır)",
        "supply": 3300,
        "demand": 5200
      }
    ],
    "totalSupply": 12800,
    "totalDemand": 11900,
    "balance": 7.56,
    "status": "balanced"
  },
  {
    "city": "Bartın",
    "lat": 41.6358,
    "lng": 32.3375,
    "zone": "Karadeniz",
    "products": [
      {
        "name": "Fındık",
        "supply": 750,
        "demand": 350
      },
      {
        "name": "Örtüaltı Sebze (Sera)",
        "supply": 450,
        "demand": 900
      },
      {
        "name": "Mısır",
        "supply": 200,
        "demand": 400
      }
    ],
    "totalSupply": 1400,
    "totalDemand": 1650,
    "balance": -15.15,
    "status": "balanced"
  },
  {
    "city": "Batman",
    "lat": 37.8812,
    "lng": 41.1351,
    "zone": "Güneydoğu Anadolu",
    "products": [
      {
        "name": "Buğday",
        "supply": 1450,
        "demand": 1600
      },
      {
        "name": "Kütlü Pamuk",
        "supply": 850,
        "demand": 720
      },
      {
        "name": "Yerfıstığı",
        "supply": 540,
        "demand": 670
      }
    ],
    "totalSupply": 2840,
    "totalDemand": 2990,
    "balance": -5.01,
    "status": "balanced"
  },
  {
    "city": "Bayburt",
    "lat": 40.2552,
    "lng": 40.2249,
    "zone": "Karadeniz",
    "products": [
      {
        "name": "Buğday",
        "supply": 850,
        "demand": 920
      },
      {
        "name": "Arpa",
        "supply": 550,
        "demand": 610
      },
      {
        "name": "Şeker Pancarı",
        "supply": 250,
        "demand": 250
      }
    ],
    "totalSupply": 1650,
    "totalDemand": 1780,
    "balance": -7.3,
    "status": "balanced"
  },
  {
    "city": "Bilecik",
    "lat": 40.1426,
    "lng": 29.9793,
    "zone": "Marmara",
    "products": [
      {
        "name": "Şerbetçiotu (Endüstriyel Bitki)",
        "supply": 1100,
        "demand": 450
      },
      {
        "name": "Domates (Sera/Açık)",
        "supply": 800,
        "demand": 650
      },
      {
        "name": "Buğday",
        "supply": 500,
        "demand": 1000
      }
    ],
    "totalSupply": 2400,
    "totalDemand": 2100,
    "balance": 14.28,
    "status": "balanced"
  },
  {
    "city": "Bingöl",
    "lat": 38.8847,
    "lng": 40.4986,
    "zone": "Doğu Anadolu",
    "products": [
      {
        "name": "Korunga ve Fiğ (Yemlik)",
        "supply": 980,
        "demand": 1100
      },
      {
        "name": "Buğday",
        "supply": 540,
        "demand": 720
      },
      {
        "name": "Ceviz",
        "supply": 300,
        "demand": 280
      }
    ],
    "totalSupply": 1820,
    "totalDemand": 2100,
    "balance": -13.33,
    "status": "balanced"
  },
  {
    "city": "Bitlis",
    "lat": 38.4011,
    "lng": 42.108,
    "zone": "Doğu Anadolu",
    "products": [
      {
        "name": "Yemeklik Patates",
        "supply": 1850,
        "demand": 1100
      },
      {
        "name": "Kuru Fasulye",
        "supply": 880,
        "demand": 620
      },
      {
        "name": "Buğday",
        "supply": 420,
        "demand": 1260
      }
    ],
    "totalSupply": 3150,
    "totalDemand": 2980,
    "balance": 5.7,
    "status": "balanced"
  },
  {
    "city": "Bolu",
    "lat": 40.7392,
    "lng": 31.6094,
    "zone": "Karadeniz",
    "products": [
      {
        "name": "Kanatlı Hayvan Yemi (Karma Yem)",
        "supply": 1800,
        "demand": 3200
      },
      {
        "name": "Yemeklik Patates",
        "supply": 1400,
        "demand": 700
      },
      {
        "name": "Buğday",
        "supply": 700,
        "demand": 450
      }
    ],
    "totalSupply": 3900,
    "totalDemand": 4350,
    "balance": -10.34,
    "status": "balanced"
  },
  {
    "city": "Burdur",
    "lat": 37.7203,
    "lng": 30.2908,
    "zone": "Akdeniz",
    "products": [
      {
        "name": "Yem Bitkileri (Yonca/Mısır Slajı)",
        "supply": 2400,
        "demand": 3900
      },
      {
        "name": "Tarımsal Girdi (Gül/Lavanta Tohumu)",
        "supply": 1300,
        "demand": 450
      },
      {
        "name": "Anason",
        "supply": 1100,
        "demand": 850
      }
    ],
    "totalSupply": 4800,
    "totalDemand": 5200,
    "balance": -7.69,
    "status": "balanced"
  },
  {
    "city": "Bursa",
    "lat": 40.1885,
    "lng": 29.061,
    "zone": "Marmara",
    "products": [
      {
        "name": "Şeftali / Nektarin",
        "supply": 4800,
        "demand": 2100
      },
      {
        "name": "Zeytin (Gemlik)",
        "supply": 3900,
        "demand": 3100
      },
      {
        "name": "Sanayi Tipi Domates",
        "supply": 1600,
        "demand": 4200
      },
      {
        "name": "Armut (Santa Maria)",
        "supply": 900,
        "demand": 2400
      }
    ],
    "totalSupply": 11200,
    "totalDemand": 11800,
    "balance": -5.08,
    "status": "balanced"
  },
  {
    "city": "Çanakkale",
    "lat": 40.1553,
    "lng": 26.4142,
    "zone": "Marmara",
    "products": [
      {
        "name": "Ezine Domatesi",
        "supply": 3800,
        "demand": 1400
      },
      {
        "name": "Kapya Biber",
        "supply": 2100,
        "demand": 1600
      },
      {
        "name": "Zeytin",
        "supply": 1000,
        "demand": 2400
      }
    ],
    "totalSupply": 6900,
    "totalDemand": 5400,
    "balance": 27.77,
    "status": "balanced"
  },
  {
    "city": "Çankırı",
    "lat": 40.6013,
    "lng": 33.6134,
    "zone": "İç Anadolu",
    "products": [
      {
        "name": "Çeltik (Pirinç)",
        "supply": 950,
        "demand": 600
      },
      {
        "name": "Buğday",
        "supply": 600,
        "demand": 950
      },
      {
        "name": "Arpa",
        "supply": 250,
        "demand": 400
      }
    ],
    "totalSupply": 1800,
    "totalDemand": 1950,
    "balance": -7.69,
    "status": "balanced"
  },
  {
    "city": "Çorum",
    "lat": 40.5499,
    "lng": 34.9533,
    "zone": "Karadeniz",
    "products": [
      {
        "name": "Nohut",
        "supply": 2400,
        "demand": 3900
      },
      {
        "name": "Çeltik (Pirinç)",
        "supply": 1600,
        "demand": 900
      },
      {
        "name": "Buğday",
        "supply": 1100,
        "demand": 800
      }
    ],
    "totalSupply": 5100,
    "totalDemand": 5600,
    "balance": -8.92,
    "status": "balanced"
  },
  {
    "city": "Denizli",
    "lat": 37.7765,
    "lng": 29.086,
    "zone": "Ege",
    "products": [
      {
        "name": "Nar (Hicaz)",
        "supply": 2100,
        "demand": 1300
      },
      {
        "name": "Kekik (Tıbbi-Aromatik)",
        "supply": 1800,
        "demand": 450
      },
      {
        "name": "Arpa/Buğday",
        "supply": 1200,
        "demand": 3650
      }
    ],
    "totalSupply": 5100,
    "totalDemand": 5400,
    "balance": -5.55,
    "status": "balanced"
  },
  {
    "city": "Diyarbakır",
    "lat": 37.9144,
    "lng": 40.2306,
    "zone": "Güneydoğu Anadolu",
    "products": [
      {
        "name": "Buğday",
        "supply": 3950,
        "demand": 4100
      },
      {
        "name": "Kırmızı Mercimek",
        "supply": 2100,
        "demand": 1600
      },
      {
        "name": "Pamuk",
        "supply": 1150,
        "demand": 1350
      },
      {
        "name": "Karpuz",
        "supply": 308,
        "demand": 661
      }
    ],
    "totalSupply": 7508,
    "totalDemand": 7711,
    "balance": -2.63,
    "status": "balanced"
  },
  {
    "city": "Düzce",
    "lat": 40.8438,
    "lng": 31.1565,
    "zone": "Karadeniz",
    "products": [
      {
        "name": "Fındık",
        "supply": 4200,
        "demand": 600
      },
      {
        "name": "Dane Mısır",
        "supply": 900,
        "demand": 750
      },
      {
        "name": "Taze Sebze",
        "supply": 300,
        "demand": 1050
      }
    ],
    "totalSupply": 5400,
    "totalDemand": 2400,
    "balance": 125,
    "status": "balanced"
  },
  {
    "city": "Edirne",
    "lat": 41.6764,
    "lng": 26.5559,
    "zone": "Marmara",
    "products": [
      {
        "name": "Çeltik (Pirinç)",
        "supply": 8900,
        "demand": 2100
      },
      {
        "name": "Yağlık Ayçiçeği",
        "supply": 4300,
        "demand": 3100
      },
      {
        "name": "Buğday",
        "supply": 2200,
        "demand": 3700
      }
    ],
    "totalSupply": 15400,
    "totalDemand": 8900,
    "balance": 73.03,
    "status": "balanced"
  },
  {
    "city": "Elazığ",
    "lat": 38.681,
    "lng": 39.2264,
    "zone": "Doğu Anadolu",
    "products": [
      {
        "name": "Üzüm (Öküzgözü)",
        "supply": 1850,
        "demand": 1200
      },
      {
        "name": "Arpa",
        "supply": 920,
        "demand": 1400
      },
      {
        "name": "Badem",
        "supply": 640,
        "demand": 950
      }
    ],
    "totalSupply": 3410,
    "totalDemand": 3550,
    "balance": -3.94,
    "status": "balanced"
  },
  {
    "city": "Erzincan",
    "lat": 39.7464,
    "lng": 39.4914,
    "zone": "Doğu Anadolu",
    "products": [
      {
        "name": "Üzüm (Cimin Üzümü)",
        "supply": 1850,
        "demand": 1100
      },
      {
        "name": "Yem Bitkileri (Slajlık Mısır/Yonca)",
        "supply": 1600,
        "demand": 2150
      },
      {
        "name": "Şeker Pancarı",
        "supply": 900,
        "demand": 960
      }
    ],
    "totalSupply": 4350,
    "totalDemand": 4210,
    "balance": 3.32,
    "status": "balanced"
  },
  {
    "city": "Erzurum",
    "lat": 39.9005,
    "lng": 41.2702,
    "zone": "Doğu Anadolu",
    "products": [
      {
        "name": "Kaba Yem (Yonca/Korunga)",
        "supply": 4200,
        "demand": 4900
      },
      {
        "name": "Patates",
        "supply": 2100,
        "demand": 1350
      },
      {
        "name": "Buğday/Arpa",
        "supply": 1800,
        "demand": 2200
      }
    ],
    "totalSupply": 8100,
    "totalDemand": 8450,
    "balance": -4.14,
    "status": "balanced"
  },
  {
    "city": "Eskişehir",
    "lat": 39.7767,
    "lng": 30.5206,
    "zone": "İç Anadolu",
    "products": [
      {
        "name": "Şeker Pancarı",
        "supply": 3200,
        "demand": 2800
      },
      {
        "name": "Arpa",
        "supply": 1850,
        "demand": 2400
      },
      {
        "name": "Meyve (Elma/Vişne)",
        "supply": 1350,
        "demand": 950
      }
    ],
    "totalSupply": 6400,
    "totalDemand": 6150,
    "balance": 4.06,
    "status": "balanced"
  },
  {
    "city": "Gaziantep",
    "lat": 37.0662,
    "lng": 37.3833,
    "zone": "Güneydoğu Anadolu",
    "products": [
      {
        "name": "Antep Fıstığı",
        "supply": 3950,
        "demand": 2100
      },
      {
        "name": "Makarnalık Buğday",
        "supply": 2100,
        "demand": 3500
      },
      {
        "name": "Kırmızı Mercimek",
        "supply": 1400,
        "demand": 1100
      },
      {
        "name": "Zeytin",
        "supply": 1000,
        "demand": 1220
      }
    ],
    "totalSupply": 8450,
    "totalDemand": 7920,
    "balance": 6.69,
    "status": "balanced"
  },
  {
    "city": "Giresun",
    "lat": 40.9128,
    "lng": 38.3895,
    "zone": "Karadeniz",
    "products": [
      {
        "name": "Fındık (Giresun Kalite)",
        "supply": 7200,
        "demand": 600
      },
      {
        "name": "Yaş Çay Yaprağı",
        "supply": 900,
        "demand": 650
      },
      {
        "name": "Kaba Yem / Çayır",
        "supply": 300,
        "demand": 850
      }
    ],
    "totalSupply": 8400,
    "totalDemand": 2100,
    "balance": 300,
    "status": "balanced"
  },
  {
    "city": "Gümüşhane",
    "lat": 40.4386,
    "lng": 39.5086,
    "zone": "Karadeniz",
    "products": [
      {
        "name": "Dut",
        "supply": 920,
        "demand": 1150
      },
      {
        "name": "Elma",
        "supply": 680,
        "demand": 410
      },
      {
        "name": "Kuru Fasulye",
        "supply": 350,
        "demand": 280
      }
    ],
    "totalSupply": 1950,
    "totalDemand": 1840,
    "balance": 5.97,
    "status": "balanced"
  },
  {
    "city": "Hakkari",
    "lat": 37.5744,
    "lng": 43.7408,
    "zone": "Doğu Anadolu",
    "products": [
      {
        "name": "Ceviz",
        "supply": 480,
        "demand": 310
      },
      {
        "name": "Arpa (Yemlik)",
        "supply": 450,
        "demand": 620
      },
      {
        "name": "Buğday",
        "supply": 220,
        "demand": 450
      }
    ],
    "totalSupply": 1150,
    "totalDemand": 1380,
    "balance": -16.66,
    "status": "balanced"
  },
  {
    "city": "Hatay",
    "lat": 36.4018,
    "lng": 36.3498,
    "zone": "Akdeniz",
    "products": [
      {
        "name": "Narenciye (Mandalina)",
        "supply": 2400,
        "demand": 2100
      },
      {
        "name": "Zeytin",
        "supply": 1850,
        "demand": 1920
      },
      {
        "name": "Pamuk",
        "supply": 1100,
        "demand": 1350
      },
      {
        "name": "Havuç",
        "supply": 680,
        "demand": 610
      },
      {
        "name": "Buğday",
        "supply": 390,
        "demand": 630
      }
    ],
    "totalSupply": 6420,
    "totalDemand": 6610,
    "balance": -2.87,
    "status": "balanced"
  },
  {
    "city": "Iğdır",
    "lat": 39.9237,
    "lng": 44.045,
    "zone": "Doğu Anadolu",
    "products": [
      {
        "name": "Kayısı (Iğdır Şalağı)",
        "supply": 2400,
        "demand": 950
      },
      {
        "name": "Domates",
        "supply": 1300,
        "demand": 1100
      },
      {
        "name": "Pamuk",
        "supply": 700,
        "demand": 1400
      },
      {
        "name": "Karpuz",
        "supply": 500,
        "demand": 650
      }
    ],
    "totalSupply": 4900,
    "totalDemand": 4100,
    "balance": 19.51,
    "status": "balanced"
  },
  {
    "city": "Isparta",
    "lat": 37.7648,
    "lng": 30.5566,
    "zone": "Akdeniz",
    "products": [
      {
        "name": "Elma",
        "supply": 4300,
        "demand": 1800
      },
      {
        "name": "Endüstriyel Yağlık Gül",
        "supply": 1800,
        "demand": 500
      },
      {
        "name": "Buğday/Arpa",
        "supply": 1100,
        "demand": 2600
      }
    ],
    "totalSupply": 7200,
    "totalDemand": 4900,
    "balance": 46.93,
    "status": "balanced"
  },
  {
    "city": "İzmir",
    "lat": 38.4237,
    "lng": 27.1428,
    "zone": "Ege",
    "products": [
      {
        "name": "Sera Domatesi",
        "supply": 5800,
        "demand": 4100
      },
      {
        "name": "Zeytin (Yağlık)",
        "supply": 4200,
        "demand": 4600
      },
      {
        "name": "Pamuk",
        "supply": 2400,
        "demand": 3100
      },
      {
        "name": "Mandalina (Satsuma)",
        "supply": 1800,
        "demand": 2150
      }
    ],
    "totalSupply": 14200,
    "totalDemand": 13950,
    "balance": 1.79,
    "status": "balanced"
  },
  {
    "city": "Kahramanmaraş",
    "lat": 37.5858,
    "lng": 36.9371,
    "zone": "Akdeniz",
    "products": [
      {
        "name": "Kırmızı Biber",
        "supply": 2400,
        "demand": 1950
      },
      {
        "name": "Dane Mısır",
        "supply": 1850,
        "demand": 1700
      },
      {
        "name": "Buğday",
        "supply": 1100,
        "demand": 1800
      },
      {
        "name": "Sarımsak",
        "supply": 560,
        "demand": 670
      }
    ],
    "totalSupply": 5910,
    "totalDemand": 6120,
    "balance": -3.43,
    "status": "balanced"
  },
  {
    "city": "Karabük",
    "lat": 41.2061,
    "lng": 32.6204,
    "zone": "Karadeniz",
    "products": [
      {
        "name": "Safran (Tıbbi-Aromatik)",
        "supply": 50,
        "demand": 30
      },
      {
        "name": "Yem Bitkileri",
        "supply": 600,
        "demand": 920
      },
      {
        "name": "Buğday",
        "supply": 300,
        "demand": 850
      }
    ],
    "totalSupply": 950,
    "totalDemand": 1800,
    "balance": -47.22,
    "status": "deficit"
  },
  {
    "city": "Karaman",
    "lat": 37.1759,
    "lng": 33.2151,
    "zone": "İç Anadolu",
    "products": [
      {
        "name": "Elma",
        "supply": 2100,
        "demand": 1450
      },
      {
        "name": "Buğday",
        "supply": 980,
        "demand": 1350
      },
      {
        "name": "Şeker Pancarı",
        "supply": 740,
        "demand": 800
      },
      {
        "name": "Kuru Fasulye",
        "supply": 320,
        "demand": 280
      },
      {
        "name": "Arpa",
        "supply": 170,
        "demand": 300
      }
    ],
    "totalSupply": 4310,
    "totalDemand": 4180,
    "balance": 3.11,
    "status": "balanced"
  },
  {
    "city": "Kars",
    "lat": 40.6013,
    "lng": 43.0975,
    "zone": "Doğu Anadolu",
    "products": [
      {
        "name": "Yem Bitkileri (Yonca/Korunga)",
        "supply": 2200,
        "demand": 2800
      },
      {
        "name": "Arpa",
        "supply": 1100,
        "demand": 950
      },
      {
        "name": "Buğday",
        "supply": 600,
        "demand": 550
      }
    ],
    "totalSupply": 3900,
    "totalDemand": 4300,
    "balance": -9.3,
    "status": "balanced"
  },
  {
    "city": "Kastamonu",
    "lat": 41.3887,
    "lng": 33.7827,
    "zone": "Karadeniz",
    "products": [
      {
        "name": "Taşköprü Sarımsağı",
        "supply": 2100,
        "demand": 600
      },
      {
        "name": "Çeltik (Pirinç)",
        "supply": 1300,
        "demand": 950
      },
      {
        "name": "Buğday",
        "supply": 900,
        "demand": 2550
      }
    ],
    "totalSupply": 4300,
    "totalDemand": 4100,
    "balance": 4.87,
    "status": "balanced"
  },
  {
    "city": "Kayseri",
    "lat": 38.7332,
    "lng": 35.4853,
    "zone": "İç Anadolu",
    "products": [
      {
        "name": "Buğday",
        "supply": 2400,
        "demand": 3100
      },
      {
        "name": "Çemen/Baharat Girdileri",
        "supply": 1300,
        "demand": 1800
      },
      {
        "name": "Çerezlik Kabak Çekirdeği",
        "supply": 1200,
        "demand": 400
      }
    ],
    "totalSupply": 4900,
    "totalDemand": 5300,
    "balance": -7.54,
    "status": "balanced"
  },
  {
    "city": "Kırıkkale",
    "lat": 39.8468,
    "lng": 33.5153,
    "zone": "İç Anadolu",
    "products": [
      {
        "name": "Buğday",
        "supply": 1100,
        "demand": 1400
      },
      {
        "name": "Arpa",
        "supply": 650,
        "demand": 550
      },
      {
        "name": "Kavun",
        "supply": 200,
        "demand": 200
      }
    ],
    "totalSupply": 1950,
    "totalDemand": 2150,
    "balance": -9.3,
    "status": "balanced"
  },
  {
    "city": "Kırklareli",
    "lat": 41.7333,
    "lng": 27.2167,
    "zone": "Marmara",
    "products": [
      {
        "name": "Yağlık Ayçiçeği",
        "supply": 3900,
        "demand": 2400
      },
      {
        "name": "Buğday",
        "supply": 2400,
        "demand": 2100
      },
      {
        "name": "Mera/Kaba Yem Girdisi",
        "supply": 900,
        "demand": 2300
      }
    ],
    "totalSupply": 7200,
    "totalDemand": 6800,
    "balance": 5.88,
    "status": "balanced"
  },
  {
    "city": "Kırşehir",
    "lat": 39.1425,
    "lng": 34.1709,
    "zone": "İç Anadolu",
    "products": [
      {
        "name": "Arpa",
        "supply": 1300,
        "demand": 1100
      },
      {
        "name": "Buğday",
        "supply": 850,
        "demand": 1200
      },
      {
        "name": "Ceviz (Kaman Cevizi)",
        "supply": 250,
        "demand": 300
      }
    ],
    "totalSupply": 2400,
    "totalDemand": 2600,
    "balance": -7.69,
    "status": "balanced"
  },
  {
    "city": "Kilis",
    "lat": 36.7184,
    "lng": 37.1212,
    "zone": "Güneydoğu Anadolu",
    "products": [
      {
        "name": "Üzüm (Kilis Karası)",
        "supply": 980,
        "demand": 750
      },
      {
        "name": "Zeytin",
        "supply": 720,
        "demand": 680
      },
      {
        "name": "Arpa",
        "supply": 230,
        "demand": 290
      },
      {
        "name": "Buğday",
        "supply": 140,
        "demand": 180
      },
      {
        "name": "Antep Fıstığı",
        "supply": 70,
        "demand": 80
      }
    ],
    "totalSupply": 2140,
    "totalDemand": 1980,
    "balance": 8.08,
    "status": "balanced"
  },
  {
    "city": "Kocaeli",
    "lat": 40.8533,
    "lng": 29.8815,
    "zone": "Marmara",
    "products": [
      {
        "name": "Fındık",
        "supply": 1100,
        "demand": 400
      },
      {
        "name": "Taze Sebze (Kandıra)",
        "supply": 700,
        "demand": 4500
      },
      {
        "name": "Mısır (Slajlık)",
        "supply": 300,
        "demand": 2300
      }
    ],
    "totalSupply": 2100,
    "totalDemand": 7200,
    "balance": -70.83,
    "status": "deficit"
  },
  {
    "city": "Konya",
    "lat": 37.8746,
    "lng": 32.4932,
    "zone": "İç Anadolu",
    "products": [
      {
        "name": "Ekmeklik/Makarnalık Buğday",
        "supply": 14500,
        "demand": 6500
      },
      {
        "name": "Şeker Pancarı",
        "supply": 9800,
        "demand": 8200
      },
      {
        "name": "Dane Mısır",
        "supply": 4100,
        "demand": 4800
      }
    ],
    "totalSupply": 28400,
    "totalDemand": 19500,
    "balance": 45.64,
    "status": "balanced"
  },
  {
    "city": "Kütahya",
    "lat": 39.4242,
    "lng": 29.9833,
    "zone": "Ege",
    "products": [
      {
        "name": "Şeker Pancarı",
        "supply": 1400,
        "demand": 1600
      },
      {
        "name": "Buğday",
        "supply": 950,
        "demand": 1100
      },
      {
        "name": "Vişne",
        "supply": 550,
        "demand": 450
      }
    ],
    "totalSupply": 2900,
    "totalDemand": 3150,
    "balance": -7.93,
    "status": "balanced"
  },
  {
    "city": "Malatya",
    "lat": 38.3552,
    "lng": 38.3095,
    "zone": "Doğu Anadolu",
    "products": [
      {
        "name": "Kuru Kayısı",
        "supply": 3800,
        "demand": 600
      },
      {
        "name": "Arpa",
        "supply": 720,
        "demand": 1900
      },
      {
        "name": "Buğday",
        "supply": 600,
        "demand": 1840
      }
    ],
    "totalSupply": 5120,
    "totalDemand": 4340,
    "balance": 17.97,
    "status": "balanced"
  },
  {
    "city": "Manisa",
    "lat": 38.6191,
    "lng": 27.4289,
    "zone": "Ege",
    "products": [
      {
        "name": "Kurutmalık Sultani Üzüm",
        "supply": 7200,
        "demand": 1800
      },
      {
        "name": "Zeytin",
        "supply": 3800,
        "demand": 3400
      },
      {
        "name": "Tütün",
        "supply": 1400,
        "demand": 3700
      }
    ],
    "totalSupply": 12400,
    "totalDemand": 8900,
    "balance": 39.32,
    "status": "balanced"
  },
  {
    "city": "Mardin",
    "lat": 37.3122,
    "lng": 40.734,
    "zone": "Güneydoğu Anadolu",
    "products": [
      {
        "name": "Makarnalık Buğday",
        "supply": 4300,
        "demand": 5100
      },
      {
        "name": "Dane Mısır",
        "supply": 3200,
        "demand": 2400
      },
      {
        "name": "Kırmızı Mercimek",
        "supply": 1620,
        "demand": 1450
      }
    ],
    "totalSupply": 9120,
    "totalDemand": 8950,
    "balance": 1.9,
    "status": "balanced"
  },
  {
    "city": "Mersin",
    "lat": 36.8121,
    "lng": 34.6415,
    "zone": "Akdeniz",
    "products": [
      {
        "name": "Muz",
        "supply": 4120,
        "demand": 3950
      },
      {
        "name": "Narenciye (Limon)",
        "supply": 3150,
        "demand": 2800
      },
      {
        "name": "Çilek",
        "supply": 1430,
        "demand": 1210
      },
      {
        "name": "Sert Kabuklular (Badem)",
        "supply": 650,
        "demand": 720
      },
      {
        "name": "Buğday",
        "supply": 500,
        "demand": 440
      }
    ],
    "totalSupply": 9850,
    "totalDemand": 9120,
    "balance": 8,
    "status": "balanced"
  },
  {
    "city": "Muğla",
    "lat": 37.2154,
    "lng": 28.3636,
    "zone": "Ege",
    "products": [
      {
        "name": "Çam Balı (Orman Ürünü/Girdi)",
        "supply": 1950,
        "demand": 600
      },
      {
        "name": "Zeytin",
        "supply": 1300,
        "demand": 1450
      },
      {
        "name": "Domates (Fethiye)",
        "supply": 550,
        "demand": 1050
      }
    ],
    "totalSupply": 3800,
    "totalDemand": 3100,
    "balance": 22.58,
    "status": "balanced"
  },
  {
    "city": "Muş",
    "lat": 38.7432,
    "lng": 41.5065,
    "zone": "Doğu Anadolu",
    "products": [
      {
        "name": "Muş Ovası Muş Lalesi (Tohumluk)",
        "supply": 1850,
        "demand": 1900
      },
      {
        "name": "Şeker Pancarı",
        "supply": 1400,
        "demand": 1300
      },
      {
        "name": "Tane Yem / Arpa",
        "supply": 900,
        "demand": 1080
      }
    ],
    "totalSupply": 4150,
    "totalDemand": 4280,
    "balance": -3.03,
    "status": "balanced"
  },
  {
    "city": "Nevşehir",
    "lat": 38.6939,
    "lng": 34.6857,
    "zone": "İç Anadolu",
    "products": [
      {
        "name": "Yemeklik Patates",
        "supply": 2200,
        "demand": 600
      },
      {
        "name": "Çerezlik Kabak Çekirdeği",
        "supply": 1100,
        "demand": 900
      },
      {
        "name": "Üzüm (Sofralık/Endüstriyel)",
        "supply": 500,
        "demand": 1600
      }
    ],
    "totalSupply": 3800,
    "totalDemand": 3100,
    "balance": 22.58,
    "status": "balanced"
  },
  {
    "city": "Niğde",
    "lat": 37.9667,
    "lng": 34.6816,
    "zone": "İç Anadolu",
    "products": [
      {
        "name": "Yemeklik Patates",
        "supply": 2500,
        "demand": 1400
      },
      {
        "name": "Elma",
        "supply": 1300,
        "demand": 1100
      },
      {
        "name": "Buğday",
        "supply": 500,
        "demand": 1400
      }
    ],
    "totalSupply": 4300,
    "totalDemand": 3900,
    "balance": 10.25,
    "status": "balanced"
  },
  {
    "city": "Ordu",
    "lat": 40.9839,
    "lng": 37.8762,
    "zone": "Karadeniz",
    "products": [
      {
        "name": "Fındık (Kabuklu)",
        "supply": 9800,
        "demand": 1100
      },
      {
        "name": "Kivi",
        "supply": 1200,
        "demand": 800
      },
      {
        "name": "Mısır (Yerel Tüketim)",
        "supply": 500,
        "demand": 1500
      }
    ],
    "totalSupply": 11500,
    "totalDemand": 3400,
    "balance": 238.23,
    "status": "balanced"
  },
  {
    "city": "Osmaniye",
    "lat": 37.0742,
    "lng": 36.2478,
    "zone": "Akdeniz",
    "products": [
      {
        "name": "Yerfıstığı",
        "supply": 4350,
        "demand": 3950
      },
      {
        "name": "Mısır",
        "supply": 1980,
        "demand": 2100
      },
      {
        "name": "Buğday",
        "supply": 950,
        "demand": 910
      },
      {
        "name": "Zeytin (Yağlık)",
        "supply": 341,
        "demand": 483
      },
      {
        "name": "Turp",
        "supply": 200,
        "demand": 230
      }
    ],
    "totalSupply": 7821,
    "totalDemand": 7673,
    "balance": 1.93,
    "status": "balanced"
  },
  {
    "city": "Rize",
    "lat": 41.0201,
    "lng": 40.5234,
    "zone": "Karadeniz",
    "products": [
      {
        "name": "Yaş Çay Yaprağı",
        "supply": 9800,
        "demand": 2100
      },
      {
        "name": "Kivi",
        "supply": 1500,
        "demand": 1100
      },
      {
        "name": "Mavi Yemiş (Yaban Mersini)",
        "supply": 800,
        "demand": 1300
      }
    ],
    "totalSupply": 12100,
    "totalDemand": 4500,
    "balance": 168.88,
    "status": "balanced"
  },
  {
    "city": "Sakarya",
    "lat": 40.7569,
    "lng": 30.3781,
    "zone": "Marmara",
    "products": [
      {
        "name": "Dane Mısır",
        "supply": 3400,
        "demand": 2100
      },
      {
        "name": "Fındık",
        "supply": 2100,
        "demand": 600
      },
      {
        "name": "Süs Bitkileri (Endüstriyel)",
        "supply": 1300,
        "demand": 3400
      }
    ],
    "totalSupply": 6800,
    "totalDemand": 6100,
    "balance": 11.47,
    "status": "balanced"
  },
  {
    "city": "Samsun",
    "lat": 41.2867,
    "lng": 36.33,
    "zone": "Karadeniz",
    "products": [
      {
        "name": "Kışlık Sebze (Lahana/Pırasa)",
        "supply": 5400,
        "demand": 2100
      },
      {
        "name": "Çeltik (Pirinç)",
        "supply": 3900,
        "demand": 2400
      },
      {
        "name": "Tütün",
        "supply": 1800,
        "demand": 3100
      },
      {
        "name": "Fındık",
        "supply": 1300,
        "demand": 2200
      }
    ],
    "totalSupply": 12400,
    "totalDemand": 9800,
    "balance": 26.53,
    "status": "balanced"
  },
  {
    "city": "Siirt",
    "lat": 37.9333,
    "lng": 41.95,
    "zone": "Güneydoğu Anadolu",
    "products": [
      {
        "name": "Siirt Fıstığı",
        "supply": 1350,
        "demand": 820
      },
      {
        "name": "Nar",
        "supply": 480,
        "demand": 430
      },
      {
        "name": "Buğday",
        "supply": 280,
        "demand": 700
      }
    ],
    "totalSupply": 2110,
    "totalDemand": 1950,
    "balance": 8.2,
    "status": "balanced"
  },
  {
    "city": "Sinop",
    "lat": 42.0231,
    "lng": 35.1531,
    "zone": "Karadeniz",
    "products": [
      {
        "name": "Çeltik (Pirinç)",
        "supply": 1100,
        "demand": 600
      },
      {
        "name": "Fındık",
        "supply": 600,
        "demand": 450
      },
      {
        "name": "Buğday",
        "supply": 400,
        "demand": 1250
      }
    ],
    "totalSupply": 2100,
    "totalDemand": 2300,
    "balance": -8.69,
    "status": "balanced"
  },
  {
    "city": "Sivas",
    "lat": 39.7505,
    "lng": 37.015,
    "zone": "İç Anadolu",
    "products": [
      {
        "name": "Yem Bitkileri (Korunga/Yonca)",
        "supply": 2600,
        "demand": 2900
      },
      {
        "name": "Yemeklik Patates",
        "supply": 1800,
        "demand": 1100
      },
      {
        "name": "Buğday",
        "supply": 1000,
        "demand": 1800
      }
    ],
    "totalSupply": 5400,
    "totalDemand": 5800,
    "balance": -6.89,
    "status": "balanced"
  },
  {
    "city": "Şanlıurfa",
    "lat": 37.1674,
    "lng": 38.7955,
    "zone": "Güneydoğu Anadolu",
    "products": [
      {
        "name": "Kütlü Pamuk",
        "supply": 6800,
        "demand": 5100
      },
      {
        "name": "Kırmızı Mercimek",
        "supply": 4200,
        "demand": 3100
      },
      {
        "name": "Buğday",
        "supply": 3100,
        "demand": 4300
      },
      {
        "name": "Antep Fıstığı",
        "supply": 1300,
        "demand": 1600
      }
    ],
    "totalSupply": 15400,
    "totalDemand": 14100,
    "balance": 9.22,
    "status": "balanced"
  },
  {
    "city": "Şırnak",
    "lat": 37.5192,
    "lng": 42.4537,
    "zone": "Güneydoğu Anadolu",
    "products": [
      {
        "name": "Buğday",
        "supply": 780,
        "demand": 920
      },
      {
        "name": "Arpa",
        "supply": 430,
        "demand": 550
      },
      {
        "name": "Mercimek",
        "supply": 210,
        "demand": 210
      }
    ],
    "totalSupply": 1420,
    "totalDemand": 1680,
    "balance": -15.47,
    "status": "balanced"
  },
  {
    "city": "Tekirdağ",
    "lat": 40.9833,
    "lng": 27.5167,
    "zone": "Marmara",
    "products": [
      {
        "name": "Ekmeklik Buğday",
        "supply": 5800,
        "demand": 3100
      },
      {
        "name": "Yağlık Ayçiçeği",
        "supply": 4200,
        "demand": 5900
      },
      {
        "name": "Bağcılık Üzümü",
        "supply": 1400,
        "demand": 3800
      }
    ],
    "totalSupply": 11400,
    "totalDemand": 12800,
    "balance": -10.93,
    "status": "balanced"
  },
  {
    "city": "Tokat",
    "lat": 40.3167,
    "lng": 36.55,
    "zone": "Karadeniz",
    "products": [
      {
        "name": "Bağ Yaprağı (Narince)",
        "supply": 2100,
        "demand": 600
      },
      {
        "name": "Domates (Açık Saha)",
        "supply": 1900,
        "demand": 1300
      },
      {
        "name": "Şeker Pancarı",
        "supply": 1100,
        "demand": 2100
      },
      {
        "name": "Buğday",
        "supply": 700,
        "demand": 1400
      }
    ],
    "totalSupply": 5800,
    "totalDemand": 5400,
    "balance": 7.4,
    "status": "balanced"
  },
  {
    "city": "Trabzon",
    "lat": 41.005,
    "lng": 39.7234,
    "zone": "Karadeniz",
    "products": [
      {
        "name": "Fındık",
        "supply": 3900,
        "demand": 850
      },
      {
        "name": "Yaş Çay Yaprağı",
        "supply": 2100,
        "demand": 4200
      },
      {
        "name": "Karalahana/Mısır",
        "supply": 800,
        "demand": 1050
      }
    ],
    "totalSupply": 6800,
    "totalDemand": 6100,
    "balance": 11.47,
    "status": "balanced"
  },
  {
    "city": "Tunceli",
    "lat": 39.1079,
    "lng": 39.5401,
    "zone": "Doğu Anadolu",
    "products": [
      {
        "name": "Ovacık Kuru Fasulyesi",
        "supply": 680,
        "demand": 420
      },
      {
        "name": "Yem Bitkileri (Yonca/Fiğ)",
        "supply": 520,
        "demand": 650
      },
      {
        "name": "Dut (Pekmezlik/Kurutmalık)",
        "supply": 250,
        "demand": 210
      }
    ],
    "totalSupply": 1450,
    "totalDemand": 1520,
    "balance": -4.6,
    "status": "balanced"
  },
  {
    "city": "Uşak",
    "lat": 38.6742,
    "lng": 29.4059,
    "zone": "Ege",
    "products": [
      {
        "name": "Buğday",
        "supply": 980,
        "demand": 1200
      },
      {
        "name": "Arpa",
        "supply": 720,
        "demand": 950
      },
      {
        "name": "Nohut",
        "supply": 400,
        "demand": 300
      }
    ],
    "totalSupply": 2100,
    "totalDemand": 2450,
    "balance": -14.28,
    "status": "balanced"
  },
  {
    "city": "Van",
    "lat": 38.4942,
    "lng": 43.38,
    "zone": "Doğu Anadolu",
    "products": [
      {
        "name": "Yonca (Yem Bitkisi)",
        "supply": 2100,
        "demand": 1850
      },
      {
        "name": "Buğday",
        "supply": 1200,
        "demand": 1600
      },
      {
        "name": "Yemeklik Baklagiller",
        "supply": 650,
        "demand": 670
      }
    ],
    "totalSupply": 3950,
    "totalDemand": 4120,
    "balance": -4.12,
    "status": "balanced"
  },
  {
    "city": "Yalova",
    "lat": 40.6502,
    "lng": 29.2657,
    "zone": "Marmara",
    "products": [
      {
        "name": "Kivi",
        "supply": 1100,
        "demand": 300
      },
      {
        "name": "Sera Çiçekçiliği",
        "supply": 600,
        "demand": 200
      },
      {
        "name": "Taze Sebze",
        "supply": 250,
        "demand": 900
      }
    ],
    "totalSupply": 1950,
    "totalDemand": 1400,
    "balance": 39.28,
    "status": "balanced"
  },
  {
    "city": "Yozgat",
    "lat": 39.8181,
    "lng": 34.8147,
    "zone": "İç Anadolu",
    "products": [
      {
        "name": "Mercimek (Yeşil)",
        "supply": 2400,
        "demand": 1100
      },
      {
        "name": "Buğday",
        "supply": 1800,
        "demand": 2300
      },
      {
        "name": "Şeker Pancarı",
        "supply": 1000,
        "demand": 1500
      }
    ],
    "totalSupply": 5200,
    "totalDemand": 4900,
    "balance": 6.12,
    "status": "balanced"
  },
  {
    "city": "Zonguldak",
    "lat": 41.4564,
    "lng": 31.7987,
    "zone": "Karadeniz",
    "products": [
      {
        "name": "Fındık",
        "supply": 800,
        "demand": 300
      },
      {
        "name": "Sebze/Meyve (Taze)",
        "supply": 350,
        "demand": 1800
      },
      {
        "name": "Mısır",
        "supply": 150,
        "demand": 800
      }
    ],
    "totalSupply": 1300,
    "totalDemand": 2900,
    "balance": -55.17,
    "status": "deficit"
  }
];

// Denge yüzdesinden durum eşikleri: >%15 arz fazlası, <-%15 arz açığı, arası dengede.
const BALANCE_THRESHOLD = 15;

export const provinces81: RegionSupply[] = rawProvinces.map((r) => ({
  ...r,
  status: r.balance > BALANCE_THRESHOLD ? 'surplus' : r.balance < -BALANCE_THRESHOLD ? 'deficit' : 'balanced',
}));

export const allProvinceProducts: string[] = [
  "Anason",
  "Antep Fıstığı",
  "Armut (Santa Maria)",
  "Arpa",
  "Arpa (Yemlik)",
  "Arpa ve Yonca (Yemlik)",
  "Arpa/Buğday",
  "Avokado / Tropikal Meyveler",
  "Badem",
  "Bağ Yaprağı (Narince)",
  "Bağcılık Üzümü",
  "Buğday",
  "Buğday (Ekmeklik)",
  "Buğday/Arpa",
  "Ceviz",
  "Ceviz (Kaman Cevizi)",
  "Çam Balı (Orman Ürünü/Girdi)",
  "Çeltik (Pirinç)",
  "Çemen/Baharat Girdileri",
  "Çerezlik Kabak Çekirdeği",
  "Çilek",
  "Dane Mısır",
  "Domates",
  "Domates (Açık Saha)",
  "Domates (Fethiye)",
  "Domates (Sera/Açık)",
  "Dut",
  "Dut (Pekmezlik/Kurutmalık)",
  "Ekmeklik Buğday",
  "Ekmeklik/Makarnalık Buğday",
  "Elma",
  "Endüstriyel Yağlık Gül",
  "Ezine Domatesi",
  "Fındık",
  "Fındık (Giresun Kalite)",
  "Fındık (Kabuklu)",
  "Haşhaş (Kapsül/Tohum)",
  "Havuç",
  "Kaba Yem (Mera/Saman)",
  "Kaba Yem (Yonca/Korunga)",
  "Kaba Yem / Çayır",
  "Kanatlı Hayvan Yemi (Karma Yem)",
  "Kapya Biber",
  "Karalahana/Mısır",
  "Karpuz",
  "Kavun",
  "Kayısı (Iğdır Şalağı)",
  "Kekik (Tıbbi-Aromatik)",
  "Kırmızı Biber",
  "Kırmızı Mercimek",
  "Kışlık Sebze (Lahana/Pırasa)",
  "Kiraz",
  "Kivi",
  "Korunga ve Fiğ (Yemlik)",
  "Kuru Fasulye",
  "Kuru İncir",
  "Kuru Kayısı",
  "Kuru Soğan",
  "Kurutmalık Sultani Üzüm",
  "Kütlü Pamuk",
  "Makarnalık Buğday",
  "Mandalina (Satsuma)",
  "Mavi Yemiş (Yaban Mersini)",
  "Mera/Kaba Yem Girdisi",
  "Mercimek",
  "Mercimek (Yeşil)",
  "Meyve (Amasya Elması/Kiraz)",
  "Meyve (Elma/Vişne)",
  "Mısır",
  "Mısır (Slajlık)",
  "Mısır (Yerel Tüketim)",
  "Muş Ovası Muş Lalesi (Tohumluk)",
  "Muz",
  "Nar",
  "Nar (Hicaz)",
  "Narenciye",
  "Narenciye (Limon)",
  "Narenciye (Mandalina)",
  "Narenciye (Portakal/Muz)",
  "Nohut",
  "Ovacık Kuru Fasulyesi",
  "Örtüaltı Sebze (Sera)",
  "Pamuk",
  "Patates",
  "Safran (Tıbbi-Aromatik)",
  "Sanayi Tipi Domates",
  "Sarımsak",
  "Sebze/Meyve (Taze)",
  "Sera Çiçekçiliği",
  "Sera Domatesi",
  "Sera Domatesi/Biber",
  "Sert Kabuklular (Badem)",
  "Siirt Fıstığı",
  "Soğan",
  "Süs Bitkileri (Endüstriyel)",
  "Şeftali / Nektarin",
  "Şeker Pancarı",
  "Şerbetçiotu (Endüstriyel Bitki)",
  "Tane Yem / Arpa",
  "Tarımsal Girdi (Gül/Lavanta Tohumu)",
  "Taşköprü Sarımsağı",
  "Taze Sebze",
  "Taze Sebze (Kandıra)",
  "Turp",
  "Tütün",
  "Üzüm (Cimin Üzümü)",
  "Üzüm (Kilis Karası)",
  "Üzüm (Öküzgözü)",
  "Üzüm (Sofralık/Endüstriyel)",
  "Vişne",
  "Yağlık Ayçiçeği",
  "Yaş Çay Yaprağı",
  "Yem Bitkileri",
  "Yem Bitkileri (Korunga/Yonca)",
  "Yem Bitkileri (Slajlık Mısır)",
  "Yem Bitkileri (Slajlık Mısır/Yonca)",
  "Yem Bitkileri (Yonca/Fiğ)",
  "Yem Bitkileri (Yonca/Korunga)",
  "Yem Bitkileri (Yonca/Mısır Slajı)",
  "Yemeklik Baklagiller",
  "Yemeklik Patates",
  "Yerfıstığı",
  "Yonca (Kaba Yem)",
  "Yonca (Yem Bitkisi)",
  "Zeytin",
  "Zeytin (Artvin Butko)",
  "Zeytin (Edremit Yağlık)",
  "Zeytin (Gemlik)",
  "Zeytin (Sofralık)",
  "Zeytin (Yağlık)"
];
