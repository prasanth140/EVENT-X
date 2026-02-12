import { Event } from './types';

// Increment this value when you change `INITIAL_EVENTS` to force a reseed
export const EVENTS_SEED_VERSION = 1;

export const INITIAL_EVENTS: Event[] = [
  {
    id: '1',
    title: 'Kreativ 2025',
    eventType: 'Technical',
    collegeName: 'KCET ',
    organizerName: 'T.K.Siddarth',
    organizerEmail: 'vishal15v2006@gmail.com',
    upiMobile: 'siddarths714@oksbi',
    date: '2024-11-15T09:00:00.000Z',
    location: 'TamilNadu, Madurai',
    imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=1000',
    description: 'Kreativ is one of the largest techno-management festivals in TamilNadu. Join us for a 3-day Symposium of innovation.',
    tags: ['Technical', 'Management', 'Robotics'],
    subEvents: [
      { id: 'se1', title: 'Ultimate Coder', description: '24-hour coding marathon.', fee: 1, slots: 50, registeredCount: 12, time: '10:00 AM', venue: 'Comp Lab 1' },
      { id: 'se2', title: 'RoboWars', description: 'Battle of the bots.', fee: 500, slots: 20, registeredCount: 15, time: '02:00 PM', venue: 'Main Arena' },
    ],
    attendees: [],
    announcements: [
      { id: 'an1', date: '2024-10-01T09:00:00.000Z', title: 'Registration Open', content: 'Registrations for all events are now live!', sent: true },
    ]
  },
  {
    id: '2',
    title: 'Synthasize 25',
    eventType: 'Cultural',
    collegeName: 'IIT Madras',
    organizerName: 'T.K.Siddarth',
    organizerEmail: 'vishal15v2006@gmail.com',
    upiMobile: 'siddarths714@oksbi',
    date: '2024-12-20T10:00:00.000Z',
    location: 'TamilNadu, chennai',
    imageUrl: 'https://medicine-matters.blogs.hopkinsmedicine.org/files/2020/02/Symposium-Photo-1-1536x1024.jpg',
    description: 'Asia\'s largest college cultural festival. A celebration of music, dance, and arts.',
    tags: ['Cultural', 'Music', 'Arts'],
    subEvents: [
      { id: 'se4', title: 'Innovate - X', description: 'National level AI Competition', fee: 1000, slots: 15, registeredCount: 8, time: '06:00 PM', venue: 'Open Air Conference hall' },
    ],
    attendees: [],
    announcements: []
  },
  {
    id: '3',
    title: 'Nexus 2025',
    eventType: 'Technical',
    collegeName: 'Anna University Madurai',
    organizerName: 'T.K.Siddarth',
    organizerEmail: 'vishal15v2006@gmail.com',
    upiMobile: 'siddarths714@oksbi',
    date: '2025-01-20T09:00:00.000Z',
    location: 'Tamilnadu, Madurai',
    imageUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=1000',
    description: 'The battle of brains. UNESCO patronage event.',
    tags: ['Technical', 'Workshops', 'Projects'],
    subEvents: [
      { id: 'se6', title: 'National Symposium', description: 'Paper presentation', fee: 200, slots: 40, registeredCount: 0, time: '10:00 AM', venue: 'Sir cv raman hall' },
    ],
    attendees: [],
    announcements: []
  }
];
