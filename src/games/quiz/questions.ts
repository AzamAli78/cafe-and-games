/**
 * Udaipur City Quiz — question bank.
 *
 * `correct` is the INDEX into `options` as written here. Options get shuffled
 * at runtime, so the order below does not leak the answer.
 *
 * Accuracy note. Every question here has been checked against published
 * sources (Wikipedia and Rajasthan tourism/heritage pages). The two that
 * originally carried a `// VERIFY` flag — Fateh Sagar's naming and Lake
 * Pichola's origin — were confirmed and the flags removed; see the comments
 * at those entries for what the sources actually say. Claims that sources
 * state cautiously are worded cautiously here too (Kumbhalgarh's wall is
 * "one of the longest", not a bare record claim).
 *
 * Still worth reading once yourself before showing it to a cafe owner.
 */

export type QuizQuestion = {
  id: string
  question: string
  options: string[]
  /** Index into options above. */
  correct: number
  /** One-line fun fact shown straight after the answer. */
  fact: string
}

export const quizQuestions: QuizQuestion[] = [
  {
    id: 'founder',
    question: 'Who founded the city of Udaipur?',
    options: ['Maharana Udai Singh II', 'Maharana Pratap', 'Rana Kumbha', 'Maharana Fateh Singh'],
    correct: 0,
    fact: 'He founded it in 1559 as the new capital of Mewar after Chittorgarh came under siege.',
  },
  {
    id: 'nickname',
    question: 'Udaipur is popularly known as the city of what?',
    options: ['Lakes', 'Forts', 'Gardens', 'Temples'],
    correct: 0,
    fact: 'Pichola, Fateh Sagar, Udai Sagar, Swaroop Sagar and Rajsamand all sit in or near the city.',
  },
  {
    id: 'palace-lake',
    question: 'The City Palace of Udaipur stands on the banks of which lake?',
    options: ['Lake Pichola', 'Fateh Sagar', 'Udai Sagar', 'Jaisamand'],
    correct: 0,
    fact: 'Its east bank runs for nearly a kilometre along the palace complex.',
  },
  {
    id: 'jag-mandir',
    question: 'Jag Mandir is an island palace located in which lake?',
    options: ['Lake Pichola', 'Fateh Sagar', 'Jaisamand', 'Rajsamand'],
    correct: 0,
    fact: 'Prince Khurram — later the emperor Shah Jahan — sheltered here during a revolt against his father.',
  },
  {
    id: 'saheliyon',
    question: 'What does "Saheliyon ki Bari" mean?',
    options: [
      'Garden of the Maidens',
      'Garden of the Kings',
      'Courtyard of Mirrors',
      'Hall of Fountains',
    ],
    correct: 0,
    fact: 'It was laid out for the royal ladies and their companions, with lotus pools and marble elephants.',
  },
  {
    id: 'sajjangarh',
    question: 'Sajjangarh Palace, on a hilltop above Udaipur, is better known as what?',
    options: ['The Monsoon Palace', 'The Mirror Palace', 'The Summer Fort', 'The Cloud Haveli'],
    correct: 0,
    fact: 'It was built to watch the monsoon clouds roll in over the Aravallis.',
  },
  {
    id: 'haldighati-who',
    question: 'Which Mewar ruler is famous for the Battle of Haldighati?',
    options: ['Maharana Pratap', 'Rana Sanga', 'Rana Kumbha', 'Maharana Raj Singh'],
    correct: 0,
    fact: 'He refused to submit to the Mughals and fought on from the hills for years afterwards.',
  },
  {
    id: 'chetak',
    question: "What was the name of Maharana Pratap's famous horse?",
    options: ['Chetak', 'Badal', 'Ramprasad', 'Hansraj'],
    correct: 0,
    fact: 'Chetak carried him off the battlefield at Haldighati and has a memorial near the pass.',
  },
  {
    id: 'haldighati-year',
    question: 'In which year was the Battle of Haldighati fought?',
    options: ['1576', '1526', '1605', '1707'],
    correct: 0,
    fact: 'The pass gets its name from the turmeric-yellow colour of its soil.',
  },
  {
    id: 'haldighati-against',
    question: "Haldighati was fought against the army of which Mughal emperor?",
    options: ['Akbar', 'Babur', 'Aurangzeb', 'Jahangir'],
    correct: 0,
    fact: 'His forces were led in the field by Raja Man Singh I of Amber.',
  },
  {
    id: 'eklingji',
    question: 'The Eklingji temple near Udaipur is dedicated to which deity?',
    options: ['Shiva', 'Vishnu', 'Ganesha', 'Surya'],
    correct: 0,
    fact: 'Eklingji is the tutelary deity of Mewar — its rulers governed as his regents.',
  },
  {
    id: 'jagdish',
    question: 'Udaipur’s Jagdish Temple, just outside the City Palace, is dedicated to which deity?',
    options: ['Vishnu', 'Shiva', 'Durga', 'Hanuman'],
    correct: 0,
    fact: 'It was built in 1651 by Maharana Jagat Singh I in the Indo-Aryan style.',
  },
  {
    id: 'nathdwara',
    question: 'Nathdwara, near Udaipur, is famous for the temple of which deity?',
    options: ['Shrinathji', 'Ranakpur Adinath', 'Karni Mata', 'Govind Dev Ji'],
    correct: 0,
    fact: 'Shrinathji is worshipped as a child form of Krishna; the town is also known for Pichwai paintings.',
  },
  {
    id: 'kumbhalgarh-wall',
    question: 'Kumbhalgarh Fort is famous for which record-setting feature?',
    options: [
      'One of the longest continuous walls in the world',
      'The tallest gateway in India',
      'The deepest stepwell in Asia',
      'The largest moat in India',
    ],
    correct: 0,
    fact: 'Its perimeter wall runs for roughly 36 km through the Aravalli hills.',
  },
  {
    id: 'kumbhalgarh-birth',
    question: 'Which Mewar ruler was born at Kumbhalgarh Fort?',
    options: ['Maharana Pratap', 'Rana Sanga', 'Udai Singh II', 'Rana Kumbha'],
    correct: 0,
    fact: 'The fort was built in the 15th century by Rana Kumbha, his great-great-grandfather.',
  },
  {
    id: 'chittorgarh',
    question: 'Chittorgarh, the old capital of Mewar, is in which present-day state?',
    options: ['Rajasthan', 'Gujarat', 'Madhya Pradesh', 'Haryana'],
    correct: 0,
    fact: 'Mewar moved its capital to Udaipur after Chittorgarh fell to Akbar in 1568.',
  },
  {
    id: 'vijay-stambha',
    question: 'The Vijay Stambha (Tower of Victory) stands in which fort?',
    options: ['Chittorgarh', 'Kumbhalgarh', 'Mehrangarh', 'Amber'],
    correct: 0,
    fact: 'Rana Kumbha raised it in the 15th century; it is nine storeys of carved stone.',
  },
  {
    id: 'dal-baati',
    question: 'Which Rajasthani dish pairs baked wheat balls with lentils and sweetened crushed wheat?',
    options: ['Dal Baati Churma', 'Gatte ki Sabzi', 'Ker Sangri', 'Laal Maas'],
    correct: 0,
    fact: 'The baatis are traditionally baked in cow-dung embers and then drowned in ghee.',
  },
  {
    id: 'ghewar',
    question: 'Ghewar, the honeycomb-textured Rajasthani sweet, is most associated with which festival?',
    options: ['Teej', 'Diwali', 'Holi', 'Makar Sankranti'],
    correct: 0,
    fact: 'It is a monsoon sweet — the batter is poured in a thin stream into hot ghee to get the holes.',
  },
  {
    id: 'mirchi-vada',
    question: 'Mirchi vada is made by stuffing and frying which vegetable?',
    options: ['Green chilli', 'Brinjal', 'Okra', 'Bottle gourd'],
    correct: 0,
    fact: 'A large, mild chilli is stuffed with spiced potato, dipped in gram-flour batter and fried.',
  },
  {
    id: 'gangaur',
    question: 'The Gangaur festival of Rajasthan honours which goddess?',
    options: ['Gauri (Parvati)', 'Lakshmi', 'Saraswati', 'Kali'],
    correct: 0,
    fact: 'In Udaipur the procession ends at Gangaur Ghat on Lake Pichola.',
  },
  {
    id: 'mewar-festival',
    question: 'The Mewar Festival in Udaipur is celebrated alongside which other festival?',
    options: ['Gangaur', 'Pushkar Mela', 'Teej', 'Dussehra'],
    correct: 0,
    fact: 'It marks the arrival of spring, with processions, boats and folk performances.',
  },
  {
    id: 'kathputli',
    question: 'Kathputli is the Rajasthani art of what?',
    options: ['String puppetry', 'Block printing', 'Blue pottery', 'Tie-dye'],
    correct: 0,
    fact: 'Bagore ki Haveli in Udaipur runs a puppet and folk-dance show most evenings.',
  },
  {
    id: 'ghoomar',
    question: 'Ghoomar is a traditional Rajasthani what?',
    options: ['Folk dance', 'Wind instrument', 'Wedding sweet', 'Turban style'],
    correct: 0,
    fact: 'Dancers move in a circle, and the name comes from "ghoomna" — to twirl.',
  },
  {
    id: 'miniature',
    question: 'Udaipur is a well-known centre for which style of painting?',
    options: ['Mewar miniature painting', 'Madhubani', 'Warli', 'Tanjore'],
    correct: 0,
    fact: 'Mewar miniatures are known for bold colour and crowded, story-telling compositions.',
  },
  {
    id: 'shilpgram',
    question: 'What is Shilpgram, just outside Udaipur?',
    options: [
      'A rural arts and crafts village',
      'A wildlife sanctuary',
      'A hilltop fort',
      'A stepwell complex',
    ],
    correct: 0,
    fact: 'It hosts a big crafts fair every December with artisans from across western India.',
  },
  {
    id: 'bagore',
    question: 'Bagore ki Haveli, on Gangaur Ghat, is best known today for what?',
    options: [
      'Its evening folk dance show',
      'Its vintage car collection',
      'Its rose garden',
      'Its observatory',
    ],
    correct: 0,
    fact: 'The Dharohar folk troupe has performed here most evenings for years.',
  },
  {
    id: 'lake-palace',
    question: 'The Lake Palace in the middle of Lake Pichola was originally called what?',
    options: ['Jag Niwas', 'Jal Mahal', 'Jag Mandir', 'Gul Mahal'],
    correct: 0,
    fact: 'Built as a royal summer retreat in the 1740s, it is now a hotel.',
  },
  {
    id: 'octopussy',
    question: 'Which famous spy film was shot largely in Udaipur in 1983?',
    options: ['Octopussy', 'Goldfinger', 'The Jewel in the Crown', 'Gandhi'],
    correct: 0,
    fact: 'Several lakeside cafes still screen it nightly for tourists.',
  },
  {
    id: 'aravalli',
    question: 'Udaipur sits in the foothills of which mountain range?',
    options: ['Aravalli', 'Vindhya', 'Satpura', 'Western Ghats'],
    correct: 0,
    fact: 'The Aravallis are among the oldest fold mountains on earth.',
  },
  {
    id: 'udai-sagar',
    question: 'Udai Sagar Lake, east of the city, was commissioned by which ruler?',
    options: ['Maharana Udai Singh II', 'Maharana Fateh Singh', 'Rana Kumbha', 'Maharana Raj Singh'],
    correct: 0,
    fact: 'Work began in 1559, the same period in which Udaipur itself was founded.',
  },
  // Checked: Maharana Jai Singh dammed the lake in the 1680s; it was rebuilt
  // after floods by Maharana Fateh Singh in 1889 and renamed for him. Both
  // rulers are in the options on purpose — the question asks about the name.
  {
    id: 'fateh-sagar',
    question: 'Fateh Sagar Lake takes its name from which Maharana?',
    options: ['Fateh Singh', 'Jai Singh', 'Udai Singh II', 'Pratap Singh'],
    correct: 0,
    fact: 'Maharana Jai Singh dammed it in the 1680s; Fateh Singh rebuilt it in 1889 and it took his name.',
  },
  {
    id: 'state-bird',
    question: 'Which bird is the state bird of Rajasthan?',
    options: ['Great Indian Bustard', 'Peacock', 'Sarus Crane', 'Flamingo'],
    correct: 0,
    fact: 'Locally called the godawan, it is now critically endangered.',
  },
  {
    id: 'blue-city',
    question: 'Which Rajasthani city is known as the Blue City?',
    options: ['Jodhpur', 'Jaipur', 'Jaisalmer', 'Bikaner'],
    correct: 0,
    fact: 'Jaipur is the Pink City and Jaisalmer the Golden City.',
  },
  {
    id: 'capital',
    question: 'What is the capital of Rajasthan?',
    options: ['Jaipur', 'Udaipur', 'Jodhpur', 'Ajmer'],
    correct: 0,
    fact: 'Udaipur was the capital of the princely state of Mewar, not of modern Rajasthan.',
  },
  {
    id: 'thar',
    question: 'Which desert covers a large part of western Rajasthan?',
    options: ['Thar', 'Rann', 'Gobi', 'Kalahari'],
    correct: 0,
    fact: 'It is also called the Great Indian Desert and runs into Pakistan.',
  },
  {
    id: 'ranakpur',
    question: 'Ranakpur, a few hours from Udaipur, is famous for a temple of which religion?',
    options: ['Jainism', 'Buddhism', 'Sikhism', 'Zoroastrianism'],
    correct: 0,
    fact: 'Its marble temple is held up by more than a thousand carved pillars, no two alike.',
  },
  {
    id: 'pichola-builder',
    question: 'Lake Pichola was created before Udaipur existed, during the reign of which ruler?',
    options: ['Maharana Lakha', 'Maharana Pratap', 'Maharana Fateh Singh', 'Rana Sanga'],
    correct: 0,
    // Checked: sources agree on 1362, during Maharana Lakha's reign, with the
    // dam credited to a banjara grain trader. Udai Singh II later enlarged it.
    fact: 'A banjara grain trader dammed the stream around 1362; Udai Singh II later enlarged it.',
  },
]
