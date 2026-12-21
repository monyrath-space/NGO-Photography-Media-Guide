import { Language, ShotCategory } from '../types/hub';

export const UI_COPY: Record<
  Language,
  {
    brand: string;
    navProjects: string;
    navLibrary: string;
    navGuide: string;
    navEthics: string;
    langToggle: string;
    heroKicker: string;
    heroTitle: string;
    heroSubtitle: string;
    heroPrimaryCta: string;
    heroSecondaryCta: string;
    statProjects: string;
    statReferences: string;
    statFepLessons: string;
    statLanguages: string;
    projectsHeading: string;
    projectsSubheading: string;
    openGallery: string;
    coveredLabel: string;
    disclaimerTitle: string;
    disclaimerBody: string;
    allProjects: string;
    searchPlaceholder: string;
    categoryAll: string;
    orientationAll: string;
    orientationLandscape: string;
    orientationPortrait: string;
    statusAll: string;
    statusCovered: string;
    statusRemaining: string;
    statusFavorites: string;
    statusHasPhoto: string;
    statusNeedsPhoto: string;
    photosLabel: string;
    printGuide: string;
    adminStudio: string;
    resetFilters: string;
    resetChecklist: string;
    resultsCount: string;
    emptyTitle: string;
    emptyBody: string;
    markCovered: string;
    covered: string;
    favorite: string;
    favorited: string;
    viewFull: string;
    blueprintBadge: string;
    referencePhotoBadge: string;
    uploadedPhotoBadge: string;
    configurableBadge: string;
    whatToCapture: string;
    whyItMatters: string;
    cameraAngle: string;
    orientationLabel: string;
    practicalTips: string;
    consentGuidance: string;
    shotChecklist: string;
    editCard: string;
    close: string;
    previous: string;
    next: string;
    zoomIn: string;
    zoomOut: string;
    fepBannerTitle: string;
    fepBannerBody: string;
    configureLessons: string;
    guideTitle: string;
    guideIntro: string;
    shotTypesHeading: string;
    comparisonHeading: string;
    comparisonIntro: string;
    goodLabel: string;
    poorLabel: string;
    whenToUse: string;
    cameraTip: string;
    ethicsTitle: string;
    ethicsIntro: string;
    preShootTitle: string;
    preShootIntro: string;
    ethicsNoticeTitle: string;
    ethicsNoticeBody: string;
    adminTitle: string;
    adminTabEdit: string;
    adminTabLessons: string;
    adminTabAdd: string;
    adminTabBackup: string;
    adminSelectCard: string;
    adminUploadPhoto: string;
    adminRemovePhoto: string;
    adminUploadHint: string;
    adminSaveChanges: string;
    adminSavedToast: string;
    adminTitleEn: string;
    adminTitleKm: string;
    adminWhatEn: string;
    adminWhatKm: string;
    adminWhyEn: string;
    adminWhyKm: string;
    adminAngleEn: string;
    adminAngleKm: string;
    adminTipsEn: string;
    adminTipsKm: string;
    adminConsentEn: string;
    adminConsentKm: string;
    adminCategory: string;
    adminProject: string;
    adminChecklistLabel: string;
    adminAddCardBtn: string;
    adminLessonsNote: string;
    adminLessonTitleEn: string;
    adminLessonTitleKm: string;
    adminLessonFocusEn: string;
    adminLessonFocusKm: string;
    adminExportBtn: string;
    adminImportBtn: string;
    adminResetAllBtn: string;
    adminBackupNote: string;
    adminIsolationNote: string;
    printHeaderOrg: string;
    printFooterNote: string;
    footerOrg: string;
    footerMessage: string;
  }
> = {
  en: {
    brand: 'NGO Photography and Media Guide',
    navProjects: 'Projects',
    navLibrary: 'Library',
    navGuide: 'Guide',
    navEthics: 'Ethics',
    langToggle: 'ខ្មែរ',
    heroKicker: 'NGO Photography and Media Guide · Visual Training Library',
    heroTitle: 'Don’t just capture activities. Capture the difference we make in people’s lives.',
    heroSubtitle:
      'A practical field guide helping NGO teams recognize, frame, and ethically document every project stage—from rural needs assessments to lasting community change.',
    heroPrimaryCta: 'Explore 180 References',
    heroSecondaryCta: 'Composition Guide',
    statProjects: 'Project Galleries',
    statReferences: 'Distinct Reference Cards',
    statFepLessons: 'Configurable FEP Lessons',
    statLanguages: 'Field Languages (EN / ខ្មែរ)',
    projectsHeading: 'Six Project Galleries',
    projectsSubheading:
      'Select a project to review its 30 reference cards, check off captured moments, or print a field shot sheet.',
    openGallery: 'Open gallery',
    coveredLabel: 'covered',
    disclaimerTitle: 'Reference Labeling & Safeguarding Notice',
    disclaimerBody:
      'Photographs shown as generated samples and framing blueprints are illustrative references only. They must never be published or presented as real beneficiaries, staff, or project activities.',
    allProjects: 'All Projects',
    searchPlaceholder: 'Search activity, shot type, tip, or Khmer title…',
    categoryAll: 'All Shot Types',
    orientationAll: 'Any Orientation',
    orientationLandscape: 'Landscape',
    orientationPortrait: 'Portrait',
    statusAll: 'All Status',
    statusCovered: 'Covered',
    statusRemaining: 'Remaining',
    statusFavorites: 'Favorites',
    statusHasPhoto: 'Has photo',
    statusNeedsPhoto: 'Needs photo',
    photosLabel: 'photos',
    printGuide: 'Print Guide',
    adminStudio: 'Admin Studio',
    resetFilters: 'Clear filters',
    resetChecklist: 'Reset checklist',
    resultsCount: 'references',
    emptyTitle: 'No matching reference cards',
    emptyBody: 'Try adjusting your search words or clearing one of the active filters.',
    markCovered: 'Mark covered',
    covered: 'Covered',
    favorite: 'Save favorite',
    favorited: 'Favorited',
    viewFull: 'View full reference',
    blueprintBadge: 'Composition blueprint',
    referencePhotoBadge: 'AI sample reference',
    uploadedPhotoBadge: 'Admin reference photo',
    configurableBadge: 'Configurable lesson',
    whatToCapture: 'What to capture',
    whyItMatters: 'Why it matters',
    cameraAngle: 'Camera angle',
    orientationLabel: 'Orientation',
    practicalTips: 'Practical tips',
    consentGuidance: 'Consent & safeguarding',
    shotChecklist: 'Shot checklist',
    editCard: 'Edit card',
    close: 'Close',
    previous: 'Previous',
    next: 'Next',
    zoomIn: 'Zoom in',
    zoomOut: 'Fit screen',
    fepBannerTitle: 'Configurable 12-Lesson FEP Curriculum',
    fepBannerBody:
      'Lessons 1–12 intentionally use neutral placeholder titles so administrators can match them directly to the official Family Empowerment Project curriculum and upload corresponding reference photos.',
    configureLessons: 'Configure 12 Lessons',
    guideTitle: 'Photography Composition Guide',
    guideIntro:
      'Strong documentary photographs stay honest, calm, and clear. Use these framing structures and comparisons during field visits to improve storytelling without staging people.',
    shotTypesHeading: 'Core Shot Types & Framing',
    comparisonHeading: 'Good vs. Poor Photography',
    comparisonIntro:
      'Small adjustments in camera height, daylight direction, background distance, and steady focus transform an ordinary record shot into a usable impact photograph.',
    goodLabel: 'Good example',
    poorLabel: 'Poor example',
    whenToUse: 'When to use',
    cameraTip: 'Field tip',
    ethicsTitle: 'Ethical Photography & Safeguarding',
    ethicsIntro:
      'Every photograph represents a real person, family, or community with dignity. Permission, safety, and honesty always come before getting the shot.',
    preShootTitle: 'Pre-Shoot Consent Quick Check',
    preShootIntro: 'Confirm each step before photographing community members, families, or children.',
    ethicsNoticeTitle: 'Protecting dignity and trust',
    ethicsNoticeBody:
      'Illustrative AI-generated sample photographs and framing blueprints in this training hub are internal guidance only. Never share them publicly as real project documentation or beneficiary stories.',
    adminTitle: 'Admin Catalogue Studio',
    adminTabEdit: 'Edit Card',
    adminTabLessons: '12 FEP Lessons',
    adminTabAdd: 'Add Card',
    adminTabBackup: 'Backup & Data',
    adminSelectCard: 'Select reference card to edit',
    adminUploadPhoto: 'Upload reference photo',
    adminRemovePhoto: 'Restore blueprint',
    adminUploadHint: 'Images are compressed locally and stored in this browser (IndexedDB).',
    adminSaveChanges: 'Save changes',
    adminSavedToast: 'Changes saved',
    adminTitleEn: 'Activity title (English)',
    adminTitleKm: 'Activity title (Khmer)',
    adminWhatEn: 'What to capture (English)',
    adminWhatKm: 'What to capture (Khmer)',
    adminWhyEn: 'Why it matters (English)',
    adminWhyKm: 'Why it matters (Khmer)',
    adminAngleEn: 'Camera angle (English)',
    adminAngleKm: 'Camera angle (Khmer)',
    adminTipsEn: 'Practical tips (English)',
    adminTipsKm: 'Practical tips (Khmer)',
    adminConsentEn: 'Consent guidance (English)',
    adminConsentKm: 'Consent guidance (Khmer)',
    adminCategory: 'Shot category',
    adminProject: 'Project gallery',
    adminChecklistLabel: 'Shot checklist items (one per line)',
    adminAddCardBtn: 'Add reference card',
    adminLessonsNote:
      'Update each lesson title and focus note to match your official Family Empowerment Project curriculum, and attach an approved reference photograph when ready.',
    adminLessonTitleEn: 'Lesson title (EN)',
    adminLessonTitleKm: 'Lesson title (ខ្មែរ)',
    adminLessonFocusEn: 'Short visual focus note (EN)',
    adminLessonFocusKm: 'Short visual focus note (ខ្មែរ)',
    adminExportBtn: 'Export catalogue JSON',
    adminImportBtn: 'Import catalogue JSON',
    adminResetAllBtn: 'Reset edits & checklists',
    adminBackupNote:
      'Edits, uploaded reference photos, favorites, and checklists persist locally in this browser. Export a JSON file to back up or share text configuration updates across devices.',
    adminIsolationNote:
      'Standalone guide: your other websites, tools, and data remain unchanged.',
    printHeaderOrg: 'NGO Photography and Media Guide — Field Photography Shot List',
    printFooterNote: 'Internal training reference only. Obtain informed consent before photographing participants.',
    footerOrg: 'NGO Photography and Media Guide · Internal Photography Training Hub',
    footerMessage: 'Don’t just capture activities. Capture the difference we make in people’s lives.',
  },
  km: {
    brand: 'មគ្គុទ្ទេសក៍រូបថត និងប្រព័ន្ធផ្សព្វផ្សាយ NGO',
    navProjects: 'គម្រោង',
    navLibrary: 'បណ្ណាល័យ',
    navGuide: 'មគ្គុទ្ទេសក៍',
    navEthics: 'ក្រមសីលធម៌',
    langToggle: 'EN',
    heroKicker: 'មគ្គុទ្ទេសក៍រូបថត និងប្រព័ន្ធផ្សព្វផ្សាយ NGO · បណ្ណាល័យបណ្តុះបណ្តាលរូបថត',
    heroTitle: 'កុំគ្រាន់តែថតសកម្មភាព ចូរថតពីការផ្លាស់ប្តូរដែលយើងបានធ្វើហើយប្រជាពលរដ្ឋនៅក្នុងសហគមន៍នោះទទួលបាន',
    heroSubtitle:
      'មគ្គុទ្ទេសក៍ជាក់ស្តែងជួយក្រុមការងារ NGO យល់ដឹងពីរបៀបរៀបចំប្លង់ និងថតរូបប្រកបដោយក្រមសីលធម៌គ្រប់ដំណាក់កាលគម្រោង ចាប់ពីការវាយតម្លៃតម្រូវការ រហូតដល់ផលជះយូរអង្វែងក្នុងសហគមន៍។',
    heroPrimaryCta: 'មើលរូបភាពគំរូទាំង ១៨០',
    heroSecondaryCta: 'មគ្គុទ្ទេសក៍ប្លង់ថត',
    statProjects: 'វិចិត្រសាលគម្រោង',
    statReferences: 'កាតរូបភាពគំរូផ្សេងៗគ្នា',
    statFepLessons: 'មេរៀន FEP អាចកែប្រែបាន',
    statLanguages: 'ភាសាប្រើប្រាស់ (EN / ខ្មែរ)',
    projectsHeading: 'វិចិត្រសាលគម្រោងទាំងប្រាំមួយ',
    projectsSubheading:
      'ជ្រើសរើសគម្រោងដើម្បីមើលកាតរូបភាពគំរូទាំង ៣០ គូសសម្គាល់ការងារដែលបានថត ឬបោះពុម្ពបញ្ជីថតរូបសម្រាប់ចុះមូលដ្ឋាន។',
    openGallery: 'បើកវិចិត្រសាល',
    coveredLabel: 'បានថត',
    disclaimerTitle: 'សេចក្តីជូនដំណឹងអំពីស្លាកគំរូ និងការការពារ',
    disclaimerBody:
      'រូបថតដែលបង្កើតឡើងជាគំរូ និងគំនូរប្លង់ស៊ុមរូបថត គឺសម្រាប់ជាឯកសារបណ្តុះបណ្តាលតែប៉ុណ្ណោះ។ ហាមយកទៅផ្សព្វផ្សាយថាជាអ្នកទទួលផល បុគ្គលិក ឬសកម្មភាពពិត។',
    allProjects: 'គម្រោងទាំងអស់',
    searchPlaceholder: 'ស្វែងរកសកម្មភាព ប្រភេទប្លង់ គន្លឹះ ឬចំណងជើង…',
    categoryAll: 'ប្រភេទប្លង់ទាំងអស់',
    orientationAll: 'គ្រប់ទិសប្លង់',
    orientationLandscape: 'ប្លង់ផ្តេក',
    orientationPortrait: 'ប្លង់បញ្ឈរ',
    statusAll: 'ស្ថានភាពទាំងអស់',
    statusCovered: 'បានថតរួច',
    statusRemaining: 'នៅសល់',
    statusFavorites: 'ដែលចូលចិត្ត',
    statusHasPhoto: 'មានរូបថត',
    statusNeedsPhoto: 'ខ្វះរូបថត',
    photosLabel: 'រូបថត',
    printGuide: 'បោះពុម្ព',
    adminStudio: 'គ្រប់គ្រងមាតិកា',
    resetFilters: 'លុបតម្រង',
    resetChecklist: 'កំណត់បញ្ជីឡើងវិញ',
    resultsCount: 'កាតគំរូ',
    emptyTitle: 'រកមិនឃើញកាតរូបភាពគំរូដែលត្រូវគ្នាទេ',
    emptyBody: 'សូមសាកល្បងកែពាក្យស្វែងរក ឬលុបតម្រងដែលបានជ្រើសរើស។',
    markCovered: 'គូសថាបានថត',
    covered: 'បានថត',
    favorite: 'រក្សាទុកចូលចិត្ត',
    favorited: 'បានចូលចិត្ត',
    viewFull: 'មើលរូបភាពពេញ',
    blueprintBadge: 'គំនូរប្លង់គំរូ',
    referencePhotoBadge: 'រូបភាពគំរូ AI',
    uploadedPhotoBadge: 'រូបភាពគំរូដោយអ្នកគ្រប់គ្រង',
    configurableBadge: 'មេរៀនអាចកែបាន',
    whatToCapture: 'អ្វីដែលត្រូវថត',
    whyItMatters: 'ហេតុអ្វីបានជាសំខាន់',
    cameraAngle: 'មុំកាមេរ៉ា',
    orientationLabel: 'ទិសប្លង់',
    practicalTips: 'គន្លឹះជាក់ស្តែង',
    consentGuidance: 'ការយល់ព្រម និងការការពារ',
    shotChecklist: 'បញ្ជីពិនិត្យប្លង់ថត',
    editCard: 'កែប្រែកាត',
    close: 'បិទ',
    previous: 'មុន',
    next: 'បន្ទាប់',
    zoomIn: 'ពង្រីក',
    zoomOut: 'សមនឹងអេក្រង់',
    fepBannerTitle: 'កម្មវិធីសិក្សា FEP ទាំង ១២ មេរៀនអាចកែប្រែបាន',
    fepBannerBody:
      'មេរៀនទី ១–១២ ប្រើចំណងជើងអព្យាក្រឹតជាបណ្តោះអាសន្ន ដើម្បីឱ្យអ្នកគ្រប់គ្រងកំណត់តាមកម្មវិធីសិក្សាផ្លូវការរបស់គម្រោង FEP និងបង្ហោះរូបភាពគំរូត្រូវគ្នា។',
    configureLessons: 'កំណត់មេរៀនទាំង ១២',
    guideTitle: 'មគ្គុទ្ទេសក៍ប្លង់ថតរូប',
    guideIntro:
      'រូបថតឯកសារដ៏ល្អ គឺមានភាពស្មោះត្រង់ ធម្មជាតិ និងច្បាស់លាស់។ ប្រើប្រាស់រចនាសម្ព័ន្ធប្លង់ និងការប្រៀបធៀបទាំងនេះពេលចុះមូលដ្ឋាន។',
    shotTypesHeading: 'ប្រភេទប្លង់ថតសំខាន់ៗ',
    comparisonHeading: 'ឧទាហរណ៍រូបភាពល្អ និងមិនល្អ',
    comparisonIntro:
      'ការកែតម្រូវបន្តិចបន្តួចលើកម្ពស់កាមេរ៉ា ទិសពន្លឺ ផ្ទៃខាងក្រោយ និងការផ្តោតអារម្មណ៍ អាចប្រែក្លាយរូបថតធម្មតាឱ្យជារូបថតមានអត្ថន័យ។',
    goodLabel: 'ឧទាហរណ៍ល្អ',
    poorLabel: 'ឧទាហរណ៍មិនល្អ',
    whenToUse: 'ពេលត្រូវប្រើ',
    cameraTip: 'គន្លឹះមូលដ្ឋាន',
    ethicsTitle: 'ក្រមសីលធម៌ថតរូប និងការការពារ',
    ethicsIntro:
      'រូបថតនីមួយៗតំណាងឱ្យជីវិតពិត និងសេចក្តីថ្លៃថ្នូររបស់ប្រជាជន គ្រួសារ និងសហគមន៍។ ការអនុញ្ញាត និងសុវត្ថិភាពតែងតែមកមុនជានិច្ច។',
    preShootTitle: 'បញ្ជីពិនិត្យការយល់ព្រមមុនថត',
    preShootIntro: 'សូមបញ្ជាក់ជំហាននីមួយៗមុនថតរូបសមាជិកសហគមន៍ គ្រួសារ ឬកុមារ។',
    ethicsNoticeTitle: 'ការការពារកិត្តិយស និងទំនុកចិត្ត',
    ethicsNoticeBody:
      'រូបភាពគំរូ AI និងគំនូរប្លង់ក្នុងបណ្ណាល័យនេះ គឺសម្រាប់បណ្តុះបណ្តាលផ្ទៃក្នុងប៉ុណ្ណោះ។ កុំផ្សព្វផ្សាយថាជាសកម្មភាពគម្រោងពិត។',
    adminTitle: 'ស្ទូឌីយោគ្រប់គ្រងបញ្ជីរូបភាព',
    adminTabEdit: 'កែប្រែកាត',
    adminTabLessons: 'មេរៀន FEP ទាំង ១២',
    adminTabAdd: 'បន្ថែមកាតថ្មី',
    adminTabBackup: 'រក្សាទុកទិន្នន័យ',
    adminSelectCard: 'ជ្រើសរើសកាតដើម្បីកែប្រែ',
    adminUploadPhoto: 'បង្ហោះរូបភាពគំរូ',
    adminRemovePhoto: 'ត្រឡប់ទៅគំនូរប្លង់ដើម',
    adminUploadHint: 'រូបភាពត្រូវបានបង្រួម និងរក្សាទុកក្នុងកម្មវិធីរុករកនេះ (IndexedDB)។',
    adminSaveChanges: 'រក្សាទុកការកែប្រែ',
    adminSavedToast: 'បានរក្សាទុករួចរាល់',
    adminTitleEn: 'ចំណងជើងសកម្មភាព (អង់គ្លេស)',
    adminTitleKm: 'ចំណងជើងសកម្មភាព (ខ្មែរ)',
    adminWhatEn: 'អ្វីដែលត្រូវថត (អង់គ្លេស)',
    adminWhatKm: 'អ្វីដែលត្រូវថត (ខ្មែរ)',
    adminWhyEn: 'ហេតុអ្វីបានជាសំខាន់ (អង់គ្លេស)',
    adminWhyKm: 'ហេតុអ្វីបានជាសំខាន់ (ខ្មែរ)',
    adminAngleEn: 'មុំកាមេរ៉ា (អង់គ្លេស)',
    adminAngleKm: 'មុំកាមេរ៉ា (ខ្មែរ)',
    adminTipsEn: 'គន្លឹះជាក់ស្តែង (អង់គ្លេស)',
    adminTipsKm: 'គន្លឹះជាក់ស្តែង (ខ្មែរ)',
    adminConsentEn: 'ការណែនាំការយល់ព្រម (អង់គ្លេស)',
    adminConsentKm: 'ការណែនាំការយល់ព្រម (ខ្មែរ)',
    adminCategory: 'ប្រភេទប្លង់',
    adminProject: 'វិចិត្រសាលគម្រោង',
    adminChecklistLabel: 'បញ្ជីពិនិត្យប្លង់ថត (មួយបន្ទាត់មួយ)',
    adminAddCardBtn: 'បន្ថែមកាតគំរូ',
    adminLessonsNote:
      'កែប្រែចំណងជើង និងកំណត់ចំណាំមេរៀននីមួយៗឱ្យត្រូវតាមកម្មវិធីសិក្សាផ្លូវការ FEP និងបង្ហោះរូបភាពគំរូ។',
    adminLessonTitleEn: 'ចំណងជើងមេរៀន (EN)',
    adminLessonTitleKm: 'ចំណងជើងមេរៀន (ខ្មែរ)',
    adminLessonFocusEn: 'ចំណុចផ្តោតរូបភាព (EN)',
    adminLessonFocusKm: 'ចំណុចផ្តោតរូបភាព (ខ្មែរ)',
    adminExportBtn: 'នាំចេញឯកសារ JSON',
    adminImportBtn: 'នាំចូលឯកសារ JSON',
    adminResetAllBtn: 'កំណត់ទិន្នន័យដើមឡើងវិញ',
    adminBackupNote:
      'ការកែប្រែ រូបភាពបង្ហោះ និងបញ្ជីពិនិត្យត្រូវបានរក្សាទុកក្នុងកម្មវិធីរុករកនេះ។ នាំចេញ JSON ដើម្បីបម្រុងទុក ឬចែករំលែក។',
    adminIsolationNote:
      'មគ្គុទ្ទេសក៍នេះដំណើរការដាច់ដោយឡែក៖ គេហទំព័រ ឧបករណ៍ និងទិន្នន័យផ្សេងទៀតរបស់អ្នកមិនត្រូវបានផ្លាស់ប្តូរទេ។',
    printHeaderOrg: 'មគ្គុទ្ទេសក៍រូបថត និងប្រព័ន្ធផ្សព្វផ្សាយ NGO — បញ្ជីថតរូបមូលដ្ឋាន',
    printFooterNote: 'ឯកសារបណ្តុះបណ្តាលផ្ទៃក្នុង។ សូមសុំការយល់ព្រមមុនថតរូប។',
    footerOrg: 'មគ្គុទ្ទេសក៍រូបថត និងប្រព័ន្ធផ្សព្វផ្សាយ NGO · បណ្ណាល័យបណ្តុះបណ្តាលរូបថត',
    footerMessage: 'កុំគ្រាន់តែថតសកម្មភាព។ ចូរថតពីការផ្លាស់ប្តូរដែលយើងបង្កើតក្នុងជីវិតប្រជាជន។',
  },
};

export const SHOT_CATEGORY_LABELS: Record<ShotCategory, { en: string; km: string }> = {
  Context: { en: 'Context', km: 'បរិបទ' },
  Activity: { en: 'Activity', km: 'សកម្មភាព' },
  Action: { en: 'Action', km: 'កាយវិការ/សកម្ម' },
  Participation: { en: 'Participation', km: 'ការចូលរួម' },
  Detail: { en: 'Detail', km: 'ព័ត៌មានលម្អិត' },
  Result: { en: 'Result', km: 'លទ្ធផល' },
  Impact: { en: 'Impact', km: 'ផលជះ' },
  Portrait: { en: 'Portrait', km: 'រូបថតបុគ្គល' },
};
