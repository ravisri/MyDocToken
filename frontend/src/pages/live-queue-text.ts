import type { Language } from "@/stores/language-store"

const en = {
  liveQueue: "Live queue",
  back: "Your token",
  backTo: "Back to your token",
  ahead: (count: number) =>
    count === 1 ? "1 person ahead of you" : `${count} people ahead of you`,
  next: "You are next",
  inside: "It is your turn",
  missed: "You missed your turn",

  place: "Your place in the queue",
  withDoctor: "With the doctor",
  nobody: "Nobody now",
  yourTurn: "Your turn",
  about: (time: string) => `About ${time}`,
  now: "Now",
  queueNow: "The queue now",
  done: "Done",
  you: "You",
  waiting: "Waiting",
  more: (count: number) => `${count} more people`,
  updated: (time: string) => `Updated ${time}`,
  updatesItself: "Also updates by itself",
  refresh: "Refresh",
  refreshFailed: "Could not refresh. Check your internet.",

  stayHome: "Stay at home for now",
  stayNear: "Stay near the clinic",
  leaveAt: (count: number) => `Leave when ${count} people are ahead.`,
  comeBackAt: (count: number) => `Come back when ${count} people are ahead.`,
  doctorStarts: (time: string) => `The doctor starts at ${time}.`,
  leaveNow: "Leave home now",
  leaveNowDetail: (clinic: string) => `Go to ${clinic}.`,
  beThere: "Be at the clinic",
  tellDesk: "Tell reception you are here.",
  stayThere: "Stay at the clinic",
  almost: "It is almost your turn.",
  atTheDoor: "Wait near the doctor’s room",
  calledSoon: (token: string) => `We call token ${token} soon.`,
  goIn: "Go in now",
  goInDetail: "The doctor is ready for you.",
  talkToDesk: "Talk to reception",

  alertMe: (count: number) => `Alert me when ${count} are ahead`,
  alertMeToLeave: "Alert me when it is time",
  alertOn: "Alerts are on",
  keepOpen:
    "Keep this page open and your screen on. You hear a sound when it is time.",

  missTitle: "If you miss your turn",
  missDetail: (count: number) =>
    `Tell reception when you arrive. The doctor sees you after ${count} more patients.`,
  noShowDetail: "Tell reception when you arrive. They add you to the queue.",
  directions: "Directions",
  call: "Call clinic",
}

export type LiveQueueText = typeof en

const te: LiveQueueText = {
  liveQueue: "లైవ్ క్యూ",
  back: "మీ టోకెన్",
  backTo: "మీ టోకెన్‌కు తిరిగి వెళ్లండి",
  ahead: (count) =>
    count === 1 ? "మీ ముందు ఒకరు ఉన్నారు" : `మీ ముందు ${count} మంది ఉన్నారు`,
  next: "తర్వాత మీరే",
  inside: "ఇప్పుడు మీ వంతు",
  missed: "మీ వంతు దాటిపోయింది",

  place: "క్యూలో మీ స్థానం",
  withDoctor: "డాక్టర్ దగ్గర",
  nobody: "ఎవరూ లేరు",
  yourTurn: "మీ వంతు",
  about: (time) => `సుమారు ${time}`,
  now: "ఇప్పుడు",
  queueNow: "ఇప్పుడు క్యూ",
  done: "అయింది",
  you: "మీరు",
  waiting: "వేచి ఉన్నారు",
  more: (count) => `ఇంకా ${count} మంది`,
  updated: (time) => `${time}కి అప్‌డేట్ అయింది`,
  updatesItself: "దానంతట అదే అప్‌డేట్ అవుతుంది",
  refresh: "రిఫ్రెష్",
  refreshFailed: "రిఫ్రెష్ కాలేదు. మీ ఇంటర్నెట్ చూడండి.",

  stayHome: "ప్రస్తుతం ఇంట్లోనే ఉండండి",
  stayNear: "క్లినిక్ దగ్గరలోనే ఉండండి",
  leaveAt: (count) => `మీ ముందు ${count} మంది ఉన్నప్పుడు బయలుదేరండి.`,
  comeBackAt: (count) => `మీ ముందు ${count} మంది ఉన్నప్పుడు తిరిగి రండి.`,
  doctorStarts: (time) => `డాక్టర్ ${time} గంటలకు మొదలుపెడతారు.`,
  leaveNow: "ఇప్పుడే బయలుదేరండి",
  leaveNowDetail: (clinic) => `${clinic} కు వెళ్లండి.`,
  beThere: "క్లినిక్‌లో ఉండండి",
  tellDesk: "మీరు వచ్చారని రిసెప్షన్‌లో చెప్పండి.",
  stayThere: "క్లినిక్‌లోనే ఉండండి",
  almost: "మీ వంతు దగ్గరపడింది.",
  atTheDoor: "డాక్టర్ గది దగ్గర వేచి ఉండండి",
  calledSoon: (token) => `టోకెన్ ${token} ను త్వరలో పిలుస్తాము.`,
  goIn: "ఇప్పుడు లోపలికి వెళ్లండి",
  goInDetail: "డాక్టర్ మీ కోసం సిద్ధంగా ఉన్నారు.",
  talkToDesk: "రిసెప్షన్‌లో మాట్లాడండి",

  alertMe: (count) => `${count} మంది ఉన్నప్పుడు అలర్ట్ చేయండి`,
  alertMeToLeave: "సమయమైనప్పుడు అలర్ట్ చేయండి",
  alertOn: "అలర్ట్ ఆన్‌లో ఉంది",
  keepOpen: "ఈ పేజీని తెరిచి, స్క్రీన్ ఆన్‌లో ఉంచండి. సమయమైనప్పుడు శబ్దం వినిపిస్తుంది.",

  missTitle: "మీ వంతు దాటిపోతే",
  missDetail: (count) =>
    `వచ్చినప్పుడు రిసెప్షన్‌లో చెప్పండి. ఇంకా ${count} పేషెంట్ల తర్వాత డాక్టర్ మిమ్మల్ని చూస్తారు.`,
  noShowDetail: "వచ్చినప్పుడు రిసెప్షన్‌లో చెప్పండి. వారు మిమ్మల్ని క్యూలో చేరుస్తారు.",
  directions: "దారి",
  call: "క్లినిక్‌కు కాల్",
}

export const liveQueueText: Record<Language, LiveQueueText> = { en, te }
