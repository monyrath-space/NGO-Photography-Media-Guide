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
      en: 'Documenting rural water needs, site surveys, Afridev Mark 2 installation, hygiene sessions, and lasting clean water access.',
      km: 'ថតឯកសារតម្រូវការទឹកស្អាត ការស្ទង់មតិទីតាំង ការដំឡើងអណ្តូងស្នប់ Afridev Mark 2 ការអប់រំអនាម័យ និងការប្រើប្រាស់យូរអង្វែង។',
    },
    coverImage: '/src/assets/images/aoc_wap_clean_water_1797770244879.jpg',
    coverAlt: {
      en: 'Illustrative reference: rural Cambodian family collecting clean water from a hand-pump well',
      km: 'រូបភាពគំរូ៖ គ្រួសារជនបទកម្ពុជាដងទឹកស្អាតពីអណ្តូងស្នប់',
    },
    accentHex: '#167D91',
    mutedBgHex: '#EAF1F2',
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
      en: 'Capturing respectful student assessments, learning supply support, active classrooms, parent workshops, and steady progress.',
      km: 'ថតឯកសារការវាយតម្លៃសិស្សប្រកបដោយការគោរព ការផ្តល់សម្ភារៈសិក្សា សកម្មភាពថ្នាក់រៀន សិក្ខាសាលាឪពុកម្តាយ និងការរីកចម្រើន។',
    },
    coverImage: '/src/assets/images/aoc_acts_classroom_1797770246277.jpg',
    coverAlt: {
      en: 'Illustrative reference: rural Cambodian schoolchildren reading notebooks with teacher guidance',
      km: 'រូបភាពគំរូ៖ សិស្សសាលាបឋមសិក្សាជនបទកម្ពុជាអានសៀវភៅជាមួយគ្រូបង្រៀន',
    },
    accentHex: '#B68324',
    mutedBgHex: '#FDF8EC',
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
      en: 'Household goal setting, 12 customizable curriculum lessons, practical group discussions, and supportive family communication.',
      km: 'ការកំណត់គោលដៅគ្រួសារ មេរៀនទាំង ១២ ដែលអាចកែប្រែបាន ការពិភាក្សាជាក់ស្តែង និងការទំនាក់ទំនងវិជ្ជមានក្នុងគ្រួសារ។',
    },
    coverImage: '/src/assets/images/aoc_fep_workshop_1797770246795.jpg',
    coverAlt: {
      en: 'Illustrative reference: Cambodian parents participating in a shaded community workshop',
      km: 'រូបភាពគំរូ៖ ឪពុកម្តាយកម្ពុជាចូលរួមសិក្ខាសាលាពង្រឹងគ្រួសារនៅសហគមន៍',
    },
    accentHex: '#2C8C7C',
    mutedBgHex: '#EBF7F5',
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
      en: 'Welcoming guest spaces, conference rooms, attentive hospitality, meal preparation, and facility care with guest privacy.',
      km: 'កន្លែងស្នាក់នៅស្អាត បន្ទប់ប្រជុំ សេវាបដិសណ្ឋារកិច្ច ការរៀបចំអាហារ និងការថែទាំអគារដោយរក្សាឯកជនភាពភ្ញៀវ។',
    },
    coverImage: '/src/assets/images/aoc_thc_center_1797770247708.jpg',
    coverAlt: {
      en: 'Illustrative reference: clean welcoming courtyard and reception at a Cambodian guest center',
      km: 'រូបភាពគំរូ៖ បរិវេណខាងក្រៅ និងកន្លែងទទួលភ្ញៀវដ៏ស្អាតនៃមជ្ឈមណ្ឌល',
    },
    accentHex: '#102B3F',
    mutedBgHex: '#EAF1F2',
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
      en: 'Local church fellowships, leadership mentoring, study circles, home visits, shared prayer, and neighborhood service.',
      km: 'ការជួបជុំព្រះវិហារមូលដ្ឋាន ការបង្វឹកអ្នកដឹកនាំ ការសិក្សាព្រះគម្ពីរ ការសួរសុខទុក្ខតាមផ្ទះ ការអធិស្ឋាន និងការបម្រើសហគមន៍។',
    },
    coverImage: '/src/assets/images/aoc_cld_leadership_1797770247164.jpg',
    coverAlt: {
      en: 'Illustrative reference: Cambodian village church leaders in a small group discussion circle',
      km: 'រូបភាពគំរូ៖ អ្នកដឹកនាំព្រះវិហារភូមិកម្ពុជាជជែកពិភាក្សាជាក្រុមតូច',
    },
    accentHex: '#1E6B8C',
    mutedBgHex: '#E6F4F6',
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
      en: 'Staff portraits, field planning sessions, partner visits, training workshops, shared milestones, and organizational life.',
      km: 'រូបថតក្រុមការងារ ការរៀបចំផែនការ ដំណើរទស្សនកិច្ចដៃគូ ការបណ្តុះបណ្តាលបុគ្គលិក និងសកម្មភាពរួមរបស់អង្គការ។',
    },
    coverImage: '/src/assets/images/aoc_team_planning_1797770248096.jpg',
    coverAlt: {
      en: 'Illustrative reference: Cambodian NGO staff reviewing a printed map together outdoors',
      km: 'រូបភាពគំរូ៖ បុគ្គលិកអង្គការពិនិត្យផែនទី និងផែនការចុះមូលដ្ឋានជាមួយគ្នា',
    },
    accentHex: '#355969',
    mutedBgHex: '#EAF1F2',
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
