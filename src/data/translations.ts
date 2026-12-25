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
    navLibrary: 'Reference Library',
    navGuide: 'Composition Guide',
    navEthics: 'Ethics & Consent',
    langToggle: 'ខ្មែរ',
    heroKicker: 'Field Photography & Visual Storytelling Guide',
    heroTitle: 'Don’t just capture activities. Capture the difference we make in people’s lives.',
    heroSubtitle:
      'A practical visual guide helping NGO teams plan, frame, and ethically photograph every project stage—with warmth, honesty, and respect for the communities we serve.',
    heroPrimaryCta: 'Explore Reference Library',
    heroSecondaryCta: 'View Composition Guide',
    statProjects: 'Project Galleries',
    statReferences: 'Reference Cards',
    statFepLessons: 'FEP Curriculum Lessons',
    statLanguages: 'Field Languages (EN / ខ្មែរ)',
    projectsHeading: 'Six Project Galleries',
    projectsSubheading:
      'Choose a project to browse its 30 field reference cards, check off captured shots, or print an individual HD sheet for your visit.',
    openGallery: 'Open gallery',
    coveredLabel: 'completed',
    disclaimerTitle: 'Reference Photos & Safeguarding Notice',
    disclaimerBody:
      'AI-generated sample photographs and framing diagrams are internal training tools only. Never publish or share them as real community members, staff, or project outcomes.',
    allProjects: 'All Projects',
    searchPlaceholder: 'Search activity, framing style, field tip, or Khmer title…',
    categoryAll: 'All Shot Types',
    orientationAll: 'Any Orientation',
    orientationLandscape: 'Landscape (Horizontal)',
    orientationPortrait: 'Portrait (Vertical)',
    statusAll: 'All Status',
    statusCovered: 'Completed',
    statusRemaining: 'Remaining',
    statusFavorites: 'Saved Favorites',
    statusHasPhoto: 'With Sample Photo',
    statusNeedsPhoto: 'Blueprint Only',
    photosLabel: 'with photos',
    printGuide: 'Print Shot List',
    adminStudio: 'Edit Library',
    resetFilters: 'Clear Filters',
    resetChecklist: 'Reset Progress',
    resultsCount: 'cards',
    emptyTitle: 'No matching reference cards',
    emptyBody: 'Try different keywords or clear your active filters to view more references.',
    markCovered: 'Mark complete',
    covered: 'Completed',
    favorite: 'Save to favorites',
    favorited: 'Saved',
    viewFull: 'Open reference details',
    blueprintBadge: 'Framing blueprint',
    referencePhotoBadge: 'AI reference sample',
    uploadedPhotoBadge: 'Custom reference photo',
    configurableBadge: 'Customizable lesson',
    whatToCapture: 'What to capture',
    whyItMatters: 'Why it matters',
    cameraAngle: 'Camera height & framing',
    orientationLabel: 'Orientation',
    practicalTips: 'Field photography tips',
    consentGuidance: 'Consent & safeguarding',
    shotChecklist: 'Pre-shot checklist',
    editCard: 'Edit reference',
    close: 'Close',
    previous: 'Previous',
    next: 'Next',
    zoomIn: 'Zoom in',
    zoomOut: 'Fit to screen',
    fepBannerTitle: 'Customizable 12-Lesson FEP Curriculum',
    fepBannerBody:
      'Lessons 1–12 use neutral titles by default so administrators can match each card to the Family Empowerment Project curriculum and upload an approved reference image.',
    configureLessons: 'Edit 12 FEP Lessons',
    guideTitle: 'Photography Composition Guide',
    guideIntro:
      'Meaningful field photographs feel calm, honest, and uncluttered. Use these framing patterns and side-by-side comparisons during community visits—no staging needed.',
    shotTypesHeading: 'Core Shot Types & Framing',
    comparisonHeading: 'Strong vs. Avoidable Habits',
    comparisonIntro:
      'Thoughtful adjustments to eye level, natural daylight direction, background simplicity, and steady focus turn everyday snapshots into clear visual stories.',
    goodLabel: 'Recommended approach',
    poorLabel: 'What to avoid',
    whenToUse: 'When to use',
    cameraTip: 'Field tip',
    ethicsTitle: 'Ethical Photography & Safeguarding',
    ethicsIntro:
      'Every photograph belongs to a real person, family, and community. Dignity, safety, and informed permission always come before taking the shot.',
    preShootTitle: 'Pre-Shoot Consent Check',
    preShootIntro: 'Confirm these five safeguards before photographing community members, families, or children.',
    ethicsNoticeTitle: 'Protecting Community Dignity & Trust',
    ethicsNoticeBody:
      'Illustrative AI-generated photographs and composition sketches in this hub are strictly internal learning aids. Never redistribute them publicly as real project documentation.',
    adminTitle: 'Library Content Studio',
    adminTabEdit: 'Edit Card',
    adminTabLessons: '12 FEP Lessons',
    adminTabAdd: 'Add New Card',
    adminTabBackup: 'Backup & Restore',
    adminSelectCard: 'Choose reference card to edit',
    adminUploadPhoto: 'Upload reference image',
    adminRemovePhoto: 'Revert to blueprint',
    adminUploadHint: 'Images are compressed safely and stored locally in this browser.',
    adminSaveChanges: 'Save changes',
    adminSavedToast: 'Changes saved',
    adminTitleEn: 'Card title (English)',
    adminTitleKm: 'Card title (Khmer)',
    adminWhatEn: 'What to capture (English)',
    adminWhatKm: 'What to capture (Khmer)',
    adminWhyEn: 'Why it matters (English)',
    adminWhyKm: 'Why it matters (Khmer)',
    adminAngleEn: 'Camera framing (English)',
    adminAngleKm: 'Camera framing (Khmer)',
    adminTipsEn: 'Field tips (English)',
    adminTipsKm: 'Field tips (Khmer)',
    adminConsentEn: 'Consent guidance (English)',
    adminConsentKm: 'Consent guidance (Khmer)',
    adminCategory: 'Shot type',
    adminProject: 'Project gallery',
    adminChecklistLabel: 'Shot checklist items (one line per item)',
    adminAddCardBtn: 'Add reference card',
    adminLessonsNote:
      'Align each lesson title and focus note with your Family Empowerment Project curriculum, and upload a matching reference image whenever ready.',
    adminLessonTitleEn: 'Lesson title (EN)',
    adminLessonTitleKm: 'Lesson title (ខ្មែរ)',
    adminLessonFocusEn: 'Visual focus note (EN)',
    adminLessonFocusKm: 'Visual focus note (ខ្មែរ)',
    adminExportBtn: 'Export backup (JSON)',
    adminImportBtn: 'Import backup (JSON)',
    adminResetAllBtn: 'Reset edits & progress',
    adminBackupNote:
      'Custom edits, uploaded images, favorites, and checklists stay saved in this browser. Export a JSON backup anytime to transfer text settings across devices.',
    adminIsolationNote:
      'Standalone field hub: your other websites, accounts, and folders are untouched.',
    printHeaderOrg: 'NGO Photography and Media Guide — Field Shot Sheet',
    printFooterNote: 'Internal training reference only. Always obtain informed consent before photographing participants.',
    footerOrg: 'NGO Photography and Media Guide · Internal Visual Storytelling Resource',
    footerMessage: 'Don’t just capture activities. Capture the difference we make in people’s lives.',
  },
  km: {
    brand: 'មគ្គុទ្ទេសក៍រូបថត និងប្រព័ន្ធផ្សព្វផ្សាយ NGO',
    navProjects: 'គម្រោង',
    navLibrary: 'បណ្ណាល័យគំរូ',
    navGuide: 'មគ្គុទ្ទេសក៍ប្លង់',
    navEthics: 'ក្រមសីលធម៌',
    langToggle: 'EN',
    heroKicker: 'មគ្គុទ្ទេសក៍ថតរូប និងនិទានរឿងសហគមន៍',
    heroTitle: 'កុំគ្រាន់តែថតសកម្មភាព ចូរថតពីការផ្លាស់ប្តូរដែលយើងបានធ្វើហើយប្រជាពលរដ្ឋនៅក្នុងសហគមន៍នោះទទួលបាន',
    heroSubtitle:
      'មគ្គុទ្ទេសក៍ជាក់ស្តែងជួយក្រុមការងាររៀបចំប្លង់ និងថតរូបប្រកបដោយក្រមសីលធម៌ និងសេចក្តីថ្លៃថ្នូរ នៅគ្រប់ដំណាក់កាលនៃការងារសហគមន៍។',
    heroPrimaryCta: 'បើកបណ្ណាល័យគំរូទាំង ១៨០',
    heroSecondaryCta: 'មើលមគ្គុទ្ទេសក៍ប្លង់ថត',
    statProjects: 'វិចិត្រសាលគម្រោង',
    statReferences: 'កាតរូបភាពគំរូ',
    statFepLessons: 'មេរៀន FEP អាចកែប្រែបាន',
    statLanguages: 'ភាសាប្រើប្រាស់ (EN / ខ្មែរ)',
    projectsHeading: 'វិចិត្រសាលគម្រោងទាំងប្រាំមួយ',
    projectsSubheading:
      'ជ្រើសរើសគម្រោងដើម្បីស្វែងយល់ពីកាតរូបភាពគំរូទាំង ៣០ កត់ត្រាវឌ្ឍនភាព ឬបោះពុម្ពឯកសារគំរូសម្រាប់ចុះមូលដ្ឋាន។',
    openGallery: 'បើកវិចិត្រសាល',
    coveredLabel: 'បានបញ្ចប់',
    disclaimerTitle: 'សេចក្តីជូនដំណឹងអំពីរូបភាពគំរូ និងការការពារ',
    disclaimerBody:
      'រូបភាពគំរូ AI និងគំនូរប្លង់ស៊ុមរូបថត គឺសម្រាប់ជាឯកសារបណ្តុះបណ្តាលផ្ទៃក្នុងប៉ុណ្ណោះ។ ហាមយកទៅផ្សព្វផ្សាយថាជាប្រជាពលរដ្ឋ បុគ្គលិក ឬសកម្មភាពពិត។',
    allProjects: 'គម្រោងទាំងអស់',
    searchPlaceholder: 'ស្វែងរកសកម្មភាព ប្រភេទប្លង់ គន្លឹះ ឬចំណងជើង…',
    categoryAll: 'ប្រភេទប្លង់ទាំងអស់',
    orientationAll: 'គ្រប់ទិសប្លង់',
    orientationLandscape: 'ប្លង់ផ្តេក',
    orientationPortrait: 'ប្លង់បញ្ឈរ',
    statusAll: 'ស្ថានភាពទាំងអស់',
    statusCovered: 'បានបញ្ចប់',
    statusRemaining: 'នៅសល់',
    statusFavorites: 'ដែលបានរក្សាទុក',
    statusHasPhoto: 'មានរូបភាពគំរូ',
    statusNeedsPhoto: 'គំនូរប្លង់ប៉ុណ្ណោះ',
    photosLabel: 'មានរូបភាព',
    printGuide: 'បោះពុម្ពបញ្ជីថត',
    adminStudio: 'កែប្រែមាតិកា',
    resetFilters: 'លុបតម្រង',
    resetChecklist: 'កំណត់វឌ្ឍនភាពឡើងវិញ',
    resultsCount: 'កាតគំរូ',
    emptyTitle: 'រកមិនឃើញកាតរូបភាពដែលត្រូវគ្នាទេ',
    emptyBody: 'សូមសាកល្បងពាក្យស្វែងរកផ្សេងទៀត ឬលុបតម្រងដែលបានជ្រើសរើស។',
    markCovered: 'ចុចបញ្ចប់',
    covered: 'បានបញ្ចប់',
    favorite: 'រក្សាទុកចូលចិត្ត',
    favorited: 'បានរក្សាទុក',
    viewFull: 'មើលព័ត៌មានលម្អិត',
    blueprintBadge: 'គំនូរប្លង់គំរូ',
    referencePhotoBadge: 'រូបភាពគំរូ AI',
    uploadedPhotoBadge: 'រូបភាពគំរូផ្ទាល់ខ្លួន',
    configurableBadge: 'មេរៀនអាចកែប្រែបាន',
    whatToCapture: 'អ្វីដែលត្រូវថត',
    whyItMatters: 'ហេតុអ្វីបានជាសំខាន់',
    cameraAngle: 'កម្ពស់ និងមុំកាមេរ៉ា',
    orientationLabel: 'ទិសប្លង់',
    practicalTips: 'គន្លឹះអនុវត្តនៅមូលដ្ឋាន',
    consentGuidance: 'ការយល់ព្រម និងការការពារ',
    shotChecklist: 'បញ្ជីពិនិត្យមុនថត',
    editCard: 'កែប្រែកាត',
    close: 'បិទ',
    previous: 'មុន',
    next: 'បន្ទាប់',
    zoomIn: 'ពង្រីក',
    zoomOut: 'សមនឹងអេក្រង់',
    fepBannerTitle: 'កម្មវិធីសិក្សា FEP ទាំង ១២ មេរៀនអាចកែប្រែបាន',
    fepBannerBody:
      'មេរៀនទី ១–១២ ប្រើចំណងជើងបណ្ដោះអាសន្ន ដើម្បីឱ្យអ្នកគ្រប់គ្រងកំណត់តាមកម្មវិធីសិក្សាផ្លូវការនៃគម្រោង FEP និងបង្ហោះរូបភាពគំរូត្រូវគ្នា។',
    configureLessons: 'កំណត់មេរៀនទាំង ១២',
    guideTitle: 'មគ្គុទ្ទេសក៍ប្លង់ថតរូប',
    guideIntro:
      'រូបថតសហគមន៍ដ៏មានតម្លៃ គឺមានភាពស្មោះត្រង់ ធម្មជាតិ និងមិនរញ៉េរញ៉ៃ។ ប្រើប្រាស់ទម្រង់ប្លង់ និងការប្រៀបធៀបទាំងនេះពេលចុះមូលដ្ឋាន។',
    shotTypesHeading: 'ប្រភេទប្លង់ថតសំខាន់ៗ',
    comparisonHeading: 'ទម្លាប់ថតល្អ និងអ្វីដែលគួរជៀសវាង',
    comparisonIntro:
      'ការកែសម្រួលបន្តិចបន្តួចលើកម្ពស់កាមេរ៉ា ទិសពន្លឺ ផ្ទៃខាងក្រោយ និងការផ្តោតអារម្មណ៍ ជួយឱ្យរូបថតមានអត្ថន័យច្បាស់លាស់។',
    goodLabel: 'វិធីសាស្ត្រដែលណែនាំ',
    poorLabel: 'អ្វីដែលគួរជៀសវាង',
    whenToUse: 'ពេលត្រូវប្រើ',
    cameraTip: 'គន្លឹះមូលដ្ឋាន',
    ethicsTitle: 'ក្រមសីលធម៌ថតរូប និងការការពារ',
    ethicsIntro:
      'រូបថតនីមួយៗតំណាងឱ្យជីវិតពិត និងសេចក្តីថ្លៃថ្នូររបស់មនុស្ស គ្រួសារ និងសហគមន៍។ ការអនុញ្ញាត និងសុវត្ថិភាពតែងតែមកមុនជានិច្ច។',
    preShootTitle: 'បញ្ជីពិនិត្យការយល់ព្រមមុនថត',
    preShootIntro: 'សូមបញ្ជាក់ជំហានការពារទាំង ៥ មុនពេលថតរូបសមាជិកសហគមន៍ គ្រួសារ ឬកុមារ។',
    ethicsNoticeTitle: 'ការការពារសេចក្តីថ្លៃថ្នូរ និងទំនុកចិត្ត',
    ethicsNoticeBody:
      'រូបភាពគំរូ AI និងគំនូរប្លង់ក្នុងគេហទំព័រនេះ គឺសម្រាប់បណ្តុះបណ្តាលផ្ទៃក្នុងប៉ុណ្ណោះ។ សូមកុំផ្សព្វផ្សាយជាឯកសារគម្រោងពិត។',
    adminTitle: 'ស្ទូឌីយោគ្រប់គ្រងមាតិកា',
    adminTabEdit: 'កែប្រែកាត',
    adminTabLessons: 'មេរៀន FEP ទាំង ១២',
    adminTabAdd: 'បន្ថែមកាតថ្មី',
    adminTabBackup: 'បម្រុងទុកទិន្នន័យ',
    adminSelectCard: 'ជ្រើសរើសកាតដើម្បីកែប្រែ',
    adminUploadPhoto: 'បង្ហោះរូបភាពគំរូ',
    adminRemovePhoto: 'ត្រឡប់ទៅគំនូរប្លង់ដើម',
    adminUploadHint: 'រូបភាពត្រូវបានបង្រួម និងរក្សាទុកក្នុងកម្មវិធីរុករកនេះដោយសុវត្ថិភាព។',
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
    adminChecklistLabel: 'បញ្ជីពិនិត្យប្លង់ថត (មួយបន្ទាត់មួយចំណុច)',
    adminAddCardBtn: 'បន្ថែមកាតគំរូ',
    adminLessonsNote:
      'កែប្រែចំណងជើង និងកំណត់ចំណាំមេរៀននីមួយៗឱ្យត្រូវតាមកម្មវិធីសិក្សា FEP និងបង្ហោះរូបភាពគំរូ។',
    adminLessonTitleEn: 'ចំណងជើងមេរៀន (EN)',
    adminLessonTitleKm: 'ចំណងជើងមេរៀន (ខ្មែរ)',
    adminLessonFocusEn: 'ចំណុចផ្តោតរូបភាព (EN)',
    adminLessonFocusKm: 'ចំណុចផ្តោតរូបភាព (ខ្មែរ)',
    adminExportBtn: 'នាំចេញឯកសារបម្រុង (JSON)',
    adminImportBtn: 'នាំចូលឯកសារបម្រុង (JSON)',
    adminResetAllBtn: 'កំណត់ទិន្នន័យដើមឡើងវិញ',
    adminBackupNote:
      'ការកែប្រែ រូបភាពបង្ហោះ និងបញ្ជីពិនិត្យត្រូវបានរក្សាទុកក្នុងកម្មវិធីរុករកនេះ។ នាំចេញ JSON ដើម្បីបម្រុងទុក ឬផ្ទេរទិន្នន័យ។',
    adminIsolationNote:
      'មគ្គុទ្ទេសក៍នេះដំណើរការដាច់ដោយឡែក៖ គេហទំព័រ គណនី និងឯកសារផ្សេងទៀតរបស់អ្នកមិនត្រូវបានប៉ះពាល់ទេ។',
    printHeaderOrg: 'មគ្គុទ្ទេសក៍រូបថត និងប្រព័ន្ធផ្សព្វផ្សាយ NGO — តារាងប្លង់ថតរូប',
    printFooterNote: 'ឯកសារបណ្តុះបណ្តាលផ្ទៃក្នុង។ សូមសុំការយល់ព្រមជាមុនគ្រប់ពេលមុនថតរូប។',
    footerOrg: 'មគ្គុទ្ទេសក៍រូបថត និងប្រព័ន្ធផ្សព្វផ្សាយ NGO · ធនធានបណ្តុះបណ្តាលរូបថតផ្ទៃក្នុង',
    footerMessage: 'កុំគ្រាន់តែថតសកម្មភាព។ ចូរថតពីការផ្លាស់ប្តូរដែលយើងបង្កើតក្នុងជីវិតប្រជាជន។',
  },
};

export const SHOT_CATEGORY_LABELS: Record<ShotCategory, { en: string; km: string }> = {
  Context: { en: 'Context', km: 'បរិបទ' },
  Activity: { en: 'Activity', km: 'សកម្មភាព' },
  Action: { en: 'Action', km: 'ចលនាសកម្ម' },
  Participation: { en: 'Participation', km: 'ការចូលរួម' },
  Detail: { en: 'Detail', km: 'ព័ត៌មានលម្អិត' },
  Result: { en: 'Result', km: 'លទ្ធផល' },
  Impact: { en: 'Impact', km: 'ផលជះ' },
  Portrait: { en: 'Portrait', km: 'រូបថតបុគ្គល' },
};
