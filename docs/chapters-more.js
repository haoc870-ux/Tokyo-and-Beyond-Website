/* Chapters 2–5, set from the printed book (pages 37–79). The words are the book's own. */
const moreChapters = {
  2: {
    ac: '#4a6f9a', soft: '#e6eef6',
    ghost: ['FUJI', 'SEASONS'],
    title: 'Fuji Through the Seasons', jp: '富士の四季',
    paras: [
      'Mount Fuji’s outline is familiar, but the landscape around it never stays the same. Blossoms soften the foreground, summer greenery brings depth, autumn leaves introduce warmer colours, and winter draws the mountain into sharper contrast. Across four seasons, the same silhouette becomes a different image.'
    ],
    seasons: [
      { k: 'spring', mark: '春', title: 'Framed by Blossoms', tint: '#fbeef1', photo: '39-0', photoJP: '桜越しの富士', photoEN: 'Fuji Through the Blossoms', map: '38-0', labels: ['Shimoyoshida Station'],
        text: 'Spring brings a delicate frame to Mount Fuji. Pale blossoms gather around the distant slopes, contrasting with the snow still visible above. The eye moves between nearby petals and the mountain beyond, between a fleeting detail and a familiar silhouette. Leave a little sky between the branches, and let the flowers guide your gaze towards the summit.' },
      { k: 'summer', mark: '夏', title: 'Colour by the Water', tint: '#eaf3ee', photo: '41-0', photoJP: '湖畔の彩り', photoEN: 'Colour Along the Lakeshore', map: '40-1', labels: ['Lake Kawaguchi', 'Shimoyoshida Station', 'Kawaguchiko Station'],
        text: 'Summer draws attention to the lakeshore: flowers close to the ground, greenery along the banks, and colour reflected across the water. Fuji rises beyond these details, its slopes forming a quieter backdrop. Look from the foreground to the horizon, noticing how small patches of colour give depth to the view and how the surface changes with the breeze.' },
      { k: 'autumn', mark: '秋', title: 'A Frame of Autumn Colour', tint: '#fcefe4', photo: '43-0', photoJP: '紅葉と富士', photoEN: 'Fuji Framed by Autumn Leaves', map: '42-1', labels: ['Mt. Fuji Station', 'Shimoyoshida Station'],
        text: 'Autumn leaves introduce a warmer palette around Fuji. Red and orange branches contrast with the cooler mountain and sky, giving the view a sense of depth. Notice how the foliage frames the summit without completely enclosing it. A gap between the leaves can become the centre of the image, drawing your attention through the foreground towards the distant slopes.' },
      { k: 'winter', mark: '冬', title: 'Stillness After Dusk', tint: '#e3e9f3', photo: '45-0', photoJP: '夕暮れの富士', photoEN: 'Fuji After Dusk', map: '44-1', labels: ['Lake Kawaguchi', 'Kawaguchiko Station'],
        text: 'As daylight fades, Fuji becomes a dark silhouette beneath a deep blue sky. Snow catches the remaining light, while lights along the shore draw a narrow line across the water. Where the surface is calm, the reflection extends the mountain downward. Pause over the quieter details: the fading sky, the illuminated shore, and the space between the two.' }
    ]
  },

  3: {
    ac: '#a2622c', soft: '#f6ece0',
    ghost: ['LOCAL', 'CULTURE'],
    title: 'Immersing in Local Culture', jp: '暮らしにふれる旅',
    introTitle: 'A Closer Look at Local Culture',
    paras: [
      'A place becomes more familiar through the things you do there. Beyond the sights, small encounters bring a journey into focus: the texture of fabric, words appearing through water, the warmth of a tea bowl, and light opening across a summer sky.',
      'This chapter explores four cultural experiences: wearing kimono, drawing a water fortune, joining an introductory tea ceremony, and attending a fireworks festival. Each invites a different kind of participation, from choosing colours and following gestures to sharing a moment with a crowd.',
      'You do not need to know every custom before you begin. Observe, follow the guidance offered, and leave time for the experience to unfold. Between preparation and anticipation, notice the details that stay with you long after the moment has passed.'
    ],
    note: 'Small moments, a closer connection.',
    experiences: [
      { k: 'kimono', jp: '着物で歩く', en: 'A Different Pace', banner: 'c3-banner-kimono', tab: 'Kimono',
        lead: 'Wearing a kimono offers another way to experience a place: through the feel of fabric, the shape of a sleeve, and the movements you begin to notice. A rental experience starts with choosing an outfit and receiving help with dressing, but continues beyond the mirror. Once outside, give yourself time to settle into the clothing. A short walk becomes an opportunity to look closely, pause often, and enjoy the surroundings at a different pace.',
        leadFig: ['50-0', '着物の後ろ姿', 'The Silhouette from Behind', 'wide'],
        parts: [
          { jp: '色と柄', en: 'Finding Your Combination', layout: 'combination', fig: ['52-0', '着物と帯', 'A Pairing of Colour and Pattern', 'tall'], fig2: ['c3-fabric', '色と柄のディテール', 'Details of Colour and Pattern', 'sq'], fig3: ['c3-obi', '帯', 'Obi', 'sq'],
            paras: ['Begin with a kimono that catches your eye, then bring an obi alongside it. This broad sash frames the waist and can change the impression of the whole outfit. Similar colours create a quiet combination, while contrast draws attention to the pairing.',
                    'Look at the pieces together rather than choosing each separately. A delicate floral pattern might sit beside a more structured geometric design, or one shared colour might connect them. Finish with a small bag or hair accessory, then step back from the mirror. Choose a combination you feel comfortable wearing, rather than making every detail stand out.'] },
          { jp: '着付け', en: 'Layer by Layer', layout: 'layers', fig: ['c3-dressing', '仕上げのひと手間', 'The Final Adjustments', 'wide'],
            paras: ['Once the pieces are chosen, the dressing begins. With help from a professional dresser, separate layers become a complete outfit. Watch how the collar is arranged, the fabric is smoothed, and the obi is secured around the waist. Together, the colours, patterns, and textures create a complete outfit, with each detail contributing to the overall balance and character of the look.',
                    'Take this opportunity to notice the care behind each adjustment. A fold is straightened, a tie is tucked away, and the back of the obi takes shape. Rather than treating the fitting as a pause before the outing, enjoy it as part of the experience. The mirror offers a new view of familiar gestures as you turn, stand, and begin to move.',
                    'Before leaving, take a few comfortable steps, turn slowly, and try sitting down. Notice how the clothing feels around your waist and legs. If anything pinches or restricts your movement, ask the dresser for an adjustment. Give yourself time to become familiar with the fit, so you can step outside feeling comfortable and ready to explore.',
                    'This is also the moment to ask practical questions. How should you manage the hem on stairs, or keep your sleeves clear when washing your hands? Ask for a demonstration if you are unsure. Confirm the return time and save the shop’s location before heading out. With these details settled, you can give more attention to the walk and the streets around you.'] },
          { jp: '街歩き', en: 'Out into the Street', layout: 'street', fig: ['c3-kaminarimon', '浅草・雷門', 'An Evening at Kaminarimon, Asakusa', 'tall'], fig2: ['c3-bag', '装いの細部', 'The Finishing Details', 'sq'],
            note: ['Before you go:', 'Check what your rental includes.', 'Choose a short route with time to rest.', 'Save the shop’s location and return time.'],
            paras: ['Once outside, give yourself time to settle into the clothing. Take short, comfortable steps and choose a manageable walk rather than a packed itinerary. Pause when you need to, and notice how the fabric feels as you move, turn, or sit.',
                    'Let photographs become part of the walk rather than its only purpose. A quiet wall, a shopfront, or a moment waiting at a crossing can be enough. Between photographs, leave time simply to look around. Enjoy these ordinary moments: choosing where to stop, noticing small details, and exploring the streets at your own pace.'] }
        ] },
      { k: 'fortune', jp: '水みくじ', en: 'Words on Water', banner: 'c3-fortune-pair-hq.png', tab: 'Water fortune',
        lead: 'A water fortune, or mizu-mikuji, adds a moment of discovery to drawing an omikuji. Its message becomes visible when the paper is wet. Begin by looking at the slip in your hands, then follow the instructions provided to bring it to the designated water. Before reading the message, pause to enjoy the anticipation.',
        lead2: 'As the writing emerges, your attention shifts from the surroundings to the paper in front of you. Notice the movement of the water and the characters becoming readable. Take your time before reaching for your camera or studying the result. The meaning of the message comes afterward; first, there is the pleasure of watching something hidden become visible.',
        leadFig: ['c3-water-slip', '水に触れる', 'Where Paper Meets Water', 'tall'],
        parts: [
          { jp: '文字が現れるまで', en: 'Revealing the Message', fig: ['60-0', '浮かび上がる文字', 'The Words Become Visible', 'tall'],
            note: ['Follow the instructions beside the water.', 'Leave a little room for the next person.'],
            paras: ['Begin by obtaining a water-fortune slip and checking the instructions where you receive it. The arrangement varies between shrines, so look for the designated place to wet the paper rather than using any nearby water. Before approaching, examine the slip while the message is still hidden.',
                    'Bring the paper to the water and wet it as directed. Handle it gently and give other visitors enough room to take part. Keep your attention on the surface as the writing becomes visible. There is no need to rush the moment or repeatedly move the paper in search of a faster result.',
                    'Once the characters are readable, pause and look over the slip. If you would like a photograph, take one without blocking the water area. Then step aside for the next visitor and follow the site’s instructions for handling your wet slip.',
                    'You do not need to understand every phrase immediately. Give yourself time to return to the message once you have stepped away. Here, the experience lies in the sequence of small actions: receiving the paper, touching it to water, waiting, and discovering what had been hidden.'] }
        ] },
      { k: 'tea', jp: '茶道', en: 'A Moment for Tea', banner: 'c3-banner-tea', tab: 'Tea ceremony',
        lead: 'The Japanese tea ceremony centres on preparing and sharing matcha, a powdered green tea. An introductory experience offers visitors a chance to observe the host’s movements, receive a bowl of tea, and notice the care given to each gesture. The utensils, the setting, and the way the tea is presented all contribute to the encounter. Begin by looking and listening: follow the host’s hands, hear the sound of water, and notice the texture of the ceramic bowl.',
        lead2: 'You do not need to arrive knowing every gesture. Choose an experience that welcomes beginners and follow the host’s guidance. Notice how each object is picked up and returned to its place, allowing yourself to settle into the rhythm of the preparation. Ask questions when invited, but leave time simply to observe. The warmth of the bowl, the colour of the matcha, and the small pauses between movements become part of the experience.',
        leadFig: ['c3-tearoom-hq.png', '茶室でのひととき', 'A Moment in the Tea Room', 'wide'],
        parts: [
          { jp: '一服のお茶', en: 'Receiving the Bowl', fig: ['c3-matcha-prep', 'お茶を点てる', 'Preparing Matcha', 'wide'], fig2: ['c3-whisk', '茶筅で点てる', 'Whisking Matcha', 'wide'],
            note: ['Follow the host’s lead.', 'Ask before taking photographs.'],
            paras: ['When you arrive, let the host guide you to your place and explain how the session will unfold. Introductory experiences differ in their seating and level of participation. If sitting on the floor is uncomfortable, ask about the available arrangements before the session begins.',
                    'In a typical introductory matcha service, a Japanese sweet is offered before the tea. Follow the host’s cue about when to eat it. Take a moment to notice its shape, colour, and texture, then enjoy its sweetness before tasting the matcha.',
                    'As the tea is prepared, watch how the utensils are handled. When the bowl is presented, follow the demonstration for receiving, turning, and drinking from it. You do not need to rush to copy every movement. If you are uncertain, a brief question is better than worrying silently about making a mistake.',
                    'Before drinking, notice the bowl’s weight and warmth in your hands. Taste the tea attentively, then return the bowl as instructed. When invited, look more closely at its surface or ask about the objects used during the session. End by thanking the host for the tea and the care that went into preparing it.'] }
        ] },
      { k: 'fireworks', jp: '花火大会', en: 'Under a Summer Sky', banner: 'c3-banner-fireworks', tab: 'Fireworks',
        lead: 'Fireworks festivals, known as hanabi taikai, are a familiar part of summer in Japan. As daylight fades, people gather beside rivers or across the city, some wearing yukata. Conversations soften as the first burst of colour draws everyone’s attention upward.',
        lead2: 'Light opens across the sky, then fades into trails of sparks. Between bursts, darkness returns for a moment. Take time to notice the sounds, the lingering colours, and the pleasure of looking up together.',
        leadFig: ['c3-fireworks-hq.jpg', '夏の夜空', 'A Summer Sky in Bloom', 'sq'],
        parts: [
          { jp: '花火を見上げて', en: 'Waiting for the Next Burst', fig: ['c3-fireworks-couple', '同じ空を見上げる', 'Sharing the Same Sky', 'wide'], fig2: ['c3-fireworks-trails', '光の余韻', 'Trails of Light', 'tall'],
            note: ['Watch a few bursts without your phone.', 'Plan the way home before the first firework.'],
            paras: ['Before setting out, check the organiser’s information for viewing areas, ticket requirements, and any changes caused by weather. Decide how you will arrive and leave, and allow extra time for crowds. A little preparation makes it easier to enjoy the evening once you reach your place.',
                    'Follow staff directions and keep paths clear. Choose an authorised viewing area, and remain aware of the people around you. If you are attending with friends, agree on a meeting point in case you become separated. Bring drinking water and carry only what you can manage comfortably.',
                    'Once the display begins, give yourself time to watch without a screen. Notice the differences between bursts: a wide circle of light, a cluster of smaller sparks, or long trails falling toward the horizon. Listen to the sound and the response of the crowd. The pauses between launches give each new shape room to register.',
                    'Take a few photographs if you wish, keeping your phone or camera from blocking someone else’s view. After the finale, gather your belongings and any rubbish, then follow the directed route out. Leave enough time for the journey back, so the evening can end without a hurried race to the station.'] }
        ] }
    ]
  },

  4: {
    ac: '#8d3f5d', soft: '#f5e8ee',
    ghost: ['LONG', 'SLEEVES'],
    title: 'Stories in Long Sleeves', jp: '振袖',
    paras: [
      'A furisode is recognised by its long, hanging sleeves. Its name means “swinging sleeves,” drawing attention to the movement that gives the garment its distinctive character. Traditionally associated with young unmarried women, it is worn for formal celebrations, including coming-of-age ceremonies. The sleeves create space for colour and pattern to unfold. When the wearer turns or lifts an arm, the fabric changes shape, revealing different parts of the design. Seen in motion, the garment offers a sequence of views rather than a single fixed image.'
    ],
    longSleeve: ['70-0', '長い袖', 'The Long Sleeve'],
    motifs: [
      { kanji: '鶴', en: 'Crane', note: 'A symbol of longevity.', img: 'c4-crane' },
      { kanji: '松', en: 'Pine', note: 'Longevity and endurance.', img: 'c4-pine' },
      { kanji: '竹', en: 'Bamboo', note: 'Strength and resilience.', img: 'c4-bamboo' },
      { kanji: '梅', en: 'Plum Blossom', note: 'Renewal and perseverance.', img: 'c4-detail-plum' }
    ],
    figs: [['73-0', '松竹梅の文様', 'Pine, Bamboo, and Plum Motifs'], ['74-0', '松と霞の文様', 'Pine and Mist Motifs']],
    closing: { jp: '文様に込めた願い', en: 'Wishes Woven into the Design',
      paras: ['The decoration on a kimono can carry associations beyond its appearance. Birds and plants may express wishes for a long life, resilience, or renewal. These meanings invite a closer look at the garment’s colours, textures, and design.',
              'Rather than treating every motif as a fixed code, look at how the elements work together. A crane may appear among branches, or flowers may spread across a sleeve. The design brings individual symbols into a larger scene, combining visual pleasure with auspicious associations.'] }
  },

  5: {
    ac: '#3d6b6a', soft: '#e3eeed',
    ghost: ['READING', 'FORTUNES'],
    introTitle: false, /* the introduction starts straight with its text */
    title: 'Reading Fortunes', jp: '水みくじ',
    paras: [
      'Once the writing appears, a water fortune becomes something to read as well as remember. Look beyond the most prominent characters. Alongside an overall fortune, the slip may contain short passages about wishes, relationships, study, travel, or other concerns. Its meaning lies in these details as much as in the headline result.',
      'Begin with the overall fortune, then read the individual entries. Even a favourable result may advise patience or care, so consider the message as a whole.'
    ],
    figA: ['76-0', '紙に現れた言葉', 'Words Revealed on Paper'],
    figB: ['c5-water-fortune', '言葉を読み解く', 'A Closer Look at the Message'],
    levels: { jp: '吉凶の先に', en: 'Beyond Good and Bad Fortune',
      rows: [['大吉', 'Excellent fortune'], ['吉', 'Good fortune'], ['中吉', 'Moderate good fortune'], ['小吉', 'Small good fortune'], ['凶', 'Bad fortune']] },
    details: { jp: '項目を読み解く', en: 'Reading the Details',
      rows: [['願望', 'Wishes', 'Hopes and desired outcomes.'], ['恋愛', 'Love', 'Romantic relationships.'], ['学問', 'Study', 'Learning and academic pursuits.'], ['商売', 'Business', 'Trade and business matters.'], ['旅行', 'Travel', 'Journeys and travel plans.'], ['失せ物', 'Lost Items', 'Something missing or misplaced.']] },
    endNote: 'Read beyond the first impression.'
  }
};
