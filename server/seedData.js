export const ACCENTS = {
  'en-US': { code: 'en-US', short: 'US', name: 'General American', region: 'United States' },
  'en-GB': { code: 'en-GB', short: 'UK', name: 'British RP', region: 'United Kingdom' },
  'en-AU': { code: 'en-AU', short: 'AU', name: 'Australian', region: 'Australia' }
};

export const L1_PROFILES = {
  general: {
    id: 'general',
    label: 'General / Any Native Language',
    focusSounds: ['TH (/θ, ð/)', 'Schwa reductions (/ə/)', 'Connected speech linking'],
    rhythmTip: 'English is stress-timed: stretch stressed content words and compress small grammar words (to, of, for, the) into quick schwas.',
    recommendedCategory: 'shifters'
  },
  spanish: {
    id: 'spanish',
    label: 'Spanish (Español)',
    focusSounds: ['Tense /iː/ vs Lax /ɪ/ (sheep/ship)', 'Initial /s/ clusters (speak, schedule)', 'V /v/ vs B /b/', 'Schwa (/ə/) reductions'],
    rhythmTip: 'Avoid adding an extra "e" before initial s-clusters ("espeak" → "speak") and relax unstressed vowels instead of pronouncing every written vowel fully.',
    recommendedCategory: 'tricky'
  },
  mandarin: {
    id: 'mandarin',
    label: 'Mandarin Chinese (中文)',
    focusSounds: ['Word-final voiced stops (/d, g, z, v/)', 'TH (/θ, ð/)', 'R /r/ vs L /l/', 'Connected word linking'],
    rhythmTip: 'Hold and gently release final consonants ("bags", "moved", "leave") and link words smoothly across word boundaries rather than stopping between syllables.',
    recommendedCategory: 'tricky'
  },
  hindi: {
    id: 'hindi',
    label: 'Hindi / South Asian Languages',
    focusSounds: ['V /v/ vs W /w/ contrast', 'Aspirated /p, t, k/', 'Alveolar /t, d/ (less retroflex)', 'Sentence stress & intonation'],
    rhythmTip: 'Separate teeth-on-lip /v/ ("very") from rounded-lip /w/ ("warm"), and release a light puff of air on stressed initial /p, t, k/.',
    recommendedCategory: 'tricky'
  },
  japanese: {
    id: 'japanese',
    label: 'Japanese (日本語)',
    focusSounds: ['R /r/ vs L /l/', 'TH (/θ, ð/)', 'V /v/ vs B /b/', 'Consonant clusters without extra vowels'],
    rhythmTip: 'Keep /r/ completely off the roof of your mouth while pressing the tongue tip firmly behind the top teeth for /l/. Avoid adding trailing vowels after final consonants.',
    recommendedCategory: 'tricky'
  },
  french: {
    id: 'french',
    label: 'French (Français)',
    focusSounds: ['Audible H (/h/)', 'TH (/θ, ð/)', 'Alveolar/bunched English /r/', 'Variable word stress'],
    rhythmTip: 'Pronounce initial /h/ with a clear breath ("hand, half") while keeping silent-H words ("honestly") vowel-first, and shift word stress clearly rather than stressing final syllables.',
    recommendedCategory: 'everyday'
  },
  arabic: {
    id: 'arabic',
    label: 'Arabic (العربية)',
    focusSounds: ['Aspirated /p/ vs /b/', 'Lax /ɪ/ vs /iː/', 'Consonant clusters', 'Flap T (US/AU)'],
    rhythmTip: 'Release a distinct burst of air on /p/ ("park, path, priorities") so it contrasts clearly with voiced /b/, and soften rolled /r/ into a smooth English /r/.',
    recommendedCategory: 'tricky'
  },
  portuguese: {
    id: 'portuguese',
    label: 'Portuguese (Português)',
    focusSounds: ['Word-final /t, d/ (no extra "ee")', 'TH (/θ, ð/)', 'Dark L (/ɫ/)', 'Initial /h/ vs /r/'],
    rhythmTip: 'Avoid adding a short /i/ after final consonants ("great" not "greatchi"), and separate breathy /h/ ("hand") from bunched /r/ ("rather").',
    recommendedCategory: 'everyday'
  },
  korean: {
    id: 'korean',
    label: 'Korean (한국어)',
    focusSounds: ['F/V vs P/B', 'R /r/ vs L /l/', 'Z /z/ vs J /dʒ/', 'Tense /iː/ vs Lax /ɪ/'],
    rhythmTip: 'Bring your upper teeth lightly onto your lower lip for /f/ and /v/ ("finish, very, vivid"), and avoid adding an extra vowel onto final English consonants.',
    recommendedCategory: 'tricky'
  }
};

export const SEED_PHRASES = [
  // --- ACCENT SHIFTERS ---
  {
    id: 'sh-1',
    category: 'shifters',
    focus: 'Flap T vs Crisp T & Rhotic R',
    text: 'Can I get a bottle of water when you get a chance?',
    stressed: ['bottle', 'water', 'chance'],
    contour: [0.35, 0.45, 0.55, 0.35, 0.85, 0.3, 0.82, 0.4, 0.35, 0.45, 0.3, 0.78],
    contourNote: 'Rising-friendly question tail',
    targetWpm: 145,
    accents: {
      'en-US': {
        ipa: '/kæn aɪ ɡɛt ə ˈbɑːɾəl əv ˈwɔːɾɚ wɛn ju ɡɛt ə tʃæns/',
        tip: 'Tap the T in "bottle" and "water" lightly like a quick D (flap T), curl your tongue back for the final R in "water", and link "get a" smoothly into "gedda".'
      },
      'en-GB': {
        ipa: '/kæn aɪ ɡet ə ˈbɒtəl əv ˈwɔːtə wen ju ɡet ə tʃɑːns/',
        tip: 'Keep crisp, released T sounds in "bottle" and "water", drop the trailing R in "water" (non-rhotic), and open "chance" into a broad back "ah" (/ɑː/).'
      },
      'en-AU': {
        ipa: '/kæn ɑɪ ɡet ə ˈbɔɾəl əv ˈwoːtə wen ju ɡet ə tʃɐːns/',
        tip: 'Use a gentle flap T in "bottle" and "water" like American English, drop the trailing R in "water", and give "chance" a relaxed open /ɐː/ vowel.'
      }
    },
    sounds: [
      { symbol: 't / ɾ', words: 'bottle, water', cue: 'US & AU tap lightly behind upper teeth; UK releases a crisp puff of air.' },
      { symbol: 'æ vs ɑː', words: 'chance', cue: 'US uses flat /æ/ ("chans"); UK & AU open the jaw to "chahns".' }
    ]
  },
  {
    id: 'sh-2',
    category: 'shifters',
    focus: 'Schedule, Yod-Dropping & BATH Vowel',
    text: "The schedule for Tuesday's half-past class can't be moved.",
    stressed: ['schedule', "Tuesday's", 'half-past', 'class', "can't", 'moved'],
    contour: [0.25, 0.82, 0.35, 0.78, 0.72, 0.7, 0.8, 0.35, 0.45],
    contourNote: 'Firm statement fall on "moved"',
    targetWpm: 135,
    accents: {
      'en-US': {
        ipa: '/ðə ˈskɛdʒuːl fɚ ˈtuːzdeɪz ˈhæf pæst klæs kænt bi muːvd/',
        tip: 'Start "schedule" with /sk/, say "TOOZ-day" without a /j/ glide, and use the flat /æ/ vowel across "half", "past", "class", and "can\'t".'
      },
      'en-GB': {
        ipa: '/ðə ˈʃedjuːl fə ˈtjuːzdeɪz ˈhɑːf pɑːst klɑːs kɑːnt bi muːvd/',
        tip: 'Classic British RP uses "SHED-yool" for "schedule", keeps the /j/ glide in "Tuesday" ("TYOOZ-day"), and uses long /ɑː/ in "half, past, class, can\'t".'
      },
      'en-AU': {
        ipa: '/ðə ˈʃedʒuːl fə ˈtʃuːzdeɪz ˈhɐːf pɐːst klɐːs kɐːnt bi mʉːvd/',
        tip: '"Schedule" starts with /ʃ/, "Tuesday" blends smoothly into "CHOOZ-day", and "half/past/class/can\'t" use the open Australian /ɐː/.'
      }
    },
    sounds: [
      { symbol: 'sk / ʃ', words: 'schedule', cue: 'US: SKED-jool · UK/AU: SHED-yool or SHED-jool.' },
      { symbol: 'æ vs ɑː', words: "half, past, class, can't", cue: 'One of the clearest US vs UK/AU accent markers.' }
    ]
  },
  {
    id: 'sh-3',
    category: 'shifters',
    focus: 'Rhotic vs Non-Rhotic R',
    text: "I'd rather park the car near the garden path.",
    stressed: ['rather', 'park', 'car', 'near', 'garden', 'path'],
    contour: [0.35, 0.78, 0.74, 0.7, 0.62, 0.3, 0.72, 0.38],
    contourNote: 'Even rhythmic peaks, soft fall at end',
    targetWpm: 140,
    accents: {
      'en-US': {
        ipa: '/aɪd ˈræðɚ pɑːrk ðə kɑːr nɪr ðə ˈɡɑːrdən pæθ/',
        tip: 'Keep every R audible in "rather, park, car, near, garden" by curling or bunching the tongue back, and use the flat /æ/ in "rather" and "path".'
      },
      'en-GB': {
        ipa: '/aɪd ˈrɑːðə pɑːk ðə kɑː nɪə ðə ˈɡɑːdən pɑːθ/',
        tip: 'Drop every post-vowel R ("pahk, cah, gah-den") so the vowel stays long and open, and use broad /ɑː/ in "rather" and "path".'
      },
      'en-AU': {
        ipa: '/ɑɪd ˈrɐːðə pɐːk ðə kɐː nɪə ðə ˈɡɐːdən pɐːθ/',
        tip: 'Keep post-vowel R silent like British English, bring the "ah" vowel slightly forward (/ɐː/), and open the "I" in "I\'d" warmly (/ɑɪ/).'
      }
    },
    sounds: [
      { symbol: 'r / ∅', words: 'park, car, garden', cue: 'US pronounces R after vowels; UK & AU lengthen the vowel instead.' },
      { symbol: 'ð / θ', words: 'rather, path', cue: 'Tongue tip lightly between teeth: voiced in "rather", airy in "path".' }
    ]
  },
  {
    id: 'sh-4',
    category: 'shifters',
    focus: 'GOAT Vowel & Linking Rhythm',
    text: "No worries, I'll call you tomorrow morning around nine.",
    stressed: ['worries', 'call', 'tomorrow', 'morning', 'nine'],
    contour: [0.55, 0.75, 0.35, 0.7, 0.35, 0.72, 0.68, 0.4, 0.32],
    contourNote: 'Warm reassurance dip, then steady fall',
    targetWpm: 145,
    accents: {
      'en-US': {
        ipa: '/noʊ ˈwɜːriz aɪl kɔːl ju təˈmɑːroʊ ˈmɔːrnɪŋ əˈraʊnd naɪn/',
        tip: 'Round your lips cleanly on "no" and "tomorrow" (/oʊ/), keep the R strong in "morning", and glide smoothly from "around" into "nine".'
      },
      'en-GB': {
        ipa: '/nəʊ ˈwʌriz aɪl kɔːl ju təˈmɒrəʊ ˈmɔːnɪŋ əˈraʊnd naɪn/',
        tip: 'Start "no" and "tomorrow" with a neutral central vowel (/əʊ/), use a short rounded /ɒ/ in "tomorrow", and say "MAW-ning" without R.'
      },
      'en-AU': {
        ipa: '/nəʉ ˈwɐriz ɑɪl koːl ju təˈmɔrəʉ ˈmoːnɪŋ əˈræɔnd nɑɪn/',
        tip: 'Use the signature relaxed Australian glide on "no" (/əʉ/), keep "morning" non-rhotic with a higher /oː/, and link "no worries" warmly.'
      }
    },
    sounds: [
      { symbol: 'oʊ / əʊ / əʉ', words: 'no, tomorrow', cue: 'US starts back-rounded; UK starts neutral; AU glides forward.' },
      { symbol: 'ɔː', words: 'call, morning', cue: 'UK & AU round the lips tighter than most US speakers.' }
    ]
  },
  {
    id: 'sh-5',
    category: 'shifters',
    focus: 'LOT Vowel & Word-Ending Reductions',
    text: 'The coffee shop on the corner offers better pasta after four.',
    stressed: ['coffee', 'shop', 'corner', 'offers', 'better', 'pasta', 'four'],
    contour: [0.25, 0.74, 0.66, 0.3, 0.25, 0.72, 0.68, 0.76, 0.74, 0.4, 0.48],
    contourNote: 'Natural conversational flow with crisp beats',
    targetWpm: 140,
    accents: {
      'en-US': {
        ipa: '/ðə ˈkɔːfi ʃɑːp ɑːn ðə ˈkɔːrnɚ ˈɔːfɚz ˈbɛɾɚ ˈpɑːstə ˈæftɚ fɔːr/',
        tip: 'Use open /ɑː/ in "shop" and "pasta", tap the T in "better" ("bedder"), and pronounce the R in "corner, offers, better, after, four".'
      },
      'en-GB': {
        ipa: '/ðə ˈkɒfi ʃɒp ɒn ðə ˈkɔːnə ˈɒfəz ˈbetə ˈpæstə ˈɑːftə fɔː/',
        tip: 'Use short rounded /ɒ/ in "coffee, shop, on, offers", short /æ/ in "pasta" (contrast with US /ɑː/), crisp T in "better", and drop trailing Rs.'
      },
      'en-AU': {
        ipa: '/ðə ˈkɔfi ʃɔp ɔn ðə ˈkoːnə ˈɔfəz ˈbeɾə ˈpæstə ˈɐːftə foː/',
        tip: 'Like UK, "pasta" uses short /æ/ and trailing Rs drop; like US, "better" gets a soft flap T.'
      }
    },
    sounds: [
      { symbol: 'ɑː vs æ', words: 'pasta', cue: 'US says "PAH-stuh"; UK & AU say "PASS-tuh".' },
      { symbol: 'ɾ / t', words: 'better', cue: 'Flap T in US & AU; crisp T in British RP.' }
    ]
  },

  // --- EVERYDAY & LINKING ---
  {
    id: 'ev-1',
    category: 'everyday',
    focus: 'Natural Reductions & Weak Forms',
    text: 'What are you going to do after you finish up?',
    stressed: ['do', 'after', 'finish'],
    contour: [0.42, 0.25, 0.25, 0.32, 0.22, 0.85, 0.72, 0.28, 0.68, 0.4],
    contourNote: 'WH-question: peak on "do", gentle fall at end',
    targetWpm: 155,
    accents: {
      'en-US': {
        ipa: '/ˈwʌɾɚ ju ˈɡʌnə duː ˈæftɚ ju ˈfɪnɪʃ ʌp/',
        tip: 'Compress the unstressed opener ("whaddaya gonna") so your voice lands strongly on "DO", "AF-ter", and "FIN-ish".'
      },
      'en-GB': {
        ipa: '/ˈwɒt ə ju ˈɡɒnə duː ˈɑːftə ju ˈfɪnɪʃ ʌp/',
        tip: 'Keep "what are you" light and quick, use the broad /ɑː/ vowel in "after", and land cleanly on "finish up" without stressing "you".'
      },
      'en-AU': {
        ipa: '/ˈwɔɾə ju ˈɡɔnə dʉː ˈɐːftə ju ˈfɪnɪʃ ɐp/',
        tip: 'Tap "what are" lightly, keep "going to" fluid, front the vowel in "do" (/ʉː/), and glide smoothly into "finish up".'
      }
    },
    sounds: [
      { symbol: 'ə (schwa)', words: 'are, to, you', cue: 'Native rhythm comes from shrinking function words to quick schwas.' },
      { symbol: 'f / ʃ', words: 'finish', cue: 'Keep /f/ crisp and end with a soft, wide /ʃ/ ("sh").' }
    ]
  },
  {
    id: 'ev-2',
    category: 'everyday',
    focus: 'Palatal Linking ("Could you")',
    text: 'Could you give me a quick hand with these bags?',
    stressed: ['give', 'quick', 'hand', 'bags'],
    contour: [0.35, 0.3, 0.65, 0.28, 0.22, 0.72, 0.8, 0.32, 0.45, 0.86],
    contourNote: 'Polite yes/no question: clear rise on "bags"',
    targetWpm: 145,
    accents: {
      'en-US': {
        ipa: '/ˈkʊdʒu ˈɡɪmi ə kwɪk hænd wɪð ðiːz bæɡz/',
        tip: 'Blend /d/ + /j/ in "could you" into a smooth /dʒ/ ("COOD-joo"), keep "quick hand" crisp, and buzz the final /z/ on "bags".'
      },
      'en-GB': {
        ipa: '/ˈkʊdʒu ˈɡɪv mi ə kwɪk hænd wɪð ðiːz bæɡz/',
        tip: 'Link "could you" cleanly into /kʊdʒu/, keep a short clean /æ/ in "hand" and "bags", and lift your pitch politely on the last word.'
      },
      'en-AU': {
        ipa: '/ˈkʊdʒu ˈɡɪv mi ə kwɪk hænd wɪð ðiːz bæɡz/',
        tip: 'Merge "could you" naturally, keep the vowel in "hand/bags" bright and slightly raised, and end with a friendly rising lift.'
      }
    },
    sounds: [
      { symbol: 'd + j → dʒ', words: 'could you', cue: 'Don\'t pause between "could" and "you"—blend into "COOD-joo".' },
      { symbol: 'z', words: 'these, bags', cue: 'Hold a brief voiced buzz at the end of "bags" (not "baks").' }
    ]
  },
  {
    id: 'ev-3',
    category: 'everyday',
    focus: 'Syllable Compression & Emphasis',
    text: 'I meant to tell you, that restaurant was actually amazing.',
    stressed: ['meant', 'tell', 'restaurant', 'actually', 'amazing'],
    contour: [0.25, 0.68, 0.28, 0.65, 0.35, 0.4, 0.72, 0.28, 0.66, 0.9],
    contourNote: 'Expressive high peak on "a-MA-zing"',
    targetWpm: 140,
    accents: {
      'en-US': {
        ipa: '/aɪ mɛnt tə ˈtɛl ju ðæt ˈrɛstərɑːnt wəz ˈæktʃuəli əˈmeɪzɪŋ/',
        tip: 'Merge the double T in "meant to" into one held stop, say "RES-tuh-rahnt", and stretch the stressed "MA" in "amazing".'
      },
      'en-GB': {
        ipa: '/aɪ ment tə ˈtel ju ðæt ˈrestrɒnt wəz ˈæktʃuəli əˈmeɪzɪŋ/',
        tip: 'Compress "restaurant" to two crisp syllables ("RES-tront") with a rounded /ɒ/, and let "amazing" drop cleanly from a high pitch.'
      },
      'en-AU': {
        ipa: '/ɑɪ ment tə ˈtel ju ðæt ˈrestrɔnt wəz ˈæktʃʉəli əˈmæɪzɪŋ/',
        tip: 'Keep "restaurant" brisk ("RES-tront"), glide "amazing" with the open /æɪ/ diphthong, and lean slightly on "actually".'
      }
    },
    sounds: [
      { symbol: 't + t', words: 'meant to', cue: 'Hold the T once and release into "to" instead of saying two separate Ts.' },
      { symbol: 'eɪ / æɪ', words: 'amazing', cue: 'Hold the stressed vowel longer to sound genuinely enthusiastic.' }
    ]
  },
  {
    id: 'ev-4',
    category: 'everyday',
    focus: 'Silent H & Voiced /ŋɡ/',
    text: 'Honestly, it took a lot longer than we expected.',
    stressed: ['Honestly', 'lot', 'longer', 'expected'],
    contour: [0.8, 0.3, 0.45, 0.22, 0.72, 0.78, 0.28, 0.32, 0.65],
    contourNote: 'Introductory rise on "Honestly", steady fall',
    targetWpm: 140,
    accents: {
      'en-US': {
        ipa: '/ˈɑːnəstli ɪt tʊk ə lɑːt ˈlɔːŋɡɚ ðæn wi ɪkˈspɛktɪd/',
        tip: 'Keep the H completely silent in "honestly", open your jaw on "honestly" and "lot" (/ɑː/), and pronounce the /ɡ/ inside "lon-ger".'
      },
      'en-GB': {
        ipa: '/ˈɒnɪstli ɪt tʊk ə lɒt ˈlɒŋɡə ðən wi ɪkˈspektɪd/',
        tip: 'Round your lips lightly for the short /ɒ/ in "honestly, lot, longer", drop the trailing R in "longer", and soften "than" to /ðən/.'
      },
      'en-AU': {
        ipa: '/ˈɔnəstli ɪt tʊk ə lɔt ˈlɔŋɡə ðən wi ɪkˈspektəd/',
        tip: 'Keep "honestly/lot/longer" compact and rounded, drop final R in "longer", and relax unstressed vowels gently.'
      }
    },
    sounds: [
      { symbol: '∅h', words: 'honestly', cue: 'Silent H—start directly on the vowel.' },
      { symbol: 'ŋɡ', words: 'longer', cue: 'Unlike "singer" (/ŋ/), "longer" keeps an audible /ɡ/ before the ending.' }
    ]
  },
  {
    id: 'ev-5',
    category: 'everyday',
    focus: 'Vowel-to-Vowel Gliding ("Go out" / "See it")',
    text: 'Do you want to go out and see it before it gets dark?',
    stressed: ['want', 'go', 'out', 'see', 'gets', 'dark'],
    contour: [0.25, 0.25, 0.62, 0.22, 0.68, 0.76, 0.25, 0.72, 0.3, 0.42, 0.28, 0.65, 0.85],
    contourNote: 'Casual yes/no question with smooth linking',
    targetWpm: 150,
    accents: {
      'en-US': {
        ipa: '/du ju ˈwɑːnə ɡoʊ waʊt ən siː jɪt bɪˈfɔːr ɪt ɡɛts dɑːrk/',
        tip: 'Insert a natural /w/ glide between "go out" ("go-wout") and a /j/ glide between "see it" ("see-yit")—no choppy glottal stops.'
      },
      'en-GB': {
        ipa: '/də ju ˈwɒnt tə ɡəʊ waʊt ən siː jɪt bɪˈfɔːr ɪt ɡets dɑːk/',
        tip: 'Use a linking R between "before it" ("bi-FAW-rit"), keep "dark" non-rhotic, and glide smoothly across "go out" and "see it".'
      },
      'en-AU': {
        ipa: '/də ju ˈwɔnt tə ɡəʉ wæɔt ən siː jɪt bɪˈfoːr ɪt ɡets dɐːk/',
        tip: 'Link "before it" with a soft linking R, keep "dark" open and R-free, and lift your tone naturally on "dark?".'
      }
    },
    sounds: [
      { symbol: 'w-glide', words: 'go out', cue: 'Rounded lips on "go" glide right into "out" ("go-wout").' },
      { symbol: 'j-glide', words: 'see it', cue: 'High tongue on "see" glides into "it" ("see-yit").' }
    ]
  },

  // --- WORKPLACE ---
  {
    id: 'wk-1',
    category: 'workplace',
    focus: 'Executive Pacing & Multi-Syllable Stress',
    text: "Let's walk through the key priorities for this quarter.",
    stressed: ['walk', 'key', 'priorities', 'quarter'],
    contour: [0.42, 0.68, 0.48, 0.25, 0.78, 0.85, 0.28, 0.38, 0.6],
    contourNote: 'Confident meeting opener, grounded ending',
    targetWpm: 135,
    accents: {
      'en-US': {
        ipa: '/lɛts wɔːk θruː ðə kiː praɪˈɔːrəɾiz fɚ ðɪs ˈkwɔːrtɚ/',
        tip: 'Put clear stress on the second syllable of "pri-OR-i-ties" with a soft flap T, keep the R strong in "quarter", and link "walk through".'
      },
      'en-GB': {
        ipa: '/lets wɔːk θruː ðə kiː praɪˈɒrətiz fə ðɪs ˈkwɔːtə/',
        tip: 'Keep the /t/ crisp in "priorities", drop the R in "for" and "quarter" ("KWAW-tuh"), and keep an unhurried, measured cadence.'
      },
      'en-AU': {
        ipa: '/lets woːk θrʉː ðə kiː prɑɪˈɔrəɾiz fə ðɪs ˈkwoːtə/',
        tip: 'Round "walk" and "quarter" smoothly (/oː/), tap the T in "priorities", and finish with a steady downward pitch for authority.'
      }
    },
    sounds: [
      { symbol: 'ˈɔːr / ˈɒr', words: 'priorities', cue: 'Primary stress is on the 2nd syllable: pri-OR-i-ties.' },
      { symbol: 'θr', words: 'through', cue: 'Start with tongue tip between teeth, then pull straight back for /r/.' }
    ]
  },
  {
    id: 'wk-2',
    category: 'workplace',
    focus: 'Pausing & Thought Groups',
    text: "That's a great question, let me break down the numbers.",
    stressed: ['great', 'question', 'break', 'down', 'numbers'],
    contour: [0.4, 0.22, 0.75, 0.72, 0.35, 0.3, 0.78, 0.7, 0.25, 0.55],
    contourNote: 'Brief micro-pause after "question"',
    targetWpm: 135,
    accents: {
      'en-US': {
        ipa: '/ðæts ə ɡreɪt ˈkwɛstʃən lɛt mi breɪk daʊn ðə ˈnʌmbɚz/',
        tip: 'Take a clean half-beat pause after "question", stress both parts of "break down", and keep the R + voiced Z clear in "numbers".'
      },
      'en-GB': {
        ipa: '/ðæts ə ɡreɪt ˈkwestʃən let mi breɪk daʊn ðə ˈnʌmbəz/',
        tip: 'Release the /t/ cleanly in "great", pause smoothly after "question", and end "numbers" cleanly without R ("NUM-buhz").'
      },
      'en-AU': {
        ipa: '/ðæts ə ɡræɪt ˈkwestʃən let mi bræɪk dæɔn ðə ˈnɐmbəz/',
        tip: 'Keep "great" and "break" relaxed with the /æɪ/ glide, drop R in "numbers", and land firmly on the final word.'
      }
    },
    sounds: [
      { symbol: 'stʃ', words: 'question', cue: 'Pronounce "KWES-chun" (avoid dropping the /s/ or saying "kwes-shun").' },
      { symbol: 'eɪ', words: 'great, break', cue: 'Keep the diphthong full so "great" doesn\'t shorten toward "get".' }
    ]
  },
  {
    id: 'wk-3',
    category: 'workplace',
    focus: 'Word Stress Contrast (a-LIGN / TIME-line)',
    text: 'We should align on the timeline before the final review.',
    stressed: ['align', 'timeline', 'before', 'final', 'review'],
    contour: [0.3, 0.35, 0.75, 0.3, 0.25, 0.82, 0.55, 0.25, 0.72, 0.65],
    contourNote: 'Crisp peaks on content words',
    targetWpm: 135,
    accents: {
      'en-US': {
        ipa: '/wi ʃʊd əˈlaɪn ɑːn ðə ˈtaɪmlaɪn bɪˈfɔːr ðə ˈfaɪnəl rɪˈvjuː/',
        tip: 'Stress the second syllable in "a-LIGN" and "re-VIEW", and the first syllable in "TIME-line" and "FI-nal".'
      },
      'en-GB': {
        ipa: '/wi ʃʊd əˈlaɪn ɒn ðə ˈtaɪmlaɪn bɪˈfɔː ðə ˈfaɪnəl rɪˈvjuː/',
        tip: 'Keep "on" short and rounded (/ɒ/), drop final R in "before", and articulate the /j/ glide clearly in "review" ("ri-VYOO").'
      },
      'en-AU': {
        ipa: '/wi ʃʊd əˈlɑɪn ɔn ðə ˈtɑɪmlɑɪn bɪˈfoː ðə ˈfɑɪnəl rɪˈvjʉː/',
        tip: 'Keep the warm /ɑɪ/ vowel consistent across "align, timeline, final", drop R in "before", and finish cleanly on "review".'
      }
    },
    sounds: [
      { symbol: 'aɪ / ɑɪ', words: 'align, timeline, final', cue: 'Open wide and glide smoothly upward toward /ɪ/.' },
      { symbol: 'vj', words: 'review', cue: 'Top teeth on lower lip for /v/, then glide into "yoo".' }
    ]
  },
  {
    id: 'wk-4',
    category: 'workplace',
    focus: 'Consonant-to-Vowel Linking',
    text: 'Thanks everyone for joining, feel free to jump in anytime.',
    stressed: ['Thanks', 'everyone', 'joining', 'free', 'jump', 'anytime'],
    contour: [0.75, 0.65, 0.28, 0.7, 0.45, 0.76, 0.28, 0.72, 0.48, 0.62],
    contourNote: 'Warm, welcoming presentation tone',
    targetWpm: 140,
    accents: {
      'en-US': {
        ipa: '/θæŋks ˈɛvriwʌn fɚ ˈdʒɔɪnɪŋ fiːl friː tə dʒʌmp ɪn ˈɛnitaɪm/',
        tip: 'Start with a crisp voiceless TH in "thanks", compress "everyone" to 3 beats ("EV-ree-wun"), and link "jump in" as "jum-pin".'
      },
      'en-GB': {
        ipa: '/θæŋks ˈevriwʌn fə ˈdʒɔɪnɪŋ fiːl friː tə dʒʌmp ɪn ˈenitaɪm/',
        tip: 'Keep /θ/ clean in "thanks", reduce "for" and "to" to light schwas, and connect "jump in anytime" seamlessly.'
      },
      'en-AU': {
        ipa: '/θæŋks ˈevriwɐn fə ˈdʒoɪnɪŋ fiːl friː tə dʒɐmp ɪn ˈenitɑɪm/',
        tip: 'Keep a friendly conversational flow, relax "for" and "to", and give "anytime" a warm, open finish.'
      }
    },
    sounds: [
      { symbol: 'p + ɪ', words: 'jump in', cue: 'Carry the /p/ straight into "in" ("jum-pin") for natural flow.' },
      { symbol: 'θ', words: 'thanks', cue: 'Gentle tongue-tip contact between teeth—avoid /s/ ("sanks") or /t/ ("tanks").' }
    ]
  },
  {
    id: 'wk-5',
    category: 'workplace',
    focus: 'Interview Clarity & Past-Tense -ed Endings',
    text: 'I led the redesign, shipped early, and improved reliability.',
    stressed: ['led', 'redesign', 'shipped', 'early', 'improved', 'reliability'],
    contour: [0.25, 0.72, 0.25, 0.82, 0.75, 0.7, 0.25, 0.76, 0.86],
    contourNote: 'Three-part list: slight rise on items 1 & 2, firm fall on 3',
    targetWpm: 132,
    accents: {
      'en-US': {
        ipa: '/aɪ lɛd ðə ˌriːdɪˈzaɪn ʃɪpt ˈɜːrli ənd ɪmˈpruːvd rɪˌlaɪəˈbɪləɾi/',
        tip: 'Notice "-ed" sounds like /t/ in "shipped" (voiceless /p/) and /d/ in "improved" (voiced /v/)—never add an extra syllable! Stress "re-li-a-BIL-i-ty".'
      },
      'en-GB': {
        ipa: '/aɪ led ðə ˌriːdɪˈzaɪn ʃɪpt ˈɜːli ənd ɪmˈpruːvd rɪˌlaɪəˈbɪləti/',
        tip: 'Drop the R in "early", keep /t/ crisp in "reliability", and use crisp one-syllable endings on "shipped" (/t/) and "improved" (/d/).'
      },
      'en-AU': {
        ipa: '/ɑɪ led ðə ˌriːdɪˈzɑɪn ʃɪpt ˈɜːli ənd ɪmˈprʉːvd rɪˌlɑɪəˈbɪləɾi/',
        tip: 'Keep "early" non-rhotic, use a soft flap T in "reliability", and end your three-item list on a confident downward tone.'
      }
    },
    sounds: [
      { symbol: '-ed → /t, d/', words: 'shipped, improved', cue: '"shipped" ends in /t/ (1 syllable); "improved" ends in /d/ (2 syllables).' },
      { symbol: 'ˈbɪl', words: 'reliability', cue: 'Primary stress falls right before "-ity": re-li-a-BIL-i-ty.' }
    ]
  },

  // --- TRICKY SOUNDS ---
  {
    id: 'tr-1',
    category: 'tricky',
    focus: 'Voiceless /θ/ vs Voiced /ð/ (TH)',
    text: 'I think this Thursday is the third birthday this month.',
    stressed: ['think', 'Thursday', 'third', 'birthday', 'month'],
    contour: [0.25, 0.72, 0.4, 0.82, 0.3, 0.25, 0.78, 0.75, 0.38, 0.6],
    contourNote: 'Slow down slightly to keep every TH distinct',
    targetWpm: 125,
    accents: {
      'en-US': {
        ipa: '/aɪ θɪŋk ðɪs ˈθɜːrzdeɪ ɪz ðə θɜːrd ˈbɜːrθdeɪ ðɪs mʌnθ/',
        tip: 'Place your tongue tip gently between your teeth—buzz your throat on "this/the" (/ð/) and blow pure air on "think/Thursday/third/birthday/month" (/θ/).'
      },
      'en-GB': {
        ipa: '/aɪ θɪŋk ðɪs ˈθɜːzdeɪ ɪz ðə θɜːd ˈbɜːθdeɪ ðɪs mʌnθ/',
        tip: 'Keep light tongue-between-teeth contact for every TH, while keeping the /ɜː/ vowel smooth and R-free in "Thursday, third, birthday".'
      },
      'en-AU': {
        ipa: '/ɑɪ θɪŋk ðɪs ˈθɜːzdeɪ ɪz ðə θɜːd ˈbɜːθdeɪ ðɪs mɐnθ/',
        tip: 'Focus on crisp tongue-tip placement for both TH sounds, keep "Thursday/third/birthday" non-rhotic, and finish cleanly on /θ/ in "month".'
      }
    },
    sounds: [
      { symbol: 'θ (voiceless)', words: 'think, Thursday, third, birthday, month', cue: 'Air only—touch your throat to verify zero vibration.' },
      { symbol: 'ð (voiced)', words: 'this, the', cue: 'Same tongue position, but turn your voice on.' }
    ]
  },
  {
    id: 'tr-2',
    category: 'tricky',
    focus: 'Tense /iː/ vs Lax /ɪ/ (Sheep vs Ship)',
    text: 'Please leave the cheap green sheets on the living room seat.',
    stressed: ['leave', 'cheap', 'green', 'sheets', 'living', 'seat'],
    contour: [0.55, 0.75, 0.25, 0.7, 0.72, 0.78, 0.3, 0.25, 0.74, 0.55, 0.45],
    contourNote: 'Hold long /iː/ vowels noticeably longer than /ɪ/',
    targetWpm: 125,
    accents: {
      'en-US': {
        ipa: '/pliːz liːv ðə tʃiːp ɡriːn ʃiːts ɑːn ðə ˈlɪvɪŋ ruːm siːt/',
        tip: 'Stretch and tense your lips in a slight smile for "leave, cheap, green, sheets, seat" (/iː/), then completely relax for short "living" (/ɪ/).'
      },
      'en-GB': {
        ipa: '/pliːz liːv ðə tʃiːp ɡriːn ʃiːts ɒn ðə ˈlɪvɪŋ ruːm siːt/',
        tip: 'Keep the length contrast sharp between tense /iː/ and quick relaxed /ɪ/ in "living", and release the final /t/ clearly in "seat".'
      },
      'en-AU': {
        ipa: '/pliːz liːv ðə tʃiːp ɡriːn ʃiːts ɔn ðə ˈlɪvɪŋ rʉːm siːt/',
        tip: 'Maintain clear duration contrast between /iː/ and /ɪ/, and notice the slightly forward /ʉː/ vowel in "room".'
      }
    },
    sounds: [
      { symbol: 'iː (tense)', words: 'please, leave, cheap, green, sheets, seat', cue: 'High front tongue, slight smile, held slightly longer.' },
      { symbol: 'ɪ (lax)', words: 'living', cue: 'Relaxed lips and jaw, shorter duration (avoid "lee-ving").' }
    ]
  },
  {
    id: 'tr-3',
    category: 'tricky',
    focus: 'R /r/ vs L /l/ Articulation',
    text: 'Really loyal leaders rarely lose their light.',
    stressed: ['Really', 'loyal', 'leaders', 'rarely', 'lose', 'light'],
    contour: [0.75, 0.7, 0.78, 0.72, 0.68, 0.35, 0.5],
    contourNote: 'Deliberate pace—feel tongue contact vs no contact',
    targetWpm: 120,
    accents: {
      'en-US': {
        ipa: '/ˈrɪəli ˈlɔɪəl ˈliːdɚz ˈrɛrli luːz ðɛr laɪt/',
        tip: 'Press the tongue tip firmly behind the top teeth for /l/ ("loyal, leaders, lose, light"). For /r/ ("really, rarely"), pull the tongue back with zero roof contact!'
      },
      'en-GB': {
        ipa: '/ˈrɪəli ˈlɔɪəl ˈliːdəz ˈreəli luːz ðeə laɪt/',
        tip: 'Separate firm tongue-tip /l/ from floating-tongue /r/ at the start of "really" and "rarely", while dropping trailing R in "leaders" and "their".'
      },
      'en-AU': {
        ipa: '/ˈrɪəli ˈloɪəl ˈliːdəz ˈreəli lʉːz ðeə lɑɪt/',
        tip: 'Keep /r/ bunched without touching the tooth ridge, tap cleanly on /l/, and keep "leaders" and "their" non-rhotic.'
      }
    },
    sounds: [
      { symbol: 'r', words: 'really, rarely', cue: 'Tongue tip curls or bunches back—never touches the roof of the mouth.' },
      { symbol: 'l', words: 'loyal, leaders, lose, light', cue: 'Tongue tip presses squarely onto the ridge behind your upper front teeth.' }
    ]
  },
  {
    id: 'tr-4',
    category: 'tricky',
    focus: 'V /v/ vs W /w/ Contrast',
    text: 'Very vivid violet waves washed over the warm village.',
    stressed: ['Very', 'vivid', 'violet', 'waves', 'washed', 'over', 'warm', 'village'],
    contour: [0.74, 0.7, 0.76, 0.72, 0.65, 0.62, 0.25, 0.72, 0.48],
    contourNote: 'Exaggerate lip shape at 0.7× first, then speed up',
    targetWpm: 125,
    accents: {
      'en-US': {
        ipa: '/ˈvɛri ˈvɪvɪd ˈvaɪələt weɪvz wɑːʃt ˈoʊvɚ ðə wɔːrm ˈvɪlɪdʒ/',
        tip: 'For /v/ ("very, vivid, violet, over, village"), rest upper teeth gently on your lower lip. For /w/ ("waves, washed, warm"), round both lips into a tight "oo" with no tooth contact.'
      },
      'en-GB': {
        ipa: '/ˈveri ˈvɪvɪd ˈvaɪələt weɪvz wɒʃt ˈəʊvə ðə wɔːm ˈvɪlɪdʒ/',
        tip: 'Keep teeth-on-lip /v/ completely distinct from rounded-lip /w/, use short rounded /ɒ/ in "washed", and keep "over/warm" non-rhotic.'
      },
      'en-AU': {
        ipa: '/ˈveri ˈvɪvəd ˈvɑɪələt wæɪvz wɔʃt ˈəʉvə ðə woːm ˈvɪlɪdʒ/',
        tip: 'Contrast top-teeth-on-lower-lip /v/ against pure rounded /w/, keep "warm" R-free, and glide smoothly into "village".'
      }
    },
    sounds: [
      { symbol: 'v', words: 'very, vivid, violet, over, village', cue: 'Upper front teeth touch inner lower lip + vocal vibration.' },
      { symbol: 'w', words: 'waves, washed, warm', cue: 'Round both lips forward like blowing out a candle—no teeth on lip.' }
    ]
  },
  {
    id: 'tr-5',
    category: 'tricky',
    focus: 'Dark L /ɫ/ & Final Consonant Clusters',
    text: 'The small gold bell fell quietly into the cold pool.',
    stressed: ['small', 'gold', 'bell', 'fell', 'quietly', 'cold', 'pool'],
    contour: [0.25, 0.7, 0.74, 0.72, 0.68, 0.6, 0.3, 0.25, 0.74, 0.45],
    contourNote: 'Pull back of tongue slightly toward throat on dark L',
    targetWpm: 125,
    accents: {
      'en-US': {
        ipa: '/ðə smɔːl ɡoʊld bɛl fɛl ˈkwaɪətli ˈɪntu ðə koʊld puːl/',
        tip: 'End "small, gold, bell, fell, cold, pool" with a resonant dark L (back of tongue raised lightly), and release the final /d/ cleanly in "gold" and "cold".'
      },
      'en-GB': {
        ipa: '/ðə smɔːl ɡəʊld bel fel ˈkwaɪətli ˈɪntə ðə kəʊld puːl/',
        tip: 'Keep a smooth dark L at the end of syllables, avoid dropping /d/ in "gold/cold", and keep "quietly" crisp in three syllables.'
      },
      'en-AU': {
        ipa: '/ðə smoːl ɡəʉld bel fel ˈkwɑɪətli ˈɪntə ðə kəʉld pʉːl/',
        tip: 'Notice the warm rounded dark L in "pool" and "cold", while keeping "bell" and "fell" crisp and clear.'
      }
    },
    sounds: [
      { symbol: 'ɫ (dark L)', words: 'small, gold, bell, cold, pool', cue: 'Raise the back of the tongue slightly while the tip rises toward the ridge.' },
      { symbol: 'ld', words: 'gold, cold', cue: 'Finish the /l/ into a gentle voiced /d/ release.' }
    ]
  }
];

export const SEED_MINIMAL_PAIRS = [
  // /iː/ vs /ɪ/
  { id: 'mp-1', contrast: 'i_long_short', contrastLabel: '/iː/ vs /ɪ/ (Sheep / Ship)', wordA: 'sheep', ipaA: '/ʃiːp/', wordB: 'ship', ipaB: '/ʃɪp/', cue: 'Smile and hold /iː/ longer in "sheep"; relax lips and shorten /ɪ/ in "ship".' },
  { id: 'mp-2', contrast: 'i_long_short', contrastLabel: '/iː/ vs /ɪ/ (Sheep / Ship)', wordA: 'leave', ipaA: '/liːv/', wordB: 'live', ipaB: '/lɪv/', cue: '"Leave" stretches a tense high vowel; "live" drops the tongue slightly and cuts short.' },
  { id: 'mp-3', contrast: 'i_long_short', contrastLabel: '/iː/ vs /ɪ/ (Sheep / Ship)', wordA: 'seat', ipaA: '/siːt/', wordB: 'sit', ipaB: '/sɪt/', cue: 'Feel cheek tension on "seat" vs total lip relaxation on "sit".' },
  { id: 'mp-4', contrast: 'i_long_short', contrastLabel: '/iː/ vs /ɪ/ (Sheep / Ship)', wordA: 'feel', ipaA: '/fiːl/', wordB: 'fill', ipaB: '/fɪl/', cue: 'Hold "feel" cleanly before the dark L; keep "fill" quick and relaxed.' },

  // /θ/ vs /s/
  { id: 'mp-5', contrast: 'th_s', contrastLabel: '/θ/ vs /s/ (Think / Sink)', wordA: 'think', ipaA: '/θɪŋk/', wordB: 'sink', ipaB: '/sɪŋk/', cue: 'Tongue tip gently between teeth for "think"; tongue behind teeth for "sink".' },
  { id: 'mp-6', contrast: 'th_s', contrastLabel: '/θ/ vs /s/ (Think / Sink)', wordA: 'thick', ipaA: '/θɪk/', wordB: 'sick', ipaB: '/sɪk/', cue: 'Keep airflow soft and wide between teeth for "thick" vs sharp hiss for "sick".' },
  { id: 'mp-7', contrast: 'th_s', contrastLabel: '/θ/ vs /s/ (Think / Sink)', wordA: 'path', ipaA: '/pæθ/', wordB: 'pass', ipaB: '/pæs/', cue: 'Slide tongue forward between teeth on the final sound of "path".' },
  { id: 'mp-8', contrast: 'th_s', contrastLabel: '/θ/ vs /s/ (Think / Sink)', wordA: 'mouth', ipaA: '/maʊθ/', wordB: 'mouse', ipaB: '/maʊs/', cue: 'End "mouth" with airy tongue-between-teeth /θ/, not hissing /s/.' },

  // /r/ vs /l/
  { id: 'mp-9', contrast: 'r_l', contrastLabel: '/r/ vs /l/ (Right / Light)', wordA: 'right', ipaA: '/raɪt/', wordB: 'light', ipaB: '/laɪt/', cue: 'For "right", tongue pulls back with zero roof contact; for "light", tip presses behind upper teeth.' },
  { id: 'mp-10', contrast: 'r_l', contrastLabel: '/r/ vs /l/ (Right / Light)', wordA: 'pray', ipaA: '/preɪ/', wordB: 'play', ipaB: '/pleɪ/', cue: 'Keep slight lip rounding on /r/ in "pray"; press tongue tip up for /l/ in "play".' },
  { id: 'mp-11', contrast: 'r_l', contrastLabel: '/r/ vs /l/ (Right / Light)', wordA: 'arrive', ipaA: '/əˈraɪv/', wordB: 'alive', ipaB: '/əˈlaɪv/', cue: 'Contrast the floating middle /r/ in "arrive" with firm tip-contact /l/ in "alive".' },
  { id: 'mp-12', contrast: 'r_l', contrastLabel: '/r/ vs /l/ (Right / Light)', wordA: 'correct', ipaA: '/kəˈrɛkt/', wordB: 'collect', ipaB: '/kəˈlɛkt/', cue: 'Notice whether your tongue tip taps the ridge behind your top teeth (/l/) or floats back (/r/).' },

  // /v/ vs /w/
  { id: 'mp-13', contrast: 'v_w', contrastLabel: '/v/ vs /w/ (Vine / Wine)', wordA: 'vine', ipaA: '/vaɪn/', wordB: 'wine', ipaB: '/waɪn/', cue: 'Upper teeth lightly touch lower lip for "vine"; round both lips with zero tooth contact for "wine".' },
  { id: 'mp-14', contrast: 'v_w', contrastLabel: '/v/ vs /w/ (Vine / Wine)', wordA: 'vest', ipaA: '/vɛst/', wordB: 'west', ipaB: '/wɛst/', cue: 'Feel lip vibration against upper teeth on "vest" vs tight lip circle on "west".' },
  { id: 'mp-15', contrast: 'v_w', contrastLabel: '/v/ vs /w/ (Vine / Wine)', wordA: 'vet', ipaA: '/vɛt/', wordB: 'wet', ipaB: '/wɛt/', cue: 'Don\'t round your lips on "vet"; don\'t bite your lip on "wet".' },
  { id: 'mp-16', contrast: 'v_w', contrastLabel: '/v/ vs /w/ (Vine / Wine)', wordA: 'veil', ipaA: '/veɪl/', wordB: 'whale', ipaB: '/weɪl/', cue: 'Clear labiodental friction on "veil" vs smooth bilabial glide on "whale".' },

  // /æ/ vs /ɛ/
  { id: 'mp-17', contrast: 'ae_e', contrastLabel: '/æ/ vs /ɛ/ (Bad / Bed)', wordA: 'bad', ipaA: '/bæd/', wordB: 'bed', ipaB: '/bɛd/', cue: 'Drop your jaw noticeably wider for "bad" (/æ/) than for "bed" (/ɛ/).' },
  { id: 'mp-18', contrast: 'ae_e', contrastLabel: '/æ/ vs /ɛ/ (Bad / Bed)', wordA: 'man', ipaA: '/mæn/', wordB: 'men', ipaB: '/mɛn/', cue: 'Open and flatten the tongue on "man"; keep jaw mid-relaxed on "men".' },
  { id: 'mp-19', contrast: 'ae_e', contrastLabel: '/æ/ vs /ɛ/ (Bad / Bed)', wordA: 'pan', ipaA: '/pæn/', wordB: 'pen', ipaB: '/pɛn/', cue: 'Check in a mirror: your mouth opens almost twice as wide for "pan" as "pen".' },
  { id: 'mp-20', contrast: 'ae_e', contrastLabel: '/æ/ vs /ɛ/ (Bad / Bed)', wordA: 'flash', ipaA: '/flæʃ/', wordB: 'flesh', ipaB: '/flɛʃ/', cue: 'Keep the vowel low and bright in "flash" vs neutral mid-front in "flesh".' },

  // /p/ vs /b/
  { id: 'mp-21', contrast: 'p_b', contrastLabel: '/p/ vs /b/ (Pack / Back)', wordA: 'pack', ipaA: '/pæk/', wordB: 'back', ipaB: '/bæk/', cue: 'Hold a finger near your lips: feel a sharp puff of air on "pack", almost none on "back".' },
  { id: 'mp-22', contrast: 'p_b', contrastLabel: '/p/ vs /b/ (Pack / Back)', wordA: 'pear', ipaA: '/pɛər/', wordB: 'bear', ipaB: '/bɛər/', cue: 'Strong voiceless aspiration on /p/ vs voiced vocal cords on /b/.' },
  { id: 'mp-23', contrast: 'p_b', contrastLabel: '/p/ vs /b/ (Pack / Back)', wordA: 'pin', ipaA: '/pɪn/', wordB: 'bin', ipaB: '/bɪn/', cue: 'Burst of breath starts "pin"; immediate throat vibration starts "bin".' },
  { id: 'mp-24', contrast: 'p_b', contrastLabel: '/p/ vs /b/ (Pack / Back)', wordA: 'cap', ipaA: '/kæp/', wordB: 'cab', ipaB: '/kæb/', cue: 'Notice the vowel before final voiced /b/ ("cab") is slightly longer than before voiceless /p/ ("cap").' }
];

export const SEED_STRESS_DRILLS = [
  // Word-stress syllable tapping
  {
    id: 'st-1',
    type: 'word-stress',
    word: 'photograph',
    syllables: ['pho', 'to', 'graph'],
    stressIndex: 0,
    context: 'Noun: "She took a stunning photograph at sunset."',
    ipa: '/ˈfoʊtəɡræf/',
    rule: 'Base noun stresses the 1st syllable (PHO-to-graph).'
  },
  {
    id: 'st-2',
    type: 'word-stress',
    word: 'photography',
    syllables: ['pho', 'tog', 'ra', 'phy'],
    stressIndex: 1,
    context: 'Noun: "He studied portrait photography in London."',
    ipa: '/fəˈtɑːɡrəfi/',
    rule: 'Words ending in "-graphy" pull stress right before the suffix (pho-TOG-ra-phy).'
  },
  {
    id: 'st-3',
    type: 'word-stress',
    word: 'photographic',
    syllables: ['pho', 'to', 'graph', 'ic'],
    stressIndex: 2,
    context: 'Adjective: "She has a photographic memory for names."',
    ipa: '/ˌfoʊtəˈɡræfɪk/',
    rule: 'Words ending in "-ic" almost always stress the syllable right before "-ic" (pho-to-GRAPH-ic).'
  },
  {
    id: 'st-4',
    type: 'word-stress',
    word: 'present (verb)',
    speakText: 'I will present the results tomorrow.',
    syllables: ['pre', 'sent'],
    stressIndex: 1,
    context: 'Verb: "I will pre-SENT the results tomorrow."',
    ipa: '/prɪˈzɛnt/',
    rule: 'Two-syllable noun/verb pairs stress 1st syllable for nouns (PRE-sent) and 2nd for verbs (pre-SENT).'
  },
  {
    id: 'st-5',
    type: 'word-stress',
    word: 'record (noun)',
    speakText: 'We set a new record this quarter.',
    syllables: ['re', 'cord'],
    stressIndex: 0,
    context: 'Noun: "We set a new RE-cord this quarter."',
    ipa: '/ˈrɛkɚd/',
    rule: 'Noun form stresses the 1st syllable (RE-cord); verb form stresses the 2nd (re-CORD).'
  },
  {
    id: 'st-6',
    type: 'word-stress',
    word: 'development',
    syllables: ['de', 'vel', 'op', 'ment'],
    stressIndex: 1,
    context: 'Noun: "Software development moves quickly."',
    ipa: '/dɪˈvɛləpmənt/',
    rule: 'Suffix "-ment" doesn\'t shift the root stress of "de-VEL-op".'
  },
  {
    id: 'st-7',
    type: 'word-stress',
    word: 'economic',
    syllables: ['ec', 'o', 'nom', 'ic'],
    stressIndex: 2,
    context: 'Adjective: "The economic outlook improved."',
    ipa: '/ˌiːkəˈnɑːmɪk/',
    rule: '"-ic" suffix places primary stress immediately before it: ec-o-NOM-ic.'
  },
  {
    id: 'st-8',
    type: 'word-stress',
    word: 'communication',
    syllables: ['com', 'mu', 'ni', 'ca', 'tion'],
    stressIndex: 3,
    context: 'Noun: "Clear communication saves hours."',
    ipa: '/kəˌmjuːnɪˈkeɪʃən/',
    rule: 'Words ending in "-tion" always place primary stress on the syllable directly before "-tion".'
  },

  // Intonation pattern coaching
  {
    id: 'in-1',
    type: 'intonation',
    sentence: 'Where did you leave the keys?',
    pattern: 'falling',
    patternLabel: 'Falling (↘)',
    contour: [0.78, 0.52, 0.48, 0.72, 0.35, 0.25],
    explanation: 'Information (WH-) questions normally finish with a confident downward pitch on the final content word.'
  },
  {
    id: 'in-2',
    type: 'intonation',
    sentence: 'Did you finish the report?',
    pattern: 'rising',
    patternLabel: 'Rising (↗)',
    contour: [0.38, 0.35, 0.56, 0.3, 0.88],
    explanation: 'Yes/No questions rise clearly on the last stressed syllable to invite confirmation.'
  },
  {
    id: 'in-3',
    type: 'intonation',
    sentence: 'Would you prefer coffee or tea?',
    pattern: 'rise-fall',
    patternLabel: 'Rising then Falling (↗ ↘)',
    contour: [0.35, 0.3, 0.52, 0.82, 0.42, 0.26],
    explanation: 'Closed choice questions rise on the first option ("coffee ↗") and fall firmly on the final option ("tea ↘").'
  },
  {
    id: 'in-4',
    type: 'intonation',
    sentence: "We've met before, haven't we?",
    pattern: 'rising',
    patternLabel: 'Rising Tag (↗ Genuine Question)',
    contour: [0.45, 0.65, 0.5, 0.42, 0.86],
    explanation: 'A rising tag question signals you\'re genuinely unsure and asking the listener to confirm.'
  },
  {
    id: 'in-5',
    type: 'intonation',
    sentence: "That presentation went really well, didn't it?",
    pattern: 'falling',
    patternLabel: 'Falling Tag (↘ Seeking Agreement)',
    contour: [0.4, 0.72, 0.55, 0.78, 0.68, 0.45, 0.22],
    explanation: 'A falling tag question expresses warmth and shared agreement—not genuine doubt.'
  },
  {
    id: 'in-6',
    type: 'intonation',
    sentence: 'We need apples, bananas, and berries.',
    pattern: 'rise-fall',
    patternLabel: 'List Intonation (↗ ↗ ↘)',
    contour: [0.32, 0.48, 0.76, 0.8, 0.38, 0.26],
    explanation: 'Lists lift slightly on every non-final item ("apples ↗, bananas ↗") and drop cleanly on the last item ("berries ↘").'
  }
];
