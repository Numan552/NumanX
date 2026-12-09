export interface DistrictInfo {
  name: string;
  areas: string[];
  tier: 'dhaka_metro' | 'dhaka_suburban' | 'nationwide';
}

export interface DivisionInfo {
  name: string;
  districts: DistrictInfo[];
}

export const BANGLADESH_DIVISIONS: DivisionInfo[] = [
  {
    name: 'Dhaka',
    districts: [
      {
        name: 'Dhaka',
        tier: 'dhaka_metro',
        areas: [
          'Dhanmondi',
          'Gulshan',
          'Banani',
          'Bashundhara R/A',
          'Uttara',
          'Mirpur',
          'Mohammadpur',
          'Motijheel',
          'Badda',
          'Rampura',
          'Khilgaon',
          'Farmgate',
          'Panthapath',
          'Tejgaon',
          'Wari',
          'Jatrabari',
          'Savar',
        ],
      },
      {
        name: 'Gazipur',
        tier: 'dhaka_suburban',
        areas: ['Gazipur Sadar', 'Tongi', 'Joydebpur', 'Kaliakoir', 'Sreepur'],
      },
      {
        name: 'Narayanganj',
        tier: 'dhaka_suburban',
        areas: ['Chashara', 'Narayanganj Sadar', 'Fatullah', 'Siddhirganj', 'Rupganj'],
      },
      {
        name: 'Narsingdi',
        tier: 'dhaka_suburban',
        areas: ['Narsingdi Sadar', 'Madhabdi', 'Palash'],
      },
      {
        name: 'Tangail',
        tier: 'nationwide',
        areas: ['Tangail Sadar', 'Mirzapur', 'Kalihati'],
      },
    ],
  },
  {
    name: 'Chattogram',
    districts: [
      {
        name: 'Chattogram',
        tier: 'nationwide',
        areas: [
          'Nasirabad',
          'GEC Circle',
          'Agrabad',
          'Khulshi',
          'Halishahar',
          'Chawkbazar',
          'Panchlaish',
          'Patenga',
        ],
      },
      {
        name: 'Cumilla',
        tier: 'nationwide',
        areas: ['Kandirpar', 'Cumilla Sadar', 'Tomsom Bridge', 'Kotbari'],
      },
      {
        name: "Cox's Bazar",
        tier: 'nationwide',
        areas: ["Cox's Bazar Sadar", 'Kolatoli', 'Link Road'],
      },
    ],
  },
  {
    name: 'Sylhet',
    districts: [
      {
        name: 'Sylhet',
        tier: 'nationwide',
        areas: ['Zindabazar', 'Amberkhana', 'Subidbazar', 'Uposhohor', 'Tilagor', 'Mirabazar'],
      },
      {
        name: 'Moulvibazar',
        tier: 'nationwide',
        areas: ['Moulvibazar Sadar', 'Sreemangal'],
      },
    ],
  },
  {
    name: 'Rajshahi',
    districts: [
      {
        name: 'Rajshahi',
        tier: 'nationwide',
        areas: ['Shaheb Bazar', 'Boalia', 'Kazla', 'Motihar', 'Uposhohor'],
      },
      {
        name: 'Bogura',
        tier: 'nationwide',
        areas: ['Satmatha', 'Bogura Sadar', 'Sherpur'],
      },
    ],
  },
  {
    name: 'Khulna',
    districts: [
      {
        name: 'Khulna',
        tier: 'nationwide',
        areas: ['Shib Bari', 'Sonadanga', 'Khalishpur', 'Daulatpur', 'Boyra'],
      },
      {
        name: 'Jashore',
        tier: 'nationwide',
        areas: ['Jashore Sadar', 'Chanchra', 'New Market'],
      },
    ],
  },
  {
    name: 'Rangpur',
    districts: [
      {
        name: 'Rangpur',
        tier: 'nationwide',
        areas: ['Jahaj Company More', 'Dhap', 'Rangpur Sadar', 'Carmichael College'],
      },
      {
        name: 'Dinajpur',
        tier: 'nationwide',
        areas: ['Dinajpur Sadar', 'Ghashipara'],
      },
    ],
  },
  {
    name: 'Barishal',
    districts: [
      {
        name: 'Barishal',
        tier: 'nationwide',
        areas: ['Sadar Road', 'Nathullabad', 'Rupatali', 'C&B Road'],
      },
    ],
  },
  {
    name: 'Mymensingh',
    districts: [
      {
        name: 'Mymensingh',
        tier: 'nationwide',
        areas: ['Ganginarpar', 'Town Hall', 'Charpara', 'BAU Campus'],
      },
    ],
  },
];

export interface DemoShowroomLocation {
  city: string;
  note: string;
  phone: string;
  email: string;
  hours: string;
}

export const DEMO_CONTACT = {
  phone: '+880 1700-000000',
  phoneHref: 'tel:+8801700000000',
  email: 'demo@numanx.example',
  emailHref: 'mailto:demo@numanx.example',
  hours: '10:00 AM – 8:00 PM',
} as const;

export const SHOWROOM_BRANCHES: DemoShowroomLocation[] = [
  {
    city: 'Dhaka',
    note: 'Demo regional hub (portfolio preview — no physical store)',
    phone: DEMO_CONTACT.phone,
    email: DEMO_CONTACT.email,
    hours: DEMO_CONTACT.hours,
  },
  {
    city: 'Chattogram',
    note: 'Demo regional hub (portfolio preview — no physical store)',
    phone: DEMO_CONTACT.phone,
    email: DEMO_CONTACT.email,
    hours: DEMO_CONTACT.hours,
  },
  {
    city: 'Sylhet',
    note: 'Demo regional hub (portfolio preview — no physical store)',
    phone: DEMO_CONTACT.phone,
    email: DEMO_CONTACT.email,
    hours: DEMO_CONTACT.hours,
  },
  {
    city: 'Rajshahi',
    note: 'Demo regional hub (portfolio preview — no physical store)',
    phone: DEMO_CONTACT.phone,
    email: DEMO_CONTACT.email,
    hours: DEMO_CONTACT.hours,
  },
];
