// Lesson 1 quiz data, loaded by lesson 1 and every later lesson (see lesson.js)
(window.QUIZ = window.QUIZ || []).push({
// Each question in a group is answered by each answer in that group (texts must match the notes exactly)
pairs: [
  { q: ['Привіт!'], a: ['Привіт!'] },
  { q: ['Як справи?', 'А ти як?', 'А ви як?'], a: ['Добре, дякую.', 'Чудово!', 'Нормально.'], overlap: 'mood' },
  { q: ['Як вас звати?', 'Як тебе звати?'], a: ['Мене звати Кріс.', 'Мене звати Талія.', 'Мене звати Оксана.'] },
  { q: ['Звідки ви?', 'Звідки ти?'], a: ['Я з Канади.', 'Я з Франції.', 'Я з Реюньйону.'] },
  { q: ['Скільки вам років?', 'Скільки тобі років?'], a: ['Мені дванадцять років.', 'Мені двадцять два роки.', 'Мені тридцять два роки.', 'Мені сорок чотири роки.', 'Мені сорок п’ять років.'] },
],

// Translation step: first entry is correct, the rest are traps (meanings of sibling phrases are added automatically)
meanings: {
  'Привіт!': ['Hi!', 'Bye!', 'Thank you!', 'Good morning!', 'Sorry!'],
  'Як справи?': ['How are you?', 'Where are you?', 'Who are you?', 'How old are you?'],
  'А ти як?': ['And you? (informal)', 'And me?', 'And him?', 'Are you OK?'],
  'А ви як?': ['And you? (formal)', 'And us?', 'And them?', 'Are you OK?'],
  'Добре, дякую.': ['Good, thanks.', 'Good, please.', 'Bad, thanks.', 'Yes, thanks.'],
  'Чудово!': ['Great!', 'Terrible!', 'Strange!', 'Slowly!'],
  'Нормально.': ['OK, fine.', 'Not normal.', 'Very bad.', 'Normally, no.'],
  'Як вас звати?': ['What is your name? (formal)', 'What is your name? (informal)', 'What is his name?', 'Where are you from?'],
  'Як тебе звати?': ['What is your name? (informal)', 'What is your name? (formal)', 'What is her name?', 'Who are you?'],
  'Мене звати Кріс.': ['My name is Chris.', 'Your name is Chris.', 'His name is Chris.', 'I am calling Chris.'],
  'Мене звати Талія.': ['My name is Thalia.', 'Your name is Thalia.', 'Her name is Thalia.', 'I am calling Thalia.'],
  'Мене звати Оксана.': ['My name is Oksana.', 'Your name is Oksana.', 'Her name is Oksana.', 'I am calling Oksana.'],
  'Звідки ви?': ['Where are you from? (formal)', 'Where are you from? (informal)', 'Where are you?', 'Where are you going?'],
  'Звідки ти?': ['Where are you from? (informal)', 'Where are you from? (formal)', 'Where are you?', 'Where are you going?'],
  'Я з Канади.': ['I am from Canada.', 'I am in Canada.', 'I am going to Canada.', 'I live in Canada.'],
  'Я з Франції.': ['I am from France.', 'I am in France.', 'I am going to France.', 'I live in France.'],
  'Я з Реюньйону.': ['I am from Réunion.', 'I am in Réunion.', 'I am going to Réunion.', 'I live in Réunion.'],
  'Скільки вам років?': ['How old are you? (formal)', 'How old are you? (informal)', 'How old am I?', 'How many children do you have?'],
  'Скільки тобі років?': ['How old are you? (informal)', 'How old are you? (formal)', 'How old am I?', 'How many children do you have?'],
  'Мені дванадцять років.': ['I am 12.', 'I am 2.', 'I am 20.', 'I am 21.'],
  'Мені двадцять два роки.': ['I am 22.', 'I am 2.', 'I am 20.', 'I am 12.'],
  'Мені тридцять два роки.': ['I am 32.', 'I am 23.', 'I am 30.', 'I am 42.'],
  'Мені сорок чотири роки.': ['I am 44.', 'I am 14.', 'I am 40.', 'I am 4.'],
  'Мені сорок п’ять років.': ['I am 45.', 'I am 54.', 'I am 40.', 'I am 15.'],
},
});
