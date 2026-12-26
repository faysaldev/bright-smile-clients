/** The questions page, by group. The phone number comes from the settings. */
export const getQuestionGroups = (phone: string) => [
  {
    title: "Booking",
    questions: [
      {
        question: "Do I pay when I book?",
        answer: "No. Booking online is free. The clinic confirms your time by email.",
      },
      {
        question: "How does the live queue work?",
        answer:
          "Every booking has a serial number and a private link. On the day, the link shows which number is with the doctor and about how long you have left. It never shows names.",
      },
      {
        question: "Can I come without booking?",
        answer: "Yes. Reception can add you to the day’s queue and give you a serial number.",
      },
      {
        question: "What if the doctor is running late?",
        answer: "Your link shows the delay, so you can leave home later.",
      },
    ],
  },
  {
    title: "Treatment",
    questions: [
      {
        question: "Does teeth whitening hurt?",
        answer:
          "Your teeth can feel sensitive for a short time afterwards. Tell your dentist if yours already are.",
      },
      {
        question: "How long do aligners take?",
        answer: "Usually 6 to 18 months. It depends on how far your teeth need to move.",
      },
      {
        question: "How often should I see a dentist?",
        answer:
          "For most people every six months works well. Your dentist may suggest more or fewer visits.",
      },
    ],
  },
  {
    title: "Urgent",
    questions: [
      {
        question: "What should I do in an emergency?",
        answer: `Call ${phone}. We tell you what to do first and look for the earliest time.`,
      },
    ],
  },
];
