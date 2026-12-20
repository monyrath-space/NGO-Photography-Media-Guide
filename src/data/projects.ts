import { ProjectId, ProjectMeta } from '../types/hub';

export const PROJECTS: ProjectMeta[] = [
  {
    id: 'WAP',
    shortName: 'WAP',
    name: {
      en: 'Water Access Project',
      km: 'គម្រោងទឹកស្អាត (WAP)',
    },
    summary: {
      en: 'Documenting rural water need, hydrogeological surveys, Afridev Mark 2 installation, hygiene training, and lasting family access.',
      km: 'ថតឯកសារតម្រូវការទឹកស្អាត ការស្ទង់មតិភូមិសាស្ត្រ ការដំឡើងអណ្តូងស្នប់ Afridev Mark 2 ការបណ្តុះបណ្តាលអនាម័យ និងការប្រើប្រាស់យូរអង្វែង។',
    },
    coverImage: '/src/assets/images/aoc_wap_clean_water_1797770244879.jpg',
    coverAlt: {
      en: 'Illustrative reference: rural Cambodian family collecting clean water from a hand-pump well',
      km: 'រូបភាពគំរូ៖ គ្រួសារជនបទកម្ពុជាដងទឹកស្អាតពីអណ្តូងស្នប់',
    },
    accentHex: '#1D5B79',
    mutedBgHex: '#EDF4F7',
    leadReferenceId: 'wap-23',
  },
  {
    id: 'ACTS',
    shortName: 'ACTS',
    name: {
      en: 'Assisting Children to School',
      km: 'គម្រោងជួយកុមារចូលរៀន (ACTS)',
    },
    summary: {
      en: 'Capturing dignified student assessments, school supply distributions, classroom engagement, parent workshops, and progress.',
      km: 'ថតឯកសារការវាយតម្លៃសិស្ស ការចែកសម្ភារៈសិក្សា ការចូលរួមក្នុងថ្នាក់រៀន សិក្ខាសាលាឪពុកម្តាយ និងការរីកចម្រើនរបស់សិស្ស។',
    },
    coverImage: '/src/assets/images/aoc_acts_classroom_1797770246277.jpg',
    coverAlt: {
      en: 'Illustrative reference: rural Cambodian schoolchildren reading notebooks with teacher guidance',
      km: 'រូបភាពគំរូ៖ សិស្សសាលាបឋមសិក្សាជនបទកម្ពុជាអានសៀវភៅជាមួយគ្រូបង្រៀន',
    },
    accentHex: '#9A4A2E',
    mutedBgHex: '#F7EFEA',
    leadReferenceId: 'acts-11',
  },
  {
    id: 'FEP',
    shortName: 'FEP',
    name: {
      en: 'Family Empowerment Project',
      km: 'គម្រោងពង្រឹងគ្រួសារ (FEP)',
    },
    summary: {
      en: 'Household goal setting, 12 configurable curriculum lessons, practical group demonstrations, and positive family communication.',
      km: 'ការកំណត់គោលដៅគ្រួសារ មេរៀនទាំង ១២ ដែលអាចកែប្រែបាន ការបង្ហាញជាក់ស្តែង និងការទំនាក់ទំនងវិជ្ជមានក្នុងគ្រួសារ។',
    },
    coverImage: '/src/assets/images/aoc_fep_workshop_1797770246795.jpg',
    coverAlt: {
      en: 'Illustrative reference: Cambodian parents participating in a shaded community workshop',
      km: 'រូបភាពគំរូ៖ ឪពុកម្តាយកម្ពុជាចូលរួមសិក្ខាសាលាពង្រឹងគ្រួសារនៅសហគមន៍',
    },
    accentHex: '#3B6348',
    mutedBgHex: '#EEF4F0',
    leadReferenceId: 'fep-18',
  },
  {
    id: 'THC',
    shortName: 'THC',
    name: {
      en: 'The Hope Center',
      km: 'មជ្ឈមណ្ឌលក្តីសង្ឃឹម (THC)',
    },
    summary: {
      en: 'Clean guest accommodation, conference setups, hospitality service, meal preparation, and facility care with privacy protection.',
      km: 'បន្ទប់ស្នាក់នៅស្អាត ការរៀបចំបន្ទប់ប្រជុំ សេវាបដិសណ្ឋារកិច្ច ការរៀបចំអាហារ និងការថែទាំអគារដោយការពារឯកជនភាពភ្ញៀវ។',
    },
    coverImage: '/src/assets/images/aoc_thc_center_1797770247708.jpg',
    coverAlt: {
      en: 'Illustrative reference: clean welcoming courtyard and reception at a Cambodian guest center',
      km: 'រូបភាពគំរូ៖ បរិវេណខាងក្រៅ និងកន្លែងទទួលភ្ញៀវដ៏ស្អាតនៃមជ្ឈមណ្ឌល',
    },
    accentHex: '#7A5638',
    mutedBgHex: '#F5F0EB',
    leadReferenceId: 'thc-02',
  },
  {
    id: 'CLD',
    shortName: 'CLD',
    name: {
      en: 'Church and Leadership Development',
      km: 'ការអភិវឌ្ឍន៍ព្រះវិហារ និងភាពជាអ្នកដឹកនាំ (CLD)',
    },
    summary: {
      en: 'Local church gatherings, leadership coaching, Bible study, household visitation, prayer, outreach, and community service.',
      km: 'ការជួបជុំព្រះវិហារមូលដ្ឋាន ការបង្វឹកអ្នកដឹកនាំ ការសិក្សាព្រះគម្ពីរ ការសួរសុខទុក្ខតាមផ្ទះ ការអធិស្ឋាន និងការបម្រើសហគមន៍។',
    },
    coverImage: '/src/assets/images/aoc_cld_leadership_1797770247164.jpg',
    coverAlt: {
      en: 'Illustrative reference: Cambodian village church leaders in a small group discussion circle',
      km: 'រូបភាពគំរូ៖ អ្នកដឹកនាំព្រះវិហារភូមិកម្ពុជាជជែកពិភាក្សាជាក្រុមតូច',
    },
    accentHex: '#3A436B',
    mutedBgHex: '#EEF0F6',
    leadReferenceId: 'cld-06',
  },
  {
    id: 'TEAM',
    shortName: 'Team',
    name: {
      en: 'Team and Organizational Activities',
      km: 'សកម្មភាពក្រុមការងារ និងអង្គការ',
    },
    summary: {
      en: 'AOC team portraits, planning meetings, donor visits, conferences, staff training, celebrations, and organizational reflection.',
      km: 'រូបថតក្រុមការងារ AOC កិច្ចប្រជុំផែនការ ដំណើរទស្សនកិច្ចម្ចាស់ជំនួយ សន្និសីទ ការបណ្តុះបណ្តាលបុគ្គលិក និងការអបអរសាទរ។',
    },
    coverImage: '/src/assets/images/aoc_team_planning_1797770248096.jpg',
    coverAlt: {
      en: 'Illustrative reference: Cambodian NGO staff reviewing a printed map together outdoors',
      km: 'រូបភាពគំរូ៖ បុគ្គលិកអង្គការពិនិត្យផែនទី និងផែនការចុះមូលដ្ឋានជាមួយគ្នា',
    },
    accentHex: '#3F474A',
    mutedBgHex: '#F0F1F2',
    leadReferenceId: 'team-04',
  },
];

export const PROJECT_MAP: Record<ProjectId, ProjectMeta> = PROJECTS.reduce(
  (acc, project) => {
    acc[project.id] = project;
    return acc;
  },
  {} as Record<ProjectId, ProjectMeta>
);
