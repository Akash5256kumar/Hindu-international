/* =====================================================================
   Tithi & Utsav — what each vrat popup says (guide, vidhi, samagri,
   katha, significance). Dates and timings come from js/panchang/vrats.js.
   ===================================================================== */
window.TU_VRAT_CONTENT = (function () {

  var EKADASHI_BASE = {
    deity: 'Lord Vishnu',
    quick: {
      yes: ['Take the sankalp on Dashami evening and eat one light sattvic meal', 'Fast from sunrise: fruits, milk or water, as your health allows', 'Worship Lord Vishnu with tulsi leaves and yellow flowers', 'Chant “Om Namo Bhagavate Vasudevaya”', 'Break the fast the next morning only within the Parana time'],
      no: ['Rice, grains and pulses', 'Onion, garlic, non-vegetarian food and alcohol', 'Breaking the fast during Hari Vasara', 'Anger, gossip and daytime sleep']
    },
    vidhi: ['On Dashami evening eat one light sattvic meal without rice and take the sankalp for the fast.',
      'On Ekadashi wake before sunrise, bathe and wear clean clothes.',
      'Place Lord Vishnu’s image on a yellow cloth; offer Ganga jal, chandan, yellow flowers, tulsi, fruits and a ghee diya.',
      'Read the Vrat Katha of this Ekadashi and chant the Vishnu Sahasranama or “Om Namo Bhagavate Vasudevaya”.',
      'Keep the fast through the day; spend the night in bhajan and kirtan if you can.',
      'Next morning, after sunrise and within the Parana time, offer food to a Brahmin or the needy, then break the fast with tulsi water and a light meal.'],
    samagri: ['Lord Vishnu idol or picture', 'Yellow cloth', 'Tulsi leaves', 'Yellow flowers and garland', 'Ganga jal', 'Ghee diya and cotton wicks', 'Incense, chandan, roli, akshat', 'Fruits, panchamrit and sweets for bhog', 'Items for daan (food, clothes)']
  };

  /* Each Ekadashi: [katha, significance, extra note for the quick guide] */
  var EKADASHI = {
    'Utpanna': ['In the Satya Yuga the demon Mura defeated the devas. Lord Vishnu fought him and rested in the Himavati cave; as Mura came to strike, a radiant goddess appeared from the Lord’s body and destroyed him. Pleased, Vishnu named her Ekadashi and blessed that whoever fasts on this day is freed from sins.',
      'Ekadashi Devi appeared (utpanna) on this day, so devotees who wish to keep all the Ekadashi fasts of the year traditionally begin with it.'],
    'Mokshada': ['King Vaikhanasa of Champaka dreamt that his late father was suffering in hell. On the advice of the sage Parvata he observed this Ekadashi with his family and offered its merit to his father, who was at once freed and blessed his son on his way to heaven.',
      'Mokshada means “giver of liberation”. The same day is Gita Jayanti, when Lord Krishna spoke the Bhagavad Gita to Arjuna, and it is celebrated as Vaikuntha Ekadashi in South India.'],
    'Saphala': ['Prince Lumpaka was sent away from the kingdom for his misdeeds. One cold Dashami night he could not sleep or eat, and on Ekadashi he gathered fruits and offered them under a peepal tree, unknowingly keeping the fast and vigil. Lord Vishnu blessed him; he changed his ways and later ruled the kingdom wisely.',
      'Saphala means “fruitful”: this fast is said to bring success to every good effort. Fruits are offered to Lord Vishnu on this day.'],
    'Pausha Putrada': ['King Suketuman of Bhadravati and Queen Shaibya had no child and were deeply unhappy. Sages at the Manasarovar told him to keep the Putrada Ekadashi of Pausha; the king and queen observed it with devotion and were soon blessed with a worthy son.',
      'Putrada means “giver of a son”. Couples pray on this day for the birth and well-being of children.'],
    'Shattila': ['A pious Brahmin woman fasted and gave many gifts but never gave food. In heaven she received a beautiful but empty home. On Lord Vishnu’s advice she kept the Shattila Ekadashi, using sesame and giving food in charity, and her home was filled with grain and wealth.',
      'Sesame (til) is used in six ways on this day: in the bath, as a paste, in havan, in water offerings, in food and in charity. It is said to remove poverty and sins.',
      'Use til in bath, havan, food and daan'],
    'Jaya': ['At Indra’s court the Gandharva Malyavan and the dancer Pushpavati lost themselves in each other and were cursed to become spirits in the Himalayas. Too cold and hungry to eat or sleep on Jaya Ekadashi, they unknowingly kept its fast and vigil, and by morning they were freed from the curse.',
      'Jaya Ekadashi is believed to free a soul even from ghostly births and to remove the gravest sins.'],
    'Vijaya': ['Before crossing the ocean to Lanka, Lord Rama asked the sage Vakadalbhya how to succeed. The sage told him to keep the Vijaya Ekadashi of Phalguna with a kalash and barley; Rama observed it with his army and went on to victory.',
      'Vijaya means “victory”. The fast is kept for success in difficult tasks and over obstacles.'],
    'Amalaki': ['Lord Vishnu is said to dwell in the amla (Indian gooseberry) tree. A hunter who stayed awake through this night at a temple where King Chitraratha and his people worshipped the amla tree was later reborn as the righteous King Vasuratha.',
      'The amla tree is worshipped on this day; Amalaki Ekadashi falls just before Holi and is also called Rangbhari Ekadashi in Kashi.',
      'Worship the amla tree and offer amla to Vishnu'],
    'Papamochani': ['The sage Medhavi’s penance was broken by the apsara Manjughosha, and in anger he cursed her to become a pishachini. When the sage Chyavana advised them, both kept the Papamochani Ekadashi and were freed from the curse and their sins.',
      'Papamochani means “releaser from sin”. It is the last Ekadashi of the Hindu year, before Chaitra Navratri.'],
    'Kamada': ['The Gandharva Lalit was cursed by King Pundarika to become a fearsome rakshasa. His wife Lalita, on the sage Shringi’s advice, kept the Kamada Ekadashi and offered its merit to him, and Lalit regained his form.',
      'Kamada means “fulfiller of wishes”. It is the first Ekadashi of the Hindu new year, after Ram Navami.'],
    'Varuthini': ['Lord Krishna told Yudhishthira that King Mandhata and many other kings attained heaven by observing this Ekadashi. Its merit is said to equal giving away gold or a daughter in marriage.',
      'Varuthini means “armoured”: the fast is believed to protect the devotee from misfortune and bring good fortune.'],
    'Mohini': ['On this day Lord Vishnu took the Mohini form to give the nectar to the devas. Later, Dhrishtabuddhi, the wayward son of the merchant Dhanapala, lost everything; on the sage Kaundinya’s advice he kept this fast and was freed from his sins.',
      'Lord Rama is said to have kept this fast in his separation from Sita. It is believed to free the mind from illusion and attachment.'],
    'Apara': ['King Mahidhwaja was murdered by his brother Vajradhwaja and wandered as a spirit in a peepal tree. The sage Dhaumya observed the Apara Ekadashi and gave its merit to him, and the king was freed and went to heaven.',
      'Apara means “boundless”: its merit is said to be limitless. It is also called Achala Ekadashi.'],
    'Nirjala': ['Bhima could not bear hunger and could not keep every Ekadashi. The sage Vyasa told him that keeping just this one Ekadashi without even water would give the merit of all twenty-four, so it is also called Bhimseni Ekadashi.',
      'Nirjala means “without water”. It is the strictest Ekadashi; people also give water, pots and fans in charity because of the summer heat.',
      'No food and no water from sunrise to the next sunrise (as health allows)'],
    'Yogini': ['Hemamali, the gardener of King Kubera, neglected his duty and was cursed with leprosy. The sage Markandeya told him to keep the Yogini Ekadashi; he did so and was cured and restored.',
      'Yogini Ekadashi is believed to cure illness and to give merit equal to feeding thousands of Brahmins.'],
    'Devshayani': ['In King Mandhata’s land there was no rain for three years. The sage Angira told him to keep the Devshayani Ekadashi of Ashadha; the king and his people observed it and rain returned.',
      'On this day Lord Vishnu goes into yoga nidra on Shesha Naga and Chaturmas begins; weddings and similar ceremonies are paused until Devutthana Ekadashi.'],
    'Kamika': ['A landlord killed a Brahmin in a quarrel and was shunned. A sage told him to keep the Kamika Ekadashi and worship Lord Vishnu with tulsi; he was freed from the sin.',
      'The first Ekadashi of Chaturmas; worshipping Vishnu with tulsi on this day is especially praised.',
      'Offer tulsi leaves and a ghee diya to Vishnu'],
    'Shravana Putrada': ['King Mahijit of Mahishmati was righteous but had no son. The sage Lomasha saw that a sin from a past life stood in the way and told the king and his people to keep this Ekadashi; the queen was soon blessed with a son.',
      'Kept for the birth, health and long life of children.'],
    'Aja': ['King Harishchandra lost his kingdom, wife and son to keep his word. On the sage Gautama’s advice he kept the Aja Ekadashi, his trials ended and he regained his family and kingdom.',
      'Aja Ekadashi is believed to end long suffering and bring back what was lost. It is also called Annada Ekadashi.'],
    'Parsva': ['On this day Lord Vishnu turns onto his side (parivartan) in his yoga nidra. The day also recalls the Vamana avatar, when the Lord asked King Bali for three steps of land.',
      'Also called Parivartini or Padma Ekadashi; Lord Vamana is worshipped. It falls in the middle of Chaturmas.'],
    'Indira': ['The sage Narada told King Indrasena of Mahishmati that his late father was in Yamaloka for a broken vow. Indrasena kept this Ekadashi and gave its merit to his father, who rose to heaven.',
      'It falls in Pitru Paksha and is kept for the peace of ancestors.'],
    'Papankusha': ['The cruel hunter Krodhana, near death and afraid, went to the sage Angira, who told him to keep the Papankusha Ekadashi. He did so and was freed from his sins.',
      'Papankusha means “the goad that controls sin”. It falls the day after Dussehra.'],
    'Rama': ['Princess Chandrabhaga’s husband Shobhana died while keeping this fast, but by its merit he gained a kingdom on Mount Mandarachala. Chandrabhaga, who had kept Ekadashi all her life, gave him her merit and joined him there.',
      'Named after Goddess Lakshmi (Rama), it falls just before Diwali and brings prosperity.'],
    'Devutthana': ['After four months of yoga nidra, Lord Vishnu wakes on this day. Devotees wake the Lord with conch, bells and songs, and Tulsi Vivah is celebrated in many homes.',
      'Chaturmas ends and weddings and other auspicious ceremonies begin again. Also called Prabodhini or Dev Uthani Ekadashi.',
      'Wake Lord Vishnu with conch and bells; Tulsi Vivah'],
    'Padmini': ['Queen Padmini kept this Ekadashi of the Adhik month and was blessed with the mighty son Kartavirya Arjuna.',
      'Comes only in an Adhik (extra) month, about once in three years; it is said to fulfil every wish.'],
    'Parama': ['The poor Brahmin Sumedha and his wife Pavitra kept the Parama Ekadashi of the Adhik month on the sage Kaundinya’s advice and were blessed with wealth.',
      'Comes only in an Adhik month; it is said to remove poverty.']
  };

  var PRADOSH_DAY = {
    Ravi: 'A Sunday Pradosh (Ravi Pradosh) is kept for good health and long life.',
    Soma: 'A Monday Pradosh (Soma Pradosh) is especially dear to Lord Shiva and is said to fulfil wishes.',
    Bhauma: 'A Tuesday Pradosh (Bhauma Pradosh) is kept for good health and freedom from debt.',
    Budha: 'A Wednesday Pradosh (Budha Pradosh) is kept for wisdom and the fulfilment of wishes.',
    Guru: 'A Thursday Pradosh (Guru Pradosh) is kept for victory over obstacles and the blessings of ancestors.',
    Shukra: 'A Friday Pradosh (Shukra Pradosh) is kept for prosperity and a happy married life.',
    Shani: 'A Saturday Pradosh (Shani Pradosh) is kept for the blessing of children and relief from Shani dosha.'
  };

  var PURNIMA = {
    Chaitra: 'Chaitra Purnima is celebrated as Hanuman Jayanti in North India.',
    Vaishakha: 'Vaishakha Purnima is Buddha Purnima and Kurma Jayanti; charity of water and food is highly meritorious.',
    Jyeshtha: 'Jyeshtha Purnima is kept as Vat Purnima by married women; it is also the day of Lord Jagannath’s Snana Yatra.',
    Ashadha: 'Ashadha Purnima is Guru Purnima (Vyasa Purnima), when disciples honour their gurus.',
    Shravana: 'Shravana Purnima is Raksha Bandhan and the day of the sacred thread ceremony (Upakarma).',
    Bhadrapada: 'Bhadrapada Purnima marks the start of Pitru Paksha with the Purnima Shraddha.',
    Ashwina: 'Ashwina Purnima is Sharad Purnima (Kojagari Lakshmi Puja); kheer is left in the moonlight overnight.',
    Kartika: 'Kartika Purnima is Dev Deepawali and Tripurari Purnima; a holy dip and lamps on the river are very auspicious.',
    Margashirsha: 'Margashirsha Purnima is Dattatreya Jayanti, in the month Lord Krishna called his own.',
    Pausha: 'Pausha Purnima is Shakambhari Jayanti; the month-long Magha snan begins at Prayag.',
    Magha: 'Magha Purnima is the most sacred day for a dip at the Sangam; the Kalpavas of Magha Mela ends.',
    Phalguna: 'Phalguna Purnima is the night of Holika Dahan, followed by Holi.'
  };

  var AMAVASYA = {
    Magha: 'Magha Amavasya is Mauni Amavasya, kept in silence with a holy dip.',
    Shravana: 'Shravana Amavasya is Hariyali Amavasya; trees are planted and worshipped.',
    Bhadrapada: 'Bhadrapada Amavasya is Pithori Amavasya; kusha grass is gathered for the year’s rituals.',
    Ashwina: 'Ashwina Amavasya is Sarva Pitru (Mahalaya) Amavasya, the last day of Pitru Paksha, when Shraddha can be done for all ancestors.',
    Kartika: 'Kartika Amavasya is Diwali, the night of Lakshmi Puja.',
    Jyeshtha: 'Jyeshtha Amavasya is Shani Jayanti and Vat Savitri Vrat.',
    Chaitra: 'Chaitra Amavasya comes just before Chaitra Navratri and the Hindu new year.'
  };

  var SANKRANTI = {
    Makar: 'The Sun enters Makar and begins Uttarayan. Celebrated as Makar Sankranti, Pongal, Lohri, Bihu and Uttarayan with til-gur, khichdi and kites.',
    Mesha: 'The Sun enters Mesha: the solar new year, celebrated as Baisakhi, Vishu, Puthandu, Pohela Boishakh and Bohag Bihu.',
    Karka: 'The Sun enters Karka and Dakshinayana begins, the southward half of the year.',
    Kanya: 'The Sun enters Kanya; Vishwakarma Puja is celebrated on this day.',
    Tula: 'The Sun enters Tula; Kaveri Sankramana is celebrated in Karnataka.',
    Dhanu: 'The Sun enters Dhanu and Kharmas (Dhanurmas) begins; weddings are paused, while devotion and charity are encouraged.',
    Meena: 'The Sun enters Meena and Kharmas begins again until Mesha Sankranti.',
    Simha: 'The Sun enters Simha; in Uttarakhand it is celebrated as Ghee Sankranti.',
    Mithuna: 'The Sun enters Mithuna; Odisha celebrates Raja Parba.',
    Vrishabha: 'The Sun enters Vrishabha.', Vrishchika: 'The Sun enters Vrishchika.', Kumbha: 'The Sun enters Kumbha.'
  };

  var TYPES = {
    pradosh: {
      kind: 'Pradosh Vrat', deity: 'Lord Shiva',
      quick: { yes: ['Fast through the day', 'Bathe again before sunset', 'Shiva abhishek in the Pradosh Kaal', 'Chant Om Namah Shivaya'], no: ['Grains during the fast', 'Anger and harsh speech'] },
      vidhi: ['Fast from sunrise and keep the mind on Lord Shiva.', 'Bathe again before sunset and wear clean clothes.', 'In the Pradosh Kaal, perform abhishek of the Shivling with water, milk, curd, honey and ghee.', 'Offer bel patra, dhatura, white flowers, chandan and a ghee diya.', 'Read the Pradosh Vrat Katha, do the aarti, then break the fast.'],
      samagri: ['Shivling or Shiva picture', 'Bel patra', 'Milk, curd, honey, ghee', 'Dhatura and white flowers', 'Ganga jal', 'Chandan, akshat', 'Diya and incense'],
      katha: 'When the devas and asuras churned the ocean, the poison Halahal appeared. Lord Shiva drank it to save the worlds, and in the evening twilight of Trayodashi he danced in joy on Kailash while all the devas praised him. Worship at this hour is therefore most dear to him.',
      significance: 'Pradosh falls on both Trayodashis of every month. Lord Shiva is said to be most easily pleased in the Pradosh Kaal, the time just after sunset.'
    },
    sankashti: {
      kind: 'Sankashti Chaturthi', deity: 'Lord Ganesha',
      quick: { yes: ['Fast through the day', 'Ganesha puja with durva grass and modak', 'Offer arghya to the moon at moonrise', 'Break the fast after seeing the moon'], no: ['Grains before moonrise', 'Tulsi in Ganesha puja'] },
      vidhi: ['Take the sankalp in the morning and fast through the day.', 'In the evening worship Lord Ganesha with durva grass, red flowers, modak and a diya.', 'Read the Sankashti Chaturthi Vrat Katha.', 'At moonrise offer arghya to the moon with water, milk and akshat.', 'Break the fast after the arghya.'],
      samagri: ['Ganesha idol', 'Durva grass', 'Red flowers', 'Modak or laddoo', 'Roli, akshat, diya', 'Milk and water for the moon arghya'],
      katha: 'The Moon once laughed at Lord Ganesha’s form, and Ganesha cursed him. When the Moon repented, Ganesha softened the curse and blessed the Krishna Chaturthi: whoever fasts and worships Ganesha and the Moon on this night is freed from troubles (sankat).',
      significance: 'Sankashti means “freedom from troubles”. Every Krishna Chaturthi devotees fast for Lord Ganesha and break it only after seeing the moon.'
    },
    shivratri: {
      kind: 'Masik Shivaratri', deity: 'Lord Shiva',
      quick: { yes: ['Fast and keep a night vigil (jagaran)', 'Shiva abhishek in the Nishita Kaal', 'Chant Om Namah Shivaya'], no: ['Grains during the fast', 'Sleeping through the night'] },
      vidhi: ['Fast from sunrise and visit a Shiva temple if possible.', 'At night perform abhishek of the Shivling, at least in the Nishita Kaal.', 'Offer bel patra, milk, honey, bhasma and white flowers.', 'Chant Om Namah Shivaya and stay awake in bhajan.', 'Break the fast the next morning.'],
      samagri: ['Shivling', 'Bel patra', 'Milk, honey, curd', 'Bhasma and chandan', 'White flowers and dhatura', 'Diya and incense'],
      katha: 'On a Shivaratri night a hunter, chased by a wild animal, climbed a bel tree above a Shivling. Through the night, without knowing, he dropped bel leaves and drops of water onto the Shivling while staying awake. At dawn Lord Shiva appeared and freed him from his sins.',
      significance: 'Masik Shivaratri falls every month on Krishna Chaturdashi. The Shivaratri of Phalguna (Magha in the Amanta calendar) is Maha Shivaratri.'
    },
    purnima: {
      kind: 'Purnima Vrat', deity: 'Lord Vishnu and Chandra Dev',
      quick: { yes: ['Holy bath and charity', 'Satyanarayan puja and katha', 'Offer arghya to the moon at moonrise'], no: ['Tamasic food', 'Quarrels and harsh words'] },
      vidhi: ['Bathe early, take the sankalp for the Purnima vrat.', 'Perform Satyanarayan puja with panchamrit, tulsi and prasad.', 'Read or listen to the Satyanarayan Katha.', 'At moonrise offer arghya with milk and water to Chandra Dev.', 'Give food, clothes or money in charity.'],
      samagri: ['Satyanarayan picture', 'Banana leaves', 'Panchamrit', 'Tulsi', 'Fruits and sweets', 'Diya, incense, roli, akshat', 'Kalash with water'],
      katha: 'The Satyanarayan Katha tells of Sadhu the merchant, who forgot his vow to Lord Satyanarayan and met many troubles until he remembered it and completed the puja. It teaches that truth and devotion bring lasting happiness.',
      significance: 'Purnima, the full moon, is ideal for fasting, a holy dip and charity. The fast is kept from sunrise until the moon is seen.'
    },
    amavasya: {
      kind: 'Amavasya', deity: 'the ancestors (Pitrs)',
      quick: { yes: ['Holy bath and tarpan for ancestors', 'Light a diya under a peepal tree', 'Feed cows, crows and the needy'], no: ['New beginnings and auspicious ceremonies', 'Non-vegetarian food and alcohol'] },
      vidhi: ['Take a holy bath, ideally in a river, or add Ganga jal to your bath water.', 'Offer water with black sesame (til) to the ancestors, facing south.', 'Light a mustard-oil diya under a peepal tree in the evening.', 'Give food and clothes to Brahmins and the needy.'],
      samagri: ['Black til', 'Kusha grass', 'Water pot', 'White flowers', 'Mustard-oil diya', 'Food for daan'],
      katha: 'The Garuda Purana says the ancestors come to their families on Amavasya. When their descendants offer tarpan with devotion, they are satisfied and bless the family with peace and growth.',
      significance: 'Amavasya, the new moon, is the day most dear to the Pitrs. Tarpan, Shraddha and charity on this day bring their blessings.'
    },
    sankranti: {
      kind: 'Sankranti', deity: 'Surya Dev',
      quick: { yes: ['Holy bath in the Punya Kaal', 'Arghya to Surya Dev', 'Charity of til, gur, grain and warm clothes'], no: ['Starting auspicious ceremonies on the Sankranti day'] },
      vidhi: ['Bathe in the Punya Kaal, adding a little til to the water.', 'Offer arghya to Surya Dev from a copper pot with red flowers and akshat.', 'Chant the Aditya Hridaya Stotra or “Om Suryaya Namah”.', 'Donate til, gur, grain, blankets or food.'],
      samagri: ['Copper lota', 'Red flowers', 'Akshat and roli', 'Til and gur', 'Items for daan'],
      katha: 'Each month the Sun moves into a new sign of the zodiac. The scriptures call this moment Sankranti and say that a bath, charity and prayer to Surya Dev close to it bring great merit.',
      significance: 'Sankranti days are meant for charity and worship of the Sun; new auspicious ceremonies are usually avoided on the Sankranti itself.'
    }
  };

  /* Build the content for one computed occurrence */
  function forItem(item) {
    if (item.type === 'ekadashi') {
      var e = EKADASHI[item.base] || [];
      var quick = { yes: EKADASHI_BASE.quick.yes.slice(), no: EKADASHI_BASE.quick.no.slice() };
      if (e[2]) quick.yes.unshift(e[2]);
      return { kind: 'Ekadashi Vrat', deity: EKADASHI_BASE.deity, quick: quick, vidhi: EKADASHI_BASE.vidhi, samagri: EKADASHI_BASE.samagri,
        katha: e[0] || '', significance: e[1] || '' };
    }
    var t = TYPES[item.type], out = { kind: t.kind, deity: t.deity, quick: t.quick, vidhi: t.vidhi, samagri: t.samagri, katha: t.katha, significance: t.significance };
    if (item.type === 'pradosh') out.significance = (PRADOSH_DAY[item.name.split(' ')[0]] || '') + ' ' + t.significance;
    if (item.type === 'sankashti') out.significance = 'On this Chaturthi Lord Ganesha is worshipped as ' + item.form + '. ' + (item.angarki ? 'Falling on a Tuesday, it is Angarki Chaturthi, the most auspicious Sankashti. ' : '') + t.significance;
    if (item.type === 'shivratri' && item.special) out.significance = item.special + ': ' + (item.special === 'Maha Shivaratri' ? 'the great night of Lord Shiva, celebrated across India with night-long worship. ' : 'the Shivaratri of the holy month of Shravana. ') + t.significance;
    if (item.type === 'purnima' && PURNIMA[item.month]) out.significance = PURNIMA[item.month] + ' ' + t.significance;
    if (item.type === 'amavasya') out.significance = (AMAVASYA[item.month] ? AMAVASYA[item.month] + ' ' : '') + (item.weekdayName ? item.weekdayName + ' is especially sacred for a holy dip and charity. ' : '') + t.significance;
    if (item.type === 'sankranti') out.significance = (SANKRANTI[item.rashi] || '') + ' ' + t.significance;
    return out;
  }

  return { forItem: forItem };
})();
