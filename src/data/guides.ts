import { BilingualText, CompositionGuideItem, GoodPoorComparison } from '../types/hub';

export const COMPOSITION_GUIDE_ITEMS: CompositionGuideItem[] = [
  {
    id: 'comp-wide',
    title: { en: 'Wide-Angle Establishing', km: 'ប្លង់ទូលាយបង្ហាញបរិបទ' },
    description: {
      en: 'Places the activity inside its rural Cambodian village, schoolyard, or building context so viewers understand where the work happens.',
      km: 'បង្ហាញសកម្មភាពនៅក្នុងបរិបទភូមិ សាលារៀន ឬអគារជនបទកម្ពុជា ដើម្បីឱ្យអ្នកមើលយល់ពីទីតាំង។',
    },
    whenToUse: {
      en: 'Opening shot of any field report, donor update, or community story.',
      km: 'រូបភាពបើកឆាកសម្រាប់របាយការណ៍មូលដ្ឋាន ឬរឿងរ៉ាវសហគមន៍។',
    },
    cameraTip: {
      en: 'Keep the horizon level and leave calm sky or ground margins around buildings and trees.',
      km: 'រក្សាខ្សែជើងមេឃឱ្យត្រង់ និងទុកចន្លោះផ្ទៃមេឃ ឬដីសមរម្យ។',
    },
    orientation: 'landscape',
    frameKind: 'wide',
  },
  {
    id: 'comp-medium',
    title: { en: 'Medium Shot', km: 'ប្លង់មធ្យម' },
    description: {
      en: 'Frames people from the waist up with clear body language and nearby tools, showing interaction without losing context.',
      km: 'ថតមនុស្សពីចង្កេះឡើងលើ ដោយបង្ហាញកាយវិការ និងឧបករណ៍ក្បែរនោះយ៉ាងច្បាស់។',
    },
    whenToUse: {
      en: 'Training sessions, household interviews, handwashing demos, and meetings.',
      km: 'វគ្គបណ្តុះបណ្តាល ការសម្ភាសន៍គ្រួសារ និងកិច្ចប្រជុំ។',
    },
    cameraTip: {
      en: 'Avoid cutting across joints like wrists or elbows; step one pace back if needed.',
      km: 'ជៀសវាងកាត់ត្រង់សន្លាក់ដៃ ឬកែងដៃ ដោយថយក្រោយមួយជំហាន។',
    },
    orientation: 'landscape',
    frameKind: 'medium',
  },
  {
    id: 'comp-closeup',
    title: { en: 'Close-Up Detail', km: 'ប្លង់ជិតបង្ហាញព័ត៌មានលម្អិត' },
    description: {
      en: 'Focuses tightly on hands, water flow, notebooks, soil samples, tools, or school supplies to add texture and authenticity.',
      km: 'ផ្តោតជិតលើដៃ ទឹកហូរ សៀវភៅ សំណាកដី ឧបករណ៍ ឬសម្ភារៈសិក្សា។',
    },
    whenToUse: {
      en: 'Supporting detail frames alongside wide and medium documentary photos.',
      km: 'រូបភាពជំនួយព័ត៌មានលម្អិត អមជាមួយប្លង់ទូលាយ និងប្លង់មធ្យម។',
    },
    cameraTip: {
      en: 'Tap to lock focus on the hands or object, and simplify the background behind it.',
      km: 'ចុចផ្តោតលើដៃ ឬវត្ថុ ហើយរក្សាផ្ទៃខាងក្រោយឱ្យសាមញ្ញ។',
    },
    orientation: 'landscape',
    frameKind: 'closeup',
  },
  {
    id: 'comp-env-portrait',
    title: { en: 'Environmental Portrait', km: 'រូបថតបុគ្គលក្នុងបរិបទ' },
    description: {
      en: 'Shows a willing staff member, pastor, teacher, or parent naturally in the place where they serve or live.',
      km: 'បង្ហាញបុគ្គលិក គ្រូគង្វាល គ្រូបង្រៀន ឬឪពុកម្តាយនៅកន្លែងបម្រើ ឬរស់នៅ។',
    },
    whenToUse: {
      en: 'Impact stories, testimonies, staff profiles, and leadership features.',
      km: 'រឿងរ៉ាវផលជះ សក្ខីកម្ម និងប្រវត្តិរូបបុគ្គលិក។',
    },
    cameraTip: {
      en: 'Place eyes on the upper third line and soften the background naturally.',
      km: 'ដាក់ភ្នែកលើខ្សែភាគបីខាងលើ និងធ្វើឱ្យផ្ទៃខាងក្រោយព្រិលតិចៗ។',
    },
    orientation: 'portrait',
    frameKind: 'env_portrait',
  },
  {
    id: 'comp-candid',
    title: { en: 'Candid Natural Moment', km: 'ប្លង់ធម្មជាតិមិនកាច់រាង' },
    description: {
      en: 'Captures genuine conversation, concentration, or laughter while participants focus on the activity instead of the lens.',
      km: 'ថតពេលជជែកគ្នា ផ្តោតអារម្មណ៍ ឬសើចដោយធម្មជាតិ ពេលអ្នកចូលរួមមិនសម្លឹងកាមេរ៉ា។',
    },
    whenToUse: {
      en: 'Almost all project activities—preferred over posed waves or thumbs-up.',
      km: 'សកម្មភាពគម្រោងស្ទើរតែទាំងអស់ ប្រសើរជាងការថតកាច់រាង។',
    },
    cameraTip: {
      en: 'Wait quietly for 30 seconds after raising the camera until people relax.',
      km: 'រង់ចាំដោយស្ងប់ស្ងាត់បន្តិច រហូតដល់អ្នកចូលរួមមានអារម្មណ៍ស្រួល។',
    },
    orientation: 'landscape',
    frameKind: 'candid',
  },
  {
    id: 'comp-ots',
    title: { en: 'Over-the-Shoulder', km: 'ប្លង់ពីក្រោយស្មា' },
    description: {
      en: 'Looks past a facilitator, parent, or student’s shoulder toward the notebook, lesson board, or conversation partner.',
      km: 'ថតពីក្រោយស្មាគ្រូ ឪពុកម្តាយ ឬសិស្ស ទៅរកសៀវភៅ ក្តារខៀន ឬដៃគូជជែក។',
    },
    whenToUse: {
      en: 'Showing reading, coaching, homework support, and mentoring without crowding.',
      km: 'បង្ហាញការអាន ការបង្វឹក ការជួយធ្វើកិច្ចការផ្ទះ និងការណែនាំ។',
    },
    cameraTip: {
      en: 'Keep the foreground shoulder slightly soft and focus sharply on the work or face ahead.',
      km: 'ឱ្យស្មាខាងមុខព្រិលបន្តិច ហើយផ្តោតច្បាស់លើសៀវភៅ ឬមុខនៅខាងមុខ។',
    },
    orientation: 'landscape',
    frameKind: 'ots',
  },
  {
    id: 'comp-eye-level',
    title: { en: 'Eye-Level Respect', km: 'ប្លង់ស្មើកម្រិតភ្នែក' },
    description: {
      en: 'Crouching or sitting so the camera matches the subject’s eye height fosters equality, warmth, and dignified storytelling.',
      km: 'អង្គុយ ឬបន្ទាបខ្លួនឱ្យកាមេរ៉ាស្មើកម្រិតភ្នែក បង្ហាញពីភាពស្មើភាព និងសេចក្តីថ្លៃថ្នូរ។',
    },
    whenToUse: {
      en: 'Always when photographing children, seated parents, or elders.',
      km: 'ប្រើជានិច្ចពេលថតកុមារ ឪពុកម្តាយអង្គុយ ឬមនុស្សចាស់។',
    },
    cameraTip: {
      en: 'Never shoot steeply downward at children or seated community members.',
      km: 'កុំថតពីលើចុះក្រោមខ្លាំងមកលើកុមារ ឬអ្នកភូមិដែលអង្គុយ។',
    },
    orientation: 'landscape',
    frameKind: 'eye_level',
  },
  {
    id: 'comp-group',
    title: { en: 'Balanced Group Frame', km: 'ប្លង់ក្រុមមានតុល្យភាព' },
    description: {
      en: 'Arranges small or large groups in two calm rows or a gentle arc so every face is visible and evenly lit.',
      km: 'រៀបចំក្រុមជាពីរជួរ ឬរាងធ្នូ ដើម្បីឱ្យមើលឃើញមុខគ្រប់គ្នាច្បាស់ និងពន្លឺស្មើគ្នា។',
    },
    whenToUse: {
      en: 'Team portraits, village handovers, conferences, and leadership workshops.',
      km: 'រូបថតក្រុមការងារ ពិធីប្រគល់ទទួល សន្និសីទ និងសិក្ខាសាលា។',
    },
    cameraTip: {
      en: 'Take 3–4 quick frames in a row so you can pick one where nobody is blinking.',
      km: 'ថត ៣–៤ សន្លឹកជាប់គ្នា ដើម្បីជ្រើសរើសរូបដែលគ្មានអ្នកបិទភ្នែក។',
    },
    orientation: 'landscape',
    frameKind: 'group',
  },
  {
    id: 'comp-action',
    title: { en: 'Active Work & Motion', km: 'ប្លង់សកម្មភាព និងចលនា' },
    description: {
      en: 'Freezes purposeful physical movement—pumping water, installing casing, writing, serving meals—at the clearest peak moment.',
      km: 'ចាប់យកចលនាការងារ ដូចជាបូមទឹក ដំឡើងបំពង់ សរសេរ ឬលើកអាហារ នៅពេលច្បាស់បំផុត។',
    },
    whenToUse: {
      en: 'Borehole drilling, pump installation, cleaning, outreach, and water flow.',
      km: 'ការខួងអណ្តូង ការដំឡើងស្នប់ ការសម្អាត និងការបម្រើសហគមន៍។',
    },
    cameraTip: {
      en: 'Keep hands steady and use daylight rather than flash to freeze water droplets.',
      km: 'កាន់កាមេរ៉ាឱ្យនឹង និងប្រើពន្លឺធម្មជាតិ ជំនួសឱ្យភ្លើង Flash។',
    },
    orientation: 'landscape',
    frameKind: 'action',
  },
  {
    id: 'comp-before-after',
    title: { en: 'Before & After Pair', km: 'ប្លង់ប្រៀបធៀប មុន និងក្រោយ' },
    description: {
      en: 'Documents the same site or condition from a similar camera angle before intervention and after project completion.',
      km: 'ថតទីតាំងដូចគ្នា ពីមុំស្រដៀងគ្នា មុនពេលអនុវត្ត និងក្រោយពេលគម្រោងបញ្ចប់។',
    },
    whenToUse: {
      en: 'Water access sites, school improvements, facility maintenance, and repairs.',
      km: 'ទីតាំងអណ្តូងទឹក ការកែលម្អសាលារៀន និងការថែទាំអគារ។',
    },
    cameraTip: {
      en: 'Note a fixed landmark (tree, corner wall, path) so the "after" frame lines up cleanly.',
      km: 'ចំណាំសម្គាល់ថេរ (ដើមឈើ ជ្រុងជញ្ជាំង) ដើម្បីឱ្យរូបក្រោយត្រូវមុំគ្នា។',
    },
    orientation: 'landscape',
    frameKind: 'before_after',
  },
  {
    id: 'comp-impact',
    title: { en: 'Impact Storytelling', km: 'ប្លង់និទានផលជះ' },
    description: {
      en: 'Connects the project output directly to daily human benefit—clean water in a family bucket, a child reading confidently, parents engaged.',
      km: 'ភ្ជាប់លទ្ធផលគម្រោងទៅនឹងអត្ថប្រយោជន៍ប្រចាំថ្ងៃ ដូចជាទឹកស្អាតក្នុងធុង កុមារអានសៀវភៅ ឬការគាំទ្រពីឪពុកម្តាយ។',
    },
    whenToUse: {
      en: 'Donor communications, annual reports, case studies, and key social posts.',
      km: 'ទំនាក់ទំនងម្ចាស់ជំនួយ របាយការណ៍ប្រចាំឆ្នាំ និងបណ្តាញសង្គម។',
    },
    cameraTip: {
      en: 'Include both the result (pump, book, home skill) and the person benefiting naturally.',
      km: 'បញ្ចូលទាំងលទ្ធផល (ស្នប់ សៀវភៅ) និងមនុស្សដែលទទួលផលក្នុងស៊ុមតែមួយ។',
    },
    orientation: 'landscape',
    frameKind: 'impact',
  },
  {
    id: 'comp-orientations',
    title: { en: 'Horizontal vs. Vertical', km: 'ប្លង់ផ្តេក និងប្លង់បញ្ឈរ' },
    description: {
      en: 'Shoot landscape (horizontal) for reports, websites, and presentations; shoot portrait (vertical) for social stories, mobile cards, and standing portraits.',
      km: 'ថតផ្តេកសម្រាប់របាយការណ៍ និងគេហទំព័រ។ ថតបញ្ឈរសម្រាប់ទូរស័ព្ទ និងបណ្តាញសង្គម។',
    },
    whenToUse: {
      en: 'Every major activity—capture at least one horizontal and one vertical frame.',
      km: 'សកម្មភាពសំខាន់ៗគួរថតទាំងផ្តេក ១ សន្លឹក និងបញ្ឈរ ១ សន្លឹក។',
    },
    cameraTip: {
      en: 'Turn the camera physically instead of heavily cropping later.',
      km: 'បង្វិលកាមេរ៉ាផ្ទាល់ ជំនួសឱ្យការកាត់តរូបភាពខ្លាំងនៅពេលក្រោយ។',
    },
    orientation: 'portrait',
    frameKind: 'orientations',
  },
];

export const COMPOSITION_REFERENCE_EXAMPLES: Record<
  string,
  Array<{ image: string; title: BilingualText }>
> = {
  'comp-wide': [
    {
      image: '/src/assets/images/wap_01_village_env_1797771542759.jpg',
      title: { en: 'Wide village context', km: 'បរិបទភូមិប្លង់ទូលាយ' },
    },
  ],
  'comp-medium': [
    {
      image: '/src/assets/images/fep_02_family_interviews.png',
      title: { en: 'Respectful medium interview', km: 'ការសម្ភាសន៍ប្លង់មធ្យមដោយគោរព' },
    },
  ],
  'comp-closeup': [
    {
      image: '/src/assets/images/wap_17_water_quality_sampling.png',
      title: { en: 'Close detail of careful work', km: 'ព័ត៌មានលម្អិតជិតនៃការងារដោយប្រុងប្រយ័ត្ន' },
    },
  ],
  'comp-env-portrait': [
    {
      image: '/src/assets/images/wap_30_water_access_impact.png',
      title: { en: 'Environmental portrait at home', km: 'រូបថតបុគ្គលក្នុងបរិបទផ្ទះ' },
    },
  ],
  'comp-candid': [
    {
      image: '/src/assets/images/fep_20_family_participation.png',
      title: { en: 'Natural workshop conversation', km: 'ការសន្ទនាធម្មជាតិក្នុងសិក្ខាសាលា' },
    },
  ],
  'comp-ots': [
    {
      image: '/src/assets/images/fep_04_family_goal_setting.png',
      title: { en: 'Over-the-shoulder planning', km: 'ការរៀបចំផែនការពីក្រោយស្មា' },
    },
  ],
  'comp-eye-level': [
    {
      image: '/src/assets/images/wap_05_household_interview_1797771543940.jpg',
      title: { en: 'Eye-level household conversation', km: 'ការសន្ទនាតាមផ្ទះស្មើកម្រិតភ្នែក' },
    },
  ],
  'comp-group': [
    {
      image: '/src/assets/images/team_01_group_photo_1797771864282.jpg',
      title: { en: 'Balanced team group', km: 'ក្រុមការងារមានតុល្យភាព' },
    },
  ],
  'comp-action': [
    {
      image: '/src/assets/images/wap_15_borehole_development.png',
      title: { en: 'Active field work', km: 'សកម្មភាពការងារនៅទីលាន' },
    },
  ],
  'comp-before-after': [
    {
      image: '/src/assets/images/wap_03_water_collection_1797771542923.jpg',
      title: { en: 'Before: existing water access', km: 'មុន៖ ការទទួលបានទឹកដែលមានស្រាប់' },
    },
    {
      image: '/src/assets/images/wap_21_completed_hand_pump.png',
      title: { en: 'After: completed water point', km: 'ក្រោយ៖ កន្លែងផ្គត់ផ្គង់ទឹកបានបញ្ចប់' },
    },
  ],
  'comp-impact': [
    {
      image: '/src/assets/images/aoc_wap_clean_water_1797770244879.jpg',
      title: { en: 'Everyday clean-water benefit', km: 'អត្ថប្រយោជន៍ទឹកស្អាតប្រចាំថ្ងៃ' },
    },
  ],
  'comp-orientations': [
    {
      image: '/src/assets/images/team_06_leadership_meeting.png',
      title: { en: 'Horizontal reference', km: 'រូបភាពគំរូប្លង់ផ្តេក' },
    },
    {
      image: '/src/assets/images/team_03_staff_portrait.png',
      title: { en: 'Vertical reference', km: 'រូបភាពគំរូប្លង់បញ្ឈរ' },
    },
  ],
};

export const GOOD_POOR_COMPARISONS: GoodPoorComparison[] = [
  {
    id: 'cmp-framing',
    topic: { en: 'Framing', km: 'ការរៀបចំស៊ុម' },
    goodTitle: { en: 'Balanced headroom & full subject', km: 'ចន្លោះក្បាលសមរម្យ និងប្លង់ពេញលេញ' },
    goodNote: {
      en: 'Leaves comfortable space above heads, shows hands and equipment clearly, and keeps edges free of distracting half-cropped figures.',
      km: 'ទុកចន្លោះសមរម្យពីលើក្បាល បង្ហាញដៃ និងឧបករណ៍ច្បាស់ ដោយគ្មានការកាត់មនុស្សនៅគែមរូប។',
    },
    poorTitle: { en: 'Cropped heads & cramped edges', km: 'កាត់ក្បាល និងចង្អៀតគែមរូប' },
    poorNote: {
      en: 'Slices off foreheads or key tools at the edge of the frame, making the story harder to understand or lay out in reports.',
      km: 'កាត់ថ្ងាស ឬឧបករណ៍សំខាន់នៅគែមរូប ធ្វើឱ្យពិបាកមើល និងពិបាកប្រើប្រាស់ក្នុងរបាយការណ៍។',
    },
    kind: 'framing',
  },
  {
    id: 'cmp-lighting',
    topic: { en: 'Lighting', km: 'ពន្លឺ' },
    goodTitle: { en: 'Soft daylight facing the subject', km: 'ពន្លឺធម្មជាតិទន់ចំមុខ' },
    goodNote: {
      en: 'Stand with the window, open sky, or morning light behind or beside you so faces stay warm, natural, and evenly lit.',
      km: 'ឈរដោយឱ្យពន្លឺបង្អួច ឬពន្លឺព្រះអាទិត្យពេលព្រឹកនៅពីក្រោយ ឬចំហៀងអ្នកថត ដើម្បីឱ្យផ្ទៃមុខភ្លឺច្បាស់ល្អ។',
    },
    poorTitle: { en: 'Harsh backlight & shadowed faces', km: 'ពន្លឺបកពីក្រោយខ្លាំង មុខងងឹត' },
    poorNote: {
      en: 'Shooting directly into bright doorways or midday glare silhouettes the person and washes out natural detail.',
      km: 'ថតចំទ្វារភ្លឺ ឬមេឃថ្ងៃត្រង់ ធ្វើឱ្យមុខមនុស្សងងឹតខ្មៅ និងបាត់ព័ត៌មានលម្អិត។',
    },
    kind: 'lighting',
  },
  {
    id: 'cmp-background',
    topic: { en: 'Background', km: 'ផ្ទៃខាងក្រោយ' },
    goodTitle: { en: 'Calm, uncluttered setting', km: 'ផ្ទៃខាងក្រោយស្អាត និងសាមញ្ញ' },
    goodNote: {
      en: 'Step slightly sideways so foliage, timber walls, or open sky separate the person cleanly without distractions behind their head.',
      km: 'ដើរវៀងមួយជំហានដើម្បីឱ្យផ្ទៃខាងក្រោយស្អាត គ្មានបង្គោល ឬខ្សែភ្លើងចាក់ពីក្រោយក្បាល។',
    },
    poorTitle: { en: 'Poles, clutter & private records', km: 'បង្គោល ភាពរញ៉េរញ៉ៃ និងឯកសារឯកជន' },
    poorNote: {
      en: 'Posts behind heads, messy clutter, or readable phone numbers and names distract viewers and risk privacy.',
      km: 'បង្គោលមើលទៅដូចចាក់ចេញពីក្បាល ឬមានលេខទូរស័ព្ទ និងឈ្មោះឯកជនជាប់ក្នុងរូប។',
    },
    kind: 'background',
  },
  {
    id: 'cmp-focus',
    topic: { en: 'Focus & Sharpness', km: 'ការផ្តោត និងភាពច្បាស់' },
    goodTitle: { en: 'Locked focus & steady stance', km: 'ផ្តោតច្បាស់ និងកាន់កាមេរ៉ាឱ្យនឹង' },
    goodNote: {
      en: 'Tuck elbows against your sides, tap the nearest eye or working hand to lock focus, and review clarity before walking away.',
      km: 'ទប់កែងដៃជាប់ខ្លួន ចុចផ្តោតលើភ្នែក ឬដៃកំពុងធ្វើការ ហើយពិនិត្យភាពច្បាស់មុនដើរចេញ។',
    },
    poorTitle: { en: 'Motion blur & missed focus', km: 'រូបញ័រ និងផ្តោតខុសទីតាំង' },
    poorNote: {
      en: 'Shooting while walking or letting autofocus grab the wall behind leaves expressions blurry and unusable.',
      km: 'ដើរពេលថត ឬកាមេរ៉ាផ្តោតលើជញ្ជាំងខាងក្រោយ ធ្វើឱ្យមុខមនុស្សព្រិល។',
    },
    kind: 'focus',
  },
];

export interface EthicsPrinciple {
  id: string;
  number: string;
  title: BilingualText;
  body: BilingualText;
  practice: BilingualText;
}

export const ETHICS_PRINCIPLES: EthicsPrinciple[] = [
  {
    id: 'eth-consent',
    number: '01',
    title: { en: 'Informed Consent & Child Assent', km: 'ការយល់ព្រមដោយដឹងច្បាស់ និងការស្ម័គ្រចិត្តរបស់កុមារ' },
    body: {
      en: 'Explain clearly how the photograph may be shared (reports, updates, website, or social media) and ask before lifting the camera.',
      km: 'ពន្យល់ឱ្យច្បាស់ពីគោលបំណងប្រើប្រាស់រូបថត (របាយការណ៍ ម្ចាស់ជំនួយ គេហទំព័រ ឬបណ្តាញសង្គម) ហើយសុំការអនុញ្ញាតមុនថត។',
    },
    practice: {
      en: 'For anyone under 18, obtain guardian or school permission AND ensure the child genuinely feels comfortable.',
      km: 'សម្រាប់កុមារអាយុក្រោម ១៨ ឆ្នាំ ត្រូវសុំការអនុញ្ញាតពីអាណាព្យាបាល និងការស្ម័គ្រចិត្តរបស់កុមារផ្ទាល់។',
    },
  },
  {
    id: 'eth-privacy',
    number: '02',
    title: { en: 'Safeguard Personal Data & Privacy', km: 'ការពារព័ត៌មានផ្ទាល់ខ្លួន និងឯកជនភាព' },
    body: {
      en: 'Never capture readable names on attendance lists, ID cards, phone numbers, home locations, or private health and financial notes.',
      km: 'ហាមបង្ហាញឈ្មោះលើបញ្ជីចុះឈ្មោះ អត្តសញ្ញាណប័ណ្ណ លេខទូរស័ព្ទ អាសយដ្ឋានផ្ទះ ឬទិន្នន័យសុខភាព និងហិរញ្ញវត្ថុ។',
    },
    practice: {
      en: 'Shift camera angle away from paperwork, turn clipboards down, and avoid identifying vulnerable individuals.',
      km: 'បង្វែរមុំកាមេរ៉ា ឬបិទក្រដាសផ្ទាល់ខ្លួនឱ្យជិតមុនពេលថត។',
    },
  },
  {
    id: 'eth-dignity',
    number: '03',
    title: { en: 'Honor Dignity & Local Culture', km: 'គោរពសេចក្តីថ្លៃថ្នូរ និងវប្បធម៌មូលដ្ឋាន' },
    body: {
      en: 'Portray Cambodian communities with strength and agency—never helpless, distressed, or unfairly exposed.',
      km: 'បង្ហាញសហគមន៍កម្ពុជាជាដៃគូមានសមត្ថភាព ប្រកបដោយភាពកក់ក្តៅ និងសេចក្តីថ្លៃថ្នូរ។',
    },
    practice: {
      en: 'Dress modestly, remove shoes before entering homes or fellowship spaces, and ask gently before photographing prayer.',
      km: 'ស្លៀកពាក់សមរម្យ ដោះស្បែកជើងពេលចូលផ្ទះ ឬវិហារ និងសុំអនុញ្ញាតមុនថតពេលអធិស្ឋាន។',
    },
  },
  {
    id: 'eth-voluntary',
    number: '04',
    title: { en: 'Voluntary Participation & True Words', km: 'ការចូលរួម និងសក្ខីកម្មដោយស្ម័គ្រចិត្ត' },
    body: {
      en: 'Community support is never tied to agreeing to be photographed. Accept every “no” warmly, politely, and without pressure.',
      km: 'ការទទួលសេវាពីគម្រោងមិនត្រូវផ្សារភ្ជាប់នឹងការថតរូបទេ។ គោរពការបដិសេធដោយកក់ក្តៅ និងគ្មានការបង្ខិតបង្ខំ។',
    },
    practice: {
      en: 'Quote community stories faithfully in the speaker’s own words without scripting or exaggeration.',
      km: 'កត់ត្រាសក្ខីកម្មតាមពាក្យពិតរបស់អ្នកនិយាយ ដោយមិនបំផ្លើសឡើយ។',
    },
  },
  {
    id: 'eth-storage',
    number: '05',
    title: { en: 'Careful Storage & Sharing', km: 'ការរក្សាទុក និងចែករំលែកដោយការទទួលខុសត្រូវ' },
    body: {
      en: 'File approved images promptly in authorized project folders with the date, project code, general location, and consent note.',
      km: 'រក្សាទុករូបថតដែលបានអនុញ្ញាតក្នុងថតឯកសារគម្រោងដែលមានកាលបរិច្ឆេទ កូដគម្រោង និងស្ថានភាពការយល់ព្រម។',
    },
    practice: {
      en: 'Avoid storing beneficiary images long-term on personal phones or sharing unreviewed files in informal chats.',
      km: 'ជៀសវាងរក្សារូបប្រជាជនរយៈពេលយូរលើទូរស័ព្ទផ្ទាល់ខ្លួន។',
    },
  },
  {
    id: 'eth-ai',
    number: '06',
    title: { en: 'Clear Training Reference Labeling', km: 'ការដាក់ស្លាកគំរូឱ្យច្បាស់លាស់' },
    body: {
      en: 'All AI-generated sample photographs and framing diagrams in this library exist strictly for staff training and shot planning.',
      km: 'រូបភាពគំរូ AI និងគំនូរប្លង់ទាំងអស់ គឺសម្រាប់តែការបណ្តុះបណ្តាលបុគ្គលិកផ្ទៃក្នុងប៉ុណ្ណោះ។',
    },
    practice: {
      en: 'Never download, crop, or publish training reference images as real community members, staff, or project sites.',
      km: 'ហាមទាញយក ឬផ្សព្វផ្សាយរូបភាពគំរូថាជាសកម្មភាពពិតប្រាកដ។',
    },
  },
];

export const PRE_SHOOT_CHECKS: Array<{ id: string; text: BilingualText }> = [
  {
    id: 'psc-1',
    text: {
      en: 'I explained clearly why the photo is being taken and where it may be shared.',
      km: 'ខ្ញុំបានពន្យល់យ៉ាងច្បាស់ពីមូលហេតុ និងកន្លែងដែលរូបថតអាចត្រូវបានផ្សព្វផ្សាយ។',
    },
  },
  {
    id: 'psc-2',
    text: {
      en: 'Informed adult consent (and guardian consent + child assent for under-18s) is confirmed.',
      km: 'បានទទួលការយល់ព្រមពីមនុស្សពេញវ័យ (និងអាណាព្យាបាល + កុមារក្រោម ១៨ ឆ្នាំ)។',
    },
  },
  {
    id: 'psc-3',
    text: {
      en: 'No ID cards, phone numbers, attendance sheets, or private details appear in the frame.',
      km: 'គ្មានអត្តសញ្ញាណប័ណ្ណ លេខទូរស័ព្ទ បញ្ជីឈ្មោះ ឬឯកសារឯកជនជាប់ក្នុងរូបឡើយ។',
    },
  },
  {
    id: 'psc-4',
    text: {
      en: 'Everyone looks natural, respected, and comfortable in everyday clothing.',
      km: 'អ្នកចូលរួមមើលទៅធម្មជាតិ ថ្លៃថ្នូរ និងមានអារម្មណ៍ស្រួល។',
    },
  },
  {
    id: 'psc-5',
    text: {
      en: 'I will file approved photos in authorized project folders with matching consent records.',
      km: 'ខ្ញុំនឹងរក្សាទុករូបថតក្នុងថតឯកសារផ្លូវការរបស់គម្រោង និងកត់ត្រាស្ថានភាពការយល់ព្រម។',
    },
  },
];
