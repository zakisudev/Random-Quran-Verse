export interface CurrentHadithCollectionSpec {
  id: string;
  name: string;
  arabicName: string;
  totalHadiths: number;
  categories: { id: string; title: string; hadithCount?: number }[];
}

export const CURRENT_HADITH_CATALOG: CurrentHadithCollectionSpec[] = [
  {
    "id": "bukhari",
    "name": "Sahih al Bukhari",
    "arabicName": "صحيح البخاري",
    "totalHadiths": 7563,
    "categories": [
      {
        "id": "1",
        "title": "Revelation",
        "hadithCount": 7
      },
      {
        "id": "2",
        "title": "Belief",
        "hadithCount": 51
      },
      {
        "id": "3",
        "title": "Knowledge",
        "hadithCount": 76
      },
      {
        "id": "4",
        "title": "Ablutions (Wudu')",
        "hadithCount": 113
      },
      {
        "id": "5",
        "title": "Bathing (Ghusl)",
        "hadithCount": 46
      },
      {
        "id": "6",
        "title": "Menstrual Periods",
        "hadithCount": 40
      },
      {
        "id": "7",
        "title": "Rubbing hands and feet with dust (Tayammum)",
        "hadithCount": 15
      },
      {
        "id": "8",
        "title": "Prayers (Salat)",
        "hadithCount": 172
      },
      {
        "id": "9",
        "title": "Times of the Prayers",
        "hadithCount": 81
      },
      {
        "id": "10",
        "title": "Call to Prayers (Adhaan)",
        "hadithCount": 273
      },
      {
        "id": "11",
        "title": "Friday Prayer",
        "hadithCount": 66
      },
      {
        "id": "12",
        "title": "Fear Prayer",
        "hadithCount": 6
      },
      {
        "id": "13",
        "title": "The Two Festivals (Eids)",
        "hadithCount": 42
      },
      {
        "id": "14",
        "title": "Witr Prayer",
        "hadithCount": 15
      },
      {
        "id": "15",
        "title": "Invoking Allah for Rain (Istisqaa)",
        "hadithCount": 35
      },
      {
        "id": "16",
        "title": "Eclipses",
        "hadithCount": 27
      },
      {
        "id": "17",
        "title": "Prostration During Recital of Qur'an",
        "hadithCount": 13
      },
      {
        "id": "18",
        "title": "Shortening the Prayers (At-Taqseer)",
        "hadithCount": 40
      },
      {
        "id": "19",
        "title": "Prayer at Night (Tahajjud)",
        "hadithCount": 68
      },
      {
        "id": "20",
        "title": "Virtues of Prayer at Masjid Makkah and Madinah",
        "hadithCount": 10
      },
      {
        "id": "21",
        "title": "Actions while Praying",
        "hadithCount": 26
      },
      {
        "id": "22",
        "title": "Forgetfulness in Prayer",
        "hadithCount": 13
      },
      {
        "id": "23",
        "title": "Funerals (Al-Janaa'iz)",
        "hadithCount": 158
      },
      {
        "id": "24",
        "title": "Obligatory Charity Tax (Zakat)",
        "hadithCount": 118
      },
      {
        "id": "25",
        "title": "Hajj (Pilgrimage)",
        "hadithCount": 260
      },
      {
        "id": "26",
        "title": "`Umrah (Minor pilgrimage)",
        "hadithCount": 33
      },
      {
        "id": "27",
        "title": "Pilgrims Prevented from Completing the Pilgrimage",
        "hadithCount": 15
      },
      {
        "id": "28",
        "title": "Penalty of Hunting while on Pilgrimage",
        "hadithCount": 46
      },
      {
        "id": "29",
        "title": "Virtues of Madinah",
        "hadithCount": 24
      },
      {
        "id": "30",
        "title": "Fasting",
        "hadithCount": 117
      },
      {
        "id": "31",
        "title": "Praying at Night in Ramadaan (Taraweeh)",
        "hadithCount": 6
      },
      {
        "id": "32",
        "title": "Virtues of the Night of Qadr",
        "hadithCount": 11
      },
      {
        "id": "33",
        "title": "Retiring to a Mosque for Remembrance of Allah (I'tikaf)",
        "hadithCount": 22
      },
      {
        "id": "34",
        "title": "Sales and Trade",
        "hadithCount": 192
      },
      {
        "id": "35",
        "title": "Sales in which a Price is paid for Goods to be Delivered Later (As-Salam)",
        "hadithCount": 18
      },
      {
        "id": "36",
        "title": "Shuf'a",
        "hadithCount": 3
      },
      {
        "id": "37",
        "title": "Hiring",
        "hadithCount": 27
      },
      {
        "id": "38",
        "title": "Transferance of a Debt from One Person to Another (Al-Hawaala)",
        "hadithCount": 3
      },
      {
        "id": "39",
        "title": "Kafalah",
        "hadithCount": 9
      },
      {
        "id": "40",
        "title": "Representation, Authorization, Business by Proxy",
        "hadithCount": 21
      },
      {
        "id": "41",
        "title": "Agriculture",
        "hadithCount": 31
      },
      {
        "id": "42",
        "title": "Distribution of Water",
        "hadithCount": 33
      },
      {
        "id": "43",
        "title": "Loans, Payment of Loans, Freezing of Property, Bankruptcy",
        "hadithCount": 25
      },
      {
        "id": "44",
        "title": "Khusoomaat",
        "hadithCount": 16
      },
      {
        "id": "45",
        "title": "Lost Things Picked up by Someone (Luqatah)",
        "hadithCount": 14
      },
      {
        "id": "46",
        "title": "Oppressions",
        "hadithCount": 43
      },
      {
        "id": "47",
        "title": "Partnership",
        "hadithCount": 25
      },
      {
        "id": "48",
        "title": "Mortgaging",
        "hadithCount": 8
      },
      {
        "id": "49",
        "title": "Manumission of Slaves",
        "hadithCount": 43
      },
      {
        "id": "50",
        "title": "Makaatib",
        "hadithCount": 6
      },
      {
        "id": "51",
        "title": "Gifts",
        "hadithCount": 71
      },
      {
        "id": "52",
        "title": "Witnesses",
        "hadithCount": 53
      },
      {
        "id": "53",
        "title": "Peacemaking",
        "hadithCount": 21
      },
      {
        "id": "54",
        "title": "Conditions",
        "hadithCount": 26
      },
      {
        "id": "55",
        "title": "Wills and Testaments (Wasaayaa)",
        "hadithCount": 44
      },
      {
        "id": "56",
        "title": "Fighting for the Cause of Allah (Jihaad)",
        "hadithCount": 309
      },
      {
        "id": "57",
        "title": "One-fifth of Booty to the Cause of Allah (Khumus)",
        "hadithCount": 65
      },
      {
        "id": "58",
        "title": "Jizyah and Mawaada'ah",
        "hadithCount": 33
      },
      {
        "id": "59",
        "title": "Beginning of Creation",
        "hadithCount": 136
      },
      {
        "id": "60",
        "title": "Prophets",
        "hadithCount": 163
      },
      {
        "id": "61",
        "title": "Virtues and Merits of the Prophet (pbuh) and his Companions",
        "hadithCount": 160
      },
      {
        "id": "62",
        "title": "Companions of the Prophet",
        "hadithCount": 127
      },
      {
        "id": "63",
        "title": "Merits of the Helpers in Madinah (Ansaar)",
        "hadithCount": 173
      },
      {
        "id": "64",
        "title": "Military Expeditions led by the Prophet (pbuh) (Al-Maghaazi)",
        "hadithCount": 525
      },
      {
        "id": "65",
        "title": "Prophetic Commentary on the Qur'an (Tafseer of the Prophet (pbuh))",
        "hadithCount": 504
      },
      {
        "id": "66",
        "title": "Virtues of the Qur'an",
        "hadithCount": 84
      },
      {
        "id": "67",
        "title": "Wedlock, Marriage (Nikaah)",
        "hadithCount": 188
      },
      {
        "id": "68",
        "title": "Divorce",
        "hadithCount": 100
      },
      {
        "id": "69",
        "title": "Supporting the Family",
        "hadithCount": 22
      },
      {
        "id": "70",
        "title": "Food, Meals",
        "hadithCount": 94
      },
      {
        "id": "71",
        "title": "Sacrifice on Occasion of Birth (`Aqiqa)",
        "hadithCount": 8
      },
      {
        "id": "72",
        "title": "Hunting, Slaughtering",
        "hadithCount": 70
      },
      {
        "id": "73",
        "title": "Al-Adha Festival Sacrifice (Adaahi)",
        "hadithCount": 30
      },
      {
        "id": "74",
        "title": "Drinks",
        "hadithCount": 65
      },
      {
        "id": "75",
        "title": "Patients",
        "hadithCount": 38
      },
      {
        "id": "76",
        "title": "Medicine",
        "hadithCount": 105
      },
      {
        "id": "77",
        "title": "Dress",
        "hadithCount": 187
      },
      {
        "id": "78",
        "title": "Good Manners and Form (Al-Adab)",
        "hadithCount": 257
      },
      {
        "id": "79",
        "title": "Asking Permission",
        "hadithCount": 77
      },
      {
        "id": "80",
        "title": "Invocations",
        "hadithCount": 108
      },
      {
        "id": "81",
        "title": "To make the Heart Tender (Ar-Riqaq)",
        "hadithCount": 182
      },
      {
        "id": "82",
        "title": "Divine Will (Al-Qadar)",
        "hadithCount": 27
      },
      {
        "id": "83",
        "title": "Oaths and Vows",
        "hadithCount": 87
      },
      {
        "id": "84",
        "title": "Expiation for Unfulfilled Oaths",
        "hadithCount": 15
      },
      {
        "id": "85",
        "title": "Laws of Inheritance (Al-Faraa'id)",
        "hadithCount": 49
      },
      {
        "id": "86",
        "title": "Limits and Punishments set by Allah (Hudood)",
        "hadithCount": 89
      },
      {
        "id": "87",
        "title": "Blood Money (Ad-Diyat)",
        "hadithCount": 57
      },
      {
        "id": "88",
        "title": "Apostates",
        "hadithCount": 22
      },
      {
        "id": "89",
        "title": "(Statements made under) Coercion",
        "hadithCount": 13
      },
      {
        "id": "90",
        "title": "Tricks",
        "hadithCount": 29
      },
      {
        "id": "91",
        "title": "Interpretation of Dreams",
        "hadithCount": 66
      },
      {
        "id": "92",
        "title": "Afflictions and the End of the World",
        "hadithCount": 89
      },
      {
        "id": "93",
        "title": "Judgments (Ahkaam)",
        "hadithCount": 89
      },
      {
        "id": "94",
        "title": "Wishes",
        "hadithCount": 20
      },
      {
        "id": "95",
        "title": "Accepting Information Given by a Truthful Person",
        "hadithCount": 22
      },
      {
        "id": "96",
        "title": "Holding Fast to the Qur'an and Sunnah",
        "hadithCount": 103
      },
      {
        "id": "97",
        "title": "Oneness, Uniqueness of Allah (Tawheed)",
        "hadithCount": 193
      }
    ]
  },
  {
    "id": "muslim",
    "name": "Sahih Muslim",
    "arabicName": "صحيح مسلم",
    "totalHadiths": 7563,
    "categories": [
      {
        "id": "1",
        "title": "The Book of Faith",
        "hadithCount": 441
      },
      {
        "id": "2",
        "title": "The Book of Purification",
        "hadithCount": 145
      },
      {
        "id": "3",
        "title": "The Book of Menstruation",
        "hadithCount": 158
      },
      {
        "id": "4",
        "title": "The Book of Prayers",
        "hadithCount": 324
      },
      {
        "id": "5",
        "title": "The Book of Mosques and Places of Prayer",
        "hadithCount": 409
      },
      {
        "id": "6",
        "title": "The Book of Prayer - Travellers",
        "hadithCount": 381
      },
      {
        "id": "7",
        "title": "The Book of Prayer - Friday",
        "hadithCount": 93
      },
      {
        "id": "8",
        "title": "The Book of Prayer - Two Eids",
        "hadithCount": 26
      },
      {
        "id": "9",
        "title": "The Book of Prayer - Rain",
        "hadithCount": 19
      },
      {
        "id": "10",
        "title": "The Book of Prayer - Eclipses",
        "hadithCount": 34
      },
      {
        "id": "11",
        "title": "The Book of Prayer - Funerals",
        "hadithCount": 140
      },
      {
        "id": "12",
        "title": "The Book of Zakat",
        "hadithCount": 232
      },
      {
        "id": "13",
        "title": "The Book of Fasting",
        "hadithCount": 285
      },
      {
        "id": "14",
        "title": "The Book of I'tikaf",
        "hadithCount": 11
      },
      {
        "id": "15",
        "title": "The Book of Pilgrimage",
        "hadithCount": 607
      },
      {
        "id": "16",
        "title": "The Book of Marriage",
        "hadithCount": 3180
      },
      {
        "id": "17",
        "title": "The Book of Suckling",
        "hadithCount": 84
      },
      {
        "id": "18",
        "title": "The Book of Divorce",
        "hadithCount": 91
      },
      {
        "id": "19",
        "title": "The Book of Invoking Curses",
        "hadithCount": 27
      },
      {
        "id": "20",
        "title": "The Book of Emancipating Slaves",
        "hadithCount": 31
      },
      {
        "id": "21",
        "title": "The Book of Transactions",
        "hadithCount": 161
      },
      {
        "id": "22",
        "title": "The Book of Musaqah",
        "hadithCount": 178
      },
      {
        "id": "23",
        "title": "The Book of the Rules of Inheritance",
        "hadithCount": 23
      },
      {
        "id": "24",
        "title": "The Book of Gifts",
        "hadithCount": 41
      },
      {
        "id": "25",
        "title": "The Book of Wills",
        "hadithCount": 31
      },
      {
        "id": "26",
        "title": "The Book of Vows",
        "hadithCount": 19
      },
      {
        "id": "27",
        "title": "The Book of Oaths",
        "hadithCount": 88
      },
      {
        "id": "28",
        "title": "The Book of Oaths, Muharibin, Qasas (Retaliation), and Diyat (Blood Money)",
        "hadithCount": 56
      },
      {
        "id": "29",
        "title": "The Book of Legal Punishments",
        "hadithCount": 72
      },
      {
        "id": "30",
        "title": "The Book of Judicial Decisions",
        "hadithCount": 28
      },
      {
        "id": "31",
        "title": "The Book of Lost Property",
        "hadithCount": 21
      },
      {
        "id": "32",
        "title": "The Book of Jihad and Expeditions",
        "hadithCount": 182
      },
      {
        "id": "33",
        "title": "The Book on Government",
        "hadithCount": 267
      },
      {
        "id": "34",
        "title": "The Book of Hunting, Slaughter, and what may be Eaten",
        "hadithCount": 92
      },
      {
        "id": "35",
        "title": "The Book of Sacrifices",
        "hadithCount": 63
      },
      {
        "id": "36",
        "title": "The Book of Drinks",
        "hadithCount": 270
      },
      {
        "id": "37",
        "title": "The Book of Clothes and Adornment",
        "hadithCount": 201
      },
      {
        "id": "38",
        "title": "The Book of Manners and Etiquette",
        "hadithCount": 60
      },
      {
        "id": "39",
        "title": "The Book of Greetings",
        "hadithCount": 216
      },
      {
        "id": "40",
        "title": "The Book Concerning the Use of Correct Words",
        "hadithCount": 23
      },
      {
        "id": "41",
        "title": "The Book of Poetry",
        "hadithCount": 10
      },
      {
        "id": "42",
        "title": "The Book of Dreams",
        "hadithCount": 41
      },
      {
        "id": "43",
        "title": "The Book of Virtues",
        "hadithCount": 5785
      },
      {
        "id": "44",
        "title": "The Book of the Merits of the Companions",
        "hadithCount": 331
      },
      {
        "id": "45",
        "title": "The Book of Virtue, Enjoining Good Manners, and Joining of the Ties of Kinship",
        "hadithCount": 223
      },
      {
        "id": "46",
        "title": "The Book of Destiny",
        "hadithCount": 52
      },
      {
        "id": "47",
        "title": "The Book of Knowledge",
        "hadithCount": 30
      },
      {
        "id": "48",
        "title": "The Book Pertaining to the Remembrance of Allah, Supplication, Repentance and Seeking Forgiveness",
        "hadithCount": 132
      },
      {
        "id": "49",
        "title": "The Book of Heart-Melting Traditions",
        "hadithCount": 15
      },
      {
        "id": "50",
        "title": "The Book of Repentance",
        "hadithCount": 72
      },
      {
        "id": "51",
        "title": "Characteristics of The Hypocrites And Rulings Concerning Them",
        "hadithCount": 21
      },
      {
        "id": "52",
        "title": "Characteristics of the Day of Judgment, Paradise, and Hell",
        "hadithCount": 85
      },
      {
        "id": "53",
        "title": "The Book of Paradise, its Description, its Bounties and its Inhabitants",
        "hadithCount": 105
      },
      {
        "id": "54",
        "title": "The Book of Tribulations and Portents of the Last Hour",
        "hadithCount": 182
      },
      {
        "id": "55",
        "title": "The Book of Zuhd and Softening of Hearts",
        "hadithCount": 106
      },
      {
        "id": "56",
        "title": "The Book of Commentary on the Qur'an",
        "hadithCount": 41
      }
    ]
  },
  {
    "id": "abudawud",
    "name": "Sunan Abu Dawud",
    "arabicName": "سنن أبي داود",
    "totalHadiths": 5274,
    "categories": [
      {
        "id": "1",
        "title": "Purification (Kitab Al-Taharah)",
        "hadithCount": 390
      },
      {
        "id": "2",
        "title": "Prayer (Kitab Al-Salat)",
        "hadithCount": 770
      },
      {
        "id": "3",
        "title": "The Book Of The Prayer For Rain (Kitab al-Istisqa')",
        "hadithCount": 37
      },
      {
        "id": "4",
        "title": "Prayer (Kitab Al-Salat): Detailed Rules of Law about the Prayer during Journey",
        "hadithCount": 52
      },
      {
        "id": "5",
        "title": "Prayer (Kitab Al-Salat): Voluntary Prayers",
        "hadithCount": 121
      },
      {
        "id": "6",
        "title": "Prayer (Kitab Al-Salat): Detailed Injunctions about Ramadan",
        "hadithCount": 30
      },
      {
        "id": "7",
        "title": "Prayer (Kitab Al-Salat): Prostration while reciting the Qur'an",
        "hadithCount": 15
      },
      {
        "id": "8",
        "title": "Prayer (Kitab Al-Salat): Detailed Injunctions about Witr",
        "hadithCount": 140
      },
      {
        "id": "9",
        "title": "Zakat (Kitab Al-Zakat)",
        "hadithCount": 145
      },
      {
        "id": "10",
        "title": "The Book of Lost and Found Items",
        "hadithCount": 20
      },
      {
        "id": "11",
        "title": "The Rites of Hajj (Kitab Al-Manasik Wa'l-Hajj)",
        "hadithCount": 325
      },
      {
        "id": "12",
        "title": "Marriage (Kitab Al-Nikah)",
        "hadithCount": 129
      },
      {
        "id": "13",
        "title": "Divorce (Kitab Al-Talaq)",
        "hadithCount": 138
      },
      {
        "id": "14",
        "title": "Fasting (Kitab Al-Siyam)",
        "hadithCount": 164
      },
      {
        "id": "15",
        "title": "Jihad (Kitab Al-Jihad)",
        "hadithCount": 311
      },
      {
        "id": "16",
        "title": "Sacrifice (Kitab Al-Dahaya)",
        "hadithCount": 56
      },
      {
        "id": "17",
        "title": "Game (Kitab Al-Said)",
        "hadithCount": 18
      },
      {
        "id": "18",
        "title": "Wills (Kitab Al-Wasaya)",
        "hadithCount": 23
      },
      {
        "id": "19",
        "title": "Shares of Inheritance (Kitab Al-Fara'id)",
        "hadithCount": 43
      },
      {
        "id": "20",
        "title": "Tribute, Spoils, and Rulership (Kitab Al-Kharaj, Wal-Fai' Wal-Imarah)",
        "hadithCount": 161
      },
      {
        "id": "21",
        "title": "Funerals (Kitab Al-Jana'iz)",
        "hadithCount": 153
      },
      {
        "id": "22",
        "title": "Oaths and Vows (Kitab Al-Aiman Wa Al-Nudhur)",
        "hadithCount": 84
      },
      {
        "id": "23",
        "title": "Commercial Transactions (Kitab Al-Buyu)",
        "hadithCount": 90
      },
      {
        "id": "24",
        "title": "Wages (Kitab Al-Ijarah)",
        "hadithCount": 155
      },
      {
        "id": "25",
        "title": "The Office of the Judge (Kitab Al-Aqdiyah)",
        "hadithCount": 70
      },
      {
        "id": "26",
        "title": "Knowledge (Kitab Al-Ilm)",
        "hadithCount": 28
      },
      {
        "id": "27",
        "title": "Drinks (Kitab Al-Ashribah)",
        "hadithCount": 67
      },
      {
        "id": "28",
        "title": "Foods (Kitab Al-At'imah)",
        "hadithCount": 119
      },
      {
        "id": "29",
        "title": "Medicine (Kitab Al-Tibb)",
        "hadithCount": 49
      },
      {
        "id": "30",
        "title": "Divination and Omens (Kitab Al-Kahanah Wa Al-Tatayyur)",
        "hadithCount": 22
      },
      {
        "id": "31",
        "title": "The Book of Manumission of Slaves",
        "hadithCount": 43
      },
      {
        "id": "32",
        "title": "Dialects and Readings of the Qur'an (Kitab Al-Huruf Wa Al-Qira'at)",
        "hadithCount": 40
      },
      {
        "id": "33",
        "title": "Hot Baths (Kitab Al-Hammam)",
        "hadithCount": 11
      },
      {
        "id": "34",
        "title": "Clothing (Kitab Al-Libas)",
        "hadithCount": 139
      },
      {
        "id": "35",
        "title": "Combing the Hair (Kitab Al-Tarajjul)",
        "hadithCount": 55
      },
      {
        "id": "36",
        "title": "Signet-Rings (Kitab Al-Khatam)",
        "hadithCount": 26
      },
      {
        "id": "37",
        "title": "Trials and Fierce Battles (Kitab Al-Fitan Wa Al-Malahim)",
        "hadithCount": 39
      },
      {
        "id": "38",
        "title": "The Promised Deliverer (Kitab Al-Mahdi)",
        "hadithCount": 12
      },
      {
        "id": "39",
        "title": "Battles (Kitab Al-Malahim)",
        "hadithCount": 60
      },
      {
        "id": "40",
        "title": "Prescribed Punishments (Kitab Al-Hudud)",
        "hadithCount": 143
      },
      {
        "id": "41",
        "title": "Types of Blood-Wit (Kitab Al-Diyat)",
        "hadithCount": 102
      },
      {
        "id": "42",
        "title": "Model Behavior of the Prophet (Kitab Al-Sunnah)",
        "hadithCount": 177
      },
      {
        "id": "43",
        "title": "General Behavior (Kitab Al-Adab)",
        "hadithCount": 502
      }
    ]
  },
  {
    "id": "tirmidhi",
    "name": "Jami At Tirmidhi",
    "arabicName": "جامع الترمذي",
    "totalHadiths": 3956,
    "categories": [
      {
        "id": "1",
        "title": "The Book on Purification",
        "hadithCount": 148
      },
      {
        "id": "2",
        "title": "The Book on Salat (Prayer)",
        "hadithCount": 303
      },
      {
        "id": "3",
        "title": "The Book on Al-Witr",
        "hadithCount": 36
      },
      {
        "id": "4",
        "title": "The Book on the Day of Friday",
        "hadithCount": 42
      },
      {
        "id": "5",
        "title": "The Book on the Two Eids",
        "hadithCount": 14
      },
      {
        "id": "6",
        "title": "The Book on Traveling",
        "hadithCount": 73
      },
      {
        "id": "7",
        "title": "The Book on Zakat",
        "hadithCount": 65
      },
      {
        "id": "8",
        "title": "The Book on Fasting",
        "hadithCount": 127
      },
      {
        "id": "9",
        "title": "The Book on Hajj",
        "hadithCount": 156
      },
      {
        "id": "10",
        "title": "The Book on Jana''iz (Funerals)",
        "hadithCount": 115
      },
      {
        "id": "11",
        "title": "The Book on Marriage",
        "hadithCount": 66
      },
      {
        "id": "12",
        "title": "The Book on Suckling",
        "hadithCount": 29
      },
      {
        "id": "13",
        "title": "The Book on Divorce and Li'an",
        "hadithCount": 30
      },
      {
        "id": "14",
        "title": "The Book on Business",
        "hadithCount": 117
      },
      {
        "id": "15",
        "title": "The Chapters On Judgements From The Messenger of Allah",
        "hadithCount": 64
      },
      {
        "id": "16",
        "title": "The Book on Blood Money",
        "hadithCount": 37
      },
      {
        "id": "17",
        "title": "The Book on Legal Punishments (Al-Hudud)",
        "hadithCount": 41
      },
      {
        "id": "18",
        "title": "The Book on Hunting",
        "hadithCount": 29
      },
      {
        "id": "19",
        "title": "The Book on Sacrifices",
        "hadithCount": 31
      },
      {
        "id": "20",
        "title": "The Book on Vows and Oaths",
        "hadithCount": 24
      },
      {
        "id": "21",
        "title": "The Book on Military Expeditions",
        "hadithCount": 71
      },
      {
        "id": "22",
        "title": "The Book on Virtues of Jihad",
        "hadithCount": 51
      },
      {
        "id": "23",
        "title": "The Book on Jihad",
        "hadithCount": 50
      },
      {
        "id": "24",
        "title": "The Book on Clothing",
        "hadithCount": 68
      },
      {
        "id": "25",
        "title": "The Book on Food",
        "hadithCount": 73
      },
      {
        "id": "26",
        "title": "The Book on Drinks",
        "hadithCount": 36
      },
      {
        "id": "27",
        "title": "Chapters on Righteousness And Maintaining Good Relations With Relatives",
        "hadithCount": 139
      },
      {
        "id": "28",
        "title": "Chapters on Medicine",
        "hadithCount": 54
      },
      {
        "id": "29",
        "title": "Chapters On Inheritance",
        "hadithCount": 26
      },
      {
        "id": "30",
        "title": "Chapters On Wasaya (Wills and Testament)",
        "hadithCount": 9
      },
      {
        "id": "31",
        "title": "Chapters On Wala' And Gifts",
        "hadithCount": 8
      },
      {
        "id": "32",
        "title": "Chapters On Al-Qadar",
        "hadithCount": 166
      },
      {
        "id": "33",
        "title": "Chapters On Al-Fitan",
        "hadithCount": 112
      },
      {
        "id": "34",
        "title": "Chapters On Dreams",
        "hadithCount": 25
      },
      {
        "id": "35",
        "title": "Chapters On Witnesses",
        "hadithCount": 9
      },
      {
        "id": "36",
        "title": "Chapters On Zuhd",
        "hadithCount": 111
      },
      {
        "id": "37",
        "title": "Chapters on the description of the Day of Judgement, Ar-Riqaq, and Al-Wara'",
        "hadithCount": 108
      },
      {
        "id": "38",
        "title": "Chapters on the description of Paradise",
        "hadithCount": 213
      },
      {
        "id": "39",
        "title": "The Book on the Description of Hellfire",
        "hadithCount": 223
      },
      {
        "id": "40",
        "title": "The Book on Faith",
        "hadithCount": 39
      },
      {
        "id": "41",
        "title": "Chapters on Knowledge",
        "hadithCount": 43
      },
      {
        "id": "42",
        "title": "Chapters on Seeking Permission",
        "hadithCount": 47
      },
      {
        "id": "43",
        "title": "Chapters on Manners",
        "hadithCount": 123
      },
      {
        "id": "44",
        "title": "Chapters on Parables",
        "hadithCount": 16
      },
      {
        "id": "45",
        "title": "Chapters on The Virtues of the Qur'an",
        "hadithCount": 52
      },
      {
        "id": "46",
        "title": "Chapters on Recitation",
        "hadithCount": 23
      },
      {
        "id": "47",
        "title": "Chapters on Tafsir",
        "hadithCount": 774
      },
      {
        "id": "48",
        "title": "Chapters on Supplication",
        "hadithCount": 235.0999999999999
      },
      {
        "id": "49",
        "title": "Chapters on Virtues",
        "hadithCount": 352
      }
    ]
  },
  {
    "id": "nasai",
    "name": "Sunan an Nasai",
    "arabicName": "سنن النسائي",
    "totalHadiths": 5758,
    "categories": [
      {
        "id": "1",
        "title": "The Book of Purification",
        "hadithCount": 324
      },
      {
        "id": "2",
        "title": "The Book of Water",
        "hadithCount": 23
      },
      {
        "id": "3",
        "title": "The Book of Menstruation and Istihadah",
        "hadithCount": 48
      },
      {
        "id": "4",
        "title": "The Book of Ghusl and Tayammum",
        "hadithCount": 52
      },
      {
        "id": "5",
        "title": "The Book of Salah",
        "hadithCount": 46
      },
      {
        "id": "6",
        "title": "The Book of the Times (of Prayer)",
        "hadithCount": 132
      },
      {
        "id": "7",
        "title": "The Book of the Adhan (The Call to Prayer)",
        "hadithCount": 62
      },
      {
        "id": "8",
        "title": "The Book of the Masjids",
        "hadithCount": 54
      },
      {
        "id": "9",
        "title": "The Book of the Qiblah",
        "hadithCount": 35
      },
      {
        "id": "10",
        "title": "The Book of Leading the Prayer (Al-Imamah)",
        "hadithCount": 99
      },
      {
        "id": "11",
        "title": "The Book of the Commencement of the Prayer",
        "hadithCount": 153
      },
      {
        "id": "12",
        "title": "The Book of The At-Tatbiq (Clasping One's Hands Together)",
        "hadithCount": 150
      },
      {
        "id": "13",
        "title": "The Book of Forgetfulness (In Prayer)",
        "hadithCount": 188
      },
      {
        "id": "14",
        "title": "The Book of Jumu'ah (Friday Prayer)",
        "hadithCount": 66
      },
      {
        "id": "15",
        "title": "The Book of Shortening the Prayer When Traveling",
        "hadithCount": 26
      },
      {
        "id": "16",
        "title": "The Book of Eclipses",
        "hadithCount": 45
      },
      {
        "id": "17",
        "title": "The Book of Praying for Rain (Al-Istisqa')",
        "hadithCount": 25
      },
      {
        "id": "18",
        "title": "The Book of the Fear Prayer",
        "hadithCount": 27
      },
      {
        "id": "19",
        "title": "The Book of the Prayer for the Two 'Eids",
        "hadithCount": 42
      },
      {
        "id": "20",
        "title": "The Book of Qiyam Al-Lail (The Night Prayer) and Voluntary Prayers During the Day",
        "hadithCount": 220
      },
      {
        "id": "21",
        "title": "The Book of Funerals",
        "hadithCount": 272
      },
      {
        "id": "22",
        "title": "The Book of Fasting",
        "hadithCount": 345
      },
      {
        "id": "23",
        "title": "The Book of Zakah",
        "hadithCount": 184
      },
      {
        "id": "24",
        "title": "The Book of Hajj",
        "hadithCount": 466
      },
      {
        "id": "25",
        "title": "The Book of Jihad",
        "hadithCount": 111
      },
      {
        "id": "26",
        "title": "The Book of Marriage",
        "hadithCount": 193
      },
      {
        "id": "27",
        "title": "The Book of Divorce",
        "hadithCount": 172
      },
      {
        "id": "28",
        "title": "The Book of Horses, Races and Shooting",
        "hadithCount": 33
      },
      {
        "id": "29",
        "title": "The Book of Endowments",
        "hadithCount": 17
      },
      {
        "id": "30",
        "title": "The Book of Wills",
        "hadithCount": 61
      },
      {
        "id": "31",
        "title": "The Book of Presents",
        "hadithCount": 16
      },
      {
        "id": "32",
        "title": "The Book of Gifts",
        "hadithCount": 18
      },
      {
        "id": "33",
        "title": "The Book of ar-Ruqba",
        "hadithCount": 14
      },
      {
        "id": "34",
        "title": "The Book of 'Umra",
        "hadithCount": 41
      },
      {
        "id": "35",
        "title": "The Book of Agriculture",
        "hadithCount": 96
      },
      {
        "id": "36",
        "title": "The Book of the Kind Treatment of Women",
        "hadithCount": 27
      },
      {
        "id": "37",
        "title": "The Book of Fighting [The Prohibition of Bloodshed]",
        "hadithCount": 167
      },
      {
        "id": "38",
        "title": "The Book of Distribution of Al-Fay'",
        "hadithCount": 16
      },
      {
        "id": "39",
        "title": "The Book of al-Bay'ah",
        "hadithCount": 63
      },
      {
        "id": "40",
        "title": "The Book of al-'Aqiqah",
        "hadithCount": 10
      },
      {
        "id": "41",
        "title": "The Book of al-Fara' and al-'Atirah",
        "hadithCount": 41
      },
      {
        "id": "42",
        "title": "The Book of Hunting and Slaughtering",
        "hadithCount": 98
      },
      {
        "id": "43",
        "title": "The Book of ad-Dahaya (Sacrifices)",
        "hadithCount": 88
      },
      {
        "id": "44",
        "title": "The Book of Financial Transactions",
        "hadithCount": 257
      },
      {
        "id": "45",
        "title": "The Book of Oaths (qasamah), Retaliation and Blood Money",
        "hadithCount": 164
      },
      {
        "id": "46",
        "title": "The Book of Cutting off the Hand of the Thief",
        "hadithCount": 115
      },
      {
        "id": "47",
        "title": "The Book Of Faith and its Signs",
        "hadithCount": 55
      },
      {
        "id": "48",
        "title": "The Book of Adornment",
        "hadithCount": 339
      },
      {
        "id": "49",
        "title": "The Book of the Etiquette of Judges",
        "hadithCount": 49
      },
      {
        "id": "50",
        "title": "The Book of Seeking Refuge with Allah",
        "hadithCount": 112
      },
      {
        "id": "51",
        "title": "The Book of Drinks",
        "hadithCount": 219
      }
    ]
  },
  {
    "id": "ibnmajah",
    "name": "Sunan Ibn Majah",
    "arabicName": "سنن ابن ماجه",
    "totalHadiths": 4341,
    "categories": [
      {
        "id": "1",
        "title": "The Book of Purification and its Sunnah",
        "hadithCount": 400
      },
      {
        "id": "2",
        "title": "The Book of the Prayer",
        "hadithCount": 39
      },
      {
        "id": "3",
        "title": "The Book of the Adhan and the Sunnah Regarding It",
        "hadithCount": 29
      },
      {
        "id": "4",
        "title": "The Book On The Mosques And The Congregations",
        "hadithCount": 68
      },
      {
        "id": "5",
        "title": "Establishing the Prayer and the Sunnah Regarding Them",
        "hadithCount": 630
      },
      {
        "id": "6",
        "title": "Chapters Regarding Funerals",
        "hadithCount": 205
      },
      {
        "id": "7",
        "title": "Fasting",
        "hadithCount": 145
      },
      {
        "id": "8",
        "title": "The Chapters Regarding Zakat",
        "hadithCount": 62
      },
      {
        "id": "9",
        "title": "The Chapters on Marriage",
        "hadithCount": 171
      },
      {
        "id": "10",
        "title": "The Chapters on Divorce",
        "hadithCount": 462
      },
      {
        "id": "11",
        "title": "The Chapters on Expiation",
        "hadithCount": 47
      },
      {
        "id": "12",
        "title": "The Chapters on Business Transactions",
        "hadithCount": 171
      },
      {
        "id": "13",
        "title": "The Chapters on Rulings",
        "hadithCount": 67
      },
      {
        "id": "14",
        "title": "The Chapters on Gifts",
        "hadithCount": 15
      },
      {
        "id": "15",
        "title": "The Chapters on Charity",
        "hadithCount": 139
      },
      {
        "id": "16",
        "title": "The Chapters on Pawning",
        "hadithCount": 56
      },
      {
        "id": "17",
        "title": "The Chapters on Pre-emption",
        "hadithCount": 10
      },
      {
        "id": "18",
        "title": "The Chapters on Lost Property",
        "hadithCount": 10
      },
      {
        "id": "19",
        "title": "The Chapters on Manumission (of Slaves)",
        "hadithCount": 21
      },
      {
        "id": "20",
        "title": "The Chapters on Legal Punishments",
        "hadithCount": 82
      },
      {
        "id": "21",
        "title": "The Chapters on Blood Money",
        "hadithCount": 80
      },
      {
        "id": "22",
        "title": "The Chapters on Wills",
        "hadithCount": 24
      },
      {
        "id": "23",
        "title": "Chapters on Shares of Inheritance",
        "hadithCount": 34
      },
      {
        "id": "24",
        "title": "The Chapters on Jihad",
        "hadithCount": 129
      },
      {
        "id": "25",
        "title": "Chapters on Hajj Rituals",
        "hadithCount": 238
      },
      {
        "id": "26",
        "title": "Chapters on Sacrifices",
        "hadithCount": 42
      },
      {
        "id": "27",
        "title": "Chapters on Slaughtering",
        "hadithCount": 38
      },
      {
        "id": "28",
        "title": "Chapters on Hunting",
        "hadithCount": 51
      },
      {
        "id": "29",
        "title": "Chapters on Food",
        "hadithCount": 120
      },
      {
        "id": "30",
        "title": "Chapters on Drinks",
        "hadithCount": 65
      },
      {
        "id": "31",
        "title": "Chapters on Medicine",
        "hadithCount": 114
      },
      {
        "id": "32",
        "title": "Chapters on Dress",
        "hadithCount": 107
      },
      {
        "id": "33",
        "title": "Etiquette",
        "hadithCount": 170
      },
      {
        "id": "34",
        "title": "Supplication",
        "hadithCount": 66
      },
      {
        "id": "35",
        "title": "Interpretation of Dreams",
        "hadithCount": 34
      },
      {
        "id": "36",
        "title": "Tribulations",
        "hadithCount": 173
      },
      {
        "id": "37",
        "title": "Zuhd",
        "hadithCount": 242
      }
    ]
  },
  {
    "id": "malik",
    "name": "Muwatta Malik",
    "arabicName": "موطأ مالك",
    "totalHadiths": 1858,
    "categories": [
      {
        "id": "1",
        "title": "The Times of Prayer",
        "hadithCount": 31
      },
      {
        "id": "2",
        "title": "Purity",
        "hadithCount": 114
      },
      {
        "id": "3",
        "title": "Prayer",
        "hadithCount": 76
      },
      {
        "id": "4",
        "title": "Forgetfulness in Prayer",
        "hadithCount": 3
      },
      {
        "id": "5",
        "title": "Jumu'a",
        "hadithCount": 21
      },
      {
        "id": "6",
        "title": "Prayer in Ramadan",
        "hadithCount": 8
      },
      {
        "id": "7",
        "title": "Tahajjud",
        "hadithCount": 33
      },
      {
        "id": "8",
        "title": "Prayer in Congregation",
        "hadithCount": 39
      },
      {
        "id": "9",
        "title": "Shortening the Prayer",
        "hadithCount": 102
      },
      {
        "id": "10",
        "title": "The Two 'Ids",
        "hadithCount": 13
      },
      {
        "id": "11",
        "title": "The Fear Prayer",
        "hadithCount": 4
      },
      {
        "id": "12",
        "title": "The Eclipse Prayer",
        "hadithCount": 4
      },
      {
        "id": "13",
        "title": "Asking for Rain",
        "hadithCount": 6
      },
      {
        "id": "14",
        "title": "The Qibla",
        "hadithCount": 15
      },
      {
        "id": "15",
        "title": "The Qur'an",
        "hadithCount": 50
      },
      {
        "id": "16",
        "title": "Burials",
        "hadithCount": 58
      },
      {
        "id": "17",
        "title": "Zakat",
        "hadithCount": 52
      },
      {
        "id": "18",
        "title": "Fasting",
        "hadithCount": 60
      },
      {
        "id": "19",
        "title": "I'tikaf in Ramadan",
        "hadithCount": 15
      },
      {
        "id": "20",
        "title": "Hajj",
        "hadithCount": 253
      },
      {
        "id": "21",
        "title": "Jihad",
        "hadithCount": 50
      },
      {
        "id": "22",
        "title": "Vows and Oaths",
        "hadithCount": 19
      },
      {
        "id": "23",
        "title": "Sacrificial Animals",
        "hadithCount": 14
      },
      {
        "id": "24",
        "title": "Slaughtering Animals",
        "hadithCount": 10
      },
      {
        "id": "25",
        "title": "Game",
        "hadithCount": 15
      },
      {
        "id": "26",
        "title": "The 'Aqiqa",
        "hadithCount": 7
      },
      {
        "id": "27",
        "title": "Fara'id",
        "hadithCount": 16
      },
      {
        "id": "28",
        "title": "Marriage",
        "hadithCount": 59
      },
      {
        "id": "29",
        "title": "Divorce",
        "hadithCount": 122
      },
      {
        "id": "30",
        "title": "Suckling",
        "hadithCount": 18
      },
      {
        "id": "31",
        "title": "Business Transactions",
        "hadithCount": 96
      },
      {
        "id": "32",
        "title": "Qirad",
        "hadithCount": 2
      },
      {
        "id": "33",
        "title": "Sharecropping",
        "hadithCount": 2
      },
      {
        "id": "34",
        "title": "Renting Land",
        "hadithCount": 5
      },
      {
        "id": "35",
        "title": "Pre-emption in Property",
        "hadithCount": 4
      },
      {
        "id": "36",
        "title": "Judgements",
        "hadithCount": 56
      },
      {
        "id": "37",
        "title": "Wills and Testaments",
        "hadithCount": 9
      },
      {
        "id": "38",
        "title": "Setting Free and Wala'",
        "hadithCount": 25
      },
      {
        "id": "39",
        "title": "The Mukatab",
        "hadithCount": 8
      },
      {
        "id": "40",
        "title": "The Mudabbar",
        "hadithCount": 3
      },
      {
        "id": "41",
        "title": "Hudud",
        "hadithCount": 37
      },
      {
        "id": "42",
        "title": "Drinks",
        "hadithCount": 15
      },
      {
        "id": "43",
        "title": "Blood-Money",
        "hadithCount": 44
      },
      {
        "id": "44",
        "title": "The Oath of Qasama",
        "hadithCount": 2
      },
      {
        "id": "45",
        "title": "Madina",
        "hadithCount": 25
      },
      {
        "id": "46",
        "title": "The Decree",
        "hadithCount": 10
      },
      {
        "id": "47",
        "title": "Good Character",
        "hadithCount": 18
      },
      {
        "id": "48",
        "title": "Dress",
        "hadithCount": 20
      },
      {
        "id": "49",
        "title": "The Description of the Prophet, may Allah Bless Him and Grant Him Peace",
        "hadithCount": 40
      },
      {
        "id": "50",
        "title": "The Evil Eye",
        "hadithCount": 19
      },
      {
        "id": "51",
        "title": "Hair",
        "hadithCount": 17
      },
      {
        "id": "52",
        "title": "Visions",
        "hadithCount": 9
      },
      {
        "id": "53",
        "title": "Greetings",
        "hadithCount": 7
      },
      {
        "id": "54",
        "title": "General Subjects",
        "hadithCount": 45
      },
      {
        "id": "55",
        "title": "The Oath of Allegiance",
        "hadithCount": 3
      },
      {
        "id": "56",
        "title": "Speech",
        "hadithCount": 28
      },
      {
        "id": "57",
        "title": "Jahannam",
        "hadithCount": 2
      },
      {
        "id": "58",
        "title": "Sadaqa",
        "hadithCount": 15
      },
      {
        "id": "59",
        "title": "Knowledge",
        "hadithCount": 1
      },
      {
        "id": "60",
        "title": "The Supplication of the Unjustly Wronged",
        "hadithCount": 1
      },
      {
        "id": "61",
        "title": "The Names of the Prophet, may Allah Bless Him and Grant Him Peace",
        "hadithCount": 1
      }
    ]
  }
];
