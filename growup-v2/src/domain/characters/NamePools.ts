export type NameGender = 'male' | 'female'
export type CultureGroup = 'latin' | 'germanic' | 'slavic' | 'east_asian' | 'arabic' | 'generic' | 'anglo'

export const CULTURE_BY_COUNTRY: Record<string, CultureGroup> = {
  brazil: 'latin', portugal: 'latin', spain: 'latin', italy: 'latin', france: 'latin',
  uk: 'anglo', usa: 'anglo', canada: 'anglo', australia: 'anglo',
  germany: 'germanic', netherlands: 'germanic', austria: 'germanic',
  russia: 'slavic', ukraine: 'slavic', poland: 'slavic',
  japan: 'east_asian', china: 'east_asian', korea: 'east_asian',
  egypt: 'arabic', persia: 'arabic',
  rome: 'latin', greece: 'generic', generic: 'generic',
  ussr: 'slavic',
}

export const NAME_POOLS: Record<CultureGroup, Record<NameGender, string[]>> = {
  latin: {
    male: ['Carlos', 'Miguel', 'João', 'Pedro', 'Rafael', 'Lucas', 'Mateus', 'Felipe', 'Diego', 'André',
           'Gustavo', 'Eduardo', 'Leonardo', 'Rodrigo', 'Thiago', 'Fernando', 'Bruno', 'Vitor', 'Caio', 'Enzo',
           'Alessandro', 'Marco', 'Antonio', 'Francesco', 'Luca', 'Pablo', 'Alejandro', 'Sergio', 'Roberto', 'Manuel'],
    female: ['Maria', 'Ana', 'Julia', 'Isabela', 'Camila', 'Beatriz', 'Larissa', 'Fernanda', 'Gabriela', 'Mariana',
             'Sofia', 'Laura', 'Carolina', 'Leticia', 'Amanda', 'Natalia', 'Vanessa', 'Patricia', 'Renata', 'Claudia',
             'Valentina', 'Lucia', 'Elena', 'Carmen', 'Rosa', 'Ingrid', 'Giovanna', 'Bianca', 'Daniela', 'Paula'],
  },
  anglo: {
    male: ['James', 'William', 'Oliver', 'George', 'Henry', 'Charles', 'Edward', 'Thomas', 'Arthur', 'Frederick',
           'Albert', 'Alfred', 'Harold', 'Walter', 'Herbert', 'Ernest', 'Harry', 'John', 'Robert', 'Richard',
           'Michael', 'David', 'Daniel', 'Christopher', 'Matthew', 'Andrew', 'Joseph', 'Samuel', 'Benjamin', 'Nathan'],
    female: ['Mary', 'Elizabeth', 'Florence', 'Edith', 'Alice', 'Annie', 'Mabel', 'Clara', 'Ethel', 'Agnes',
             'Dorothy', 'Elsie', 'Grace', 'Lily', 'Vera', 'Winifred', 'Evelyn', 'Kathleen', 'Margaret', 'Violet',
             'Emma', 'Olivia', 'Charlotte', 'Amelia', 'Sophia', 'Isabella', 'Hannah', 'Sarah', 'Lucy', 'Eleanor'],
  },
  germanic: {
    male: ['Hans', 'Wilhelm', 'Karl', 'Friedrich', 'Heinrich', 'Ludwig', 'Ernst', 'Walter', 'Otto', 'Rudolf',
           'Erich', 'Kurt', 'Werner', 'Klaus', 'Gunther', 'Helmut', 'Dieter', 'Wolfgang', 'Gerhard', 'Horst',
           'Stefan', 'Andreas', 'Thomas', 'Michael', 'Peter', 'Markus', 'Franz', 'Josef', 'Georg', 'Konrad'],
    female: ['Maria', 'Anna', 'Elisabeth', 'Grete', 'Hildegard', 'Ilse', 'Inge', 'Gerda', 'Helga', 'Ursula',
             'Britta', 'Sigrid', 'Astrid', 'Ingrid', 'Gudrun', 'Renate', 'Monika', 'Petra', 'Sabine', 'Karin',
             'Emma', 'Sophie', 'Luise', 'Katharina', 'Friederike', 'Wilhelmine', 'Ottilie', 'Bertha', 'Clara', 'Rosa'],
  },
  slavic: {
    male: ['Ivan', 'Dmitri', 'Nikolai', 'Alexei', 'Sergei', 'Vladimir', 'Mikhail', 'Boris', 'Andrei', 'Pavel',
           'Pyotr', 'Grigori', 'Vasily', 'Konstantin', 'Alexander', 'Fyodor', 'Georgi', 'Yuri', 'Viktor', 'Stanislav',
           'Piotr', 'Tadeusz', 'Wojciech', 'Krzysztof', 'Marek', 'Tomasz', 'Jacek', 'Janusz', 'Lech', 'Bogdan'],
    female: ['Natasha', 'Olga', 'Irina', 'Tatiana', 'Elena', 'Svetlana', 'Larisa', 'Galina', 'Ludmila', 'Valentina',
             'Vera', 'Nina', 'Nadezhda', 'Lyudmila', 'Alexandra', 'Anastasia', 'Ekaterina', 'Varvara', 'Daria', 'Sofia',
             'Maria', 'Ewa', 'Anna', 'Joanna', 'Katarzyna', 'Agnieszka', 'Barbara', 'Monika', 'Dorota', 'Beata'],
  },
  east_asian: {
    male: ['Hiroshi', 'Kenji', 'Takeshi', 'Yuki', 'Daisuke', 'Koji', 'Ryu', 'Akira', 'Hideo', 'Masaru',
           'Wei', 'Ming', 'Chen', 'Jun', 'Kai', 'Long', 'Feng', 'Jian', 'Liang', 'Peng',
           'Ji-ho', 'Min-jun', 'Seo-jun', 'Hyun', 'Joon', 'Seung', 'Young', 'Tae', 'Sung', 'Woo'],
    female: ['Yuki', 'Hana', 'Aiko', 'Sakura', 'Yoko', 'Keiko', 'Michiko', 'Fumiko', 'Haruko', 'Noriko',
             'Mei', 'Lan', 'Xiu', 'Ying', 'Fang', 'Lin', 'Hui', 'Na', 'Juan', 'Hua',
             'Ji-young', 'Min-ji', 'Soo-jin', 'Hyun-ji', 'Yeon', 'Da-eun', 'Eun-ji', 'Hye-jin', 'So-yeon', 'Bo-ram'],
  },
  arabic: {
    male: ['Ahmad', 'Mohammed', 'Ibrahim', 'Khalid', 'Omar', 'Hassan', 'Ali', 'Yusuf', 'Karim', 'Tariq',
           'Nasser', 'Samir', 'Rami', 'Adel', 'Faris', 'Ziad', 'Walid', 'Nabil', 'Sami', 'Bashir'],
    female: ['Fatima', 'Aisha', 'Maryam', 'Nour', 'Sara', 'Layla', 'Hana', 'Yasmin', 'Rania', 'Dina',
             'Amina', 'Zainab', 'Huda', 'Samira', 'Leila', 'Soraya', 'Nadia', 'Lina', 'Sana', 'Rana'],
  },
  generic: {
    male: ['Marcus', 'Julius', 'Cassius', 'Titus', 'Gaius', 'Lucius', 'Quintus', 'Brutus', 'Claudius', 'Flavius',
           'Leonidas', 'Demetrios', 'Alexandros', 'Philippos', 'Nikias', 'Themistokles', 'Kimon', 'Kreon', 'Arkon', 'Tymon'],
    female: ['Livia', 'Claudia', 'Julia', 'Flavia', 'Cornelia', 'Octavia', 'Valeria', 'Calpurnia', 'Fulvia', 'Servilia',
             'Athena', 'Persephone', 'Calliope', 'Thalia', 'Eudoxia', 'Phaedra', 'Iphigenia', 'Medea', 'Lysistrata', 'Penelope'],
  },
}

export const SURNAME_POOLS: Record<CultureGroup, string[]> = {
  latin: ['Silva', 'Santos', 'Oliveira', 'Souza', 'Lima', 'Costa', 'Ferreira', 'Carvalho', 'Almeida', 'Rodrigues',
          'Alves', 'Nascimento', 'Gomes', 'Martins', 'Araújo', 'Melo', 'Barbosa', 'Ribeiro', 'Pereira', 'Fernandes',
          'Garcia', 'Martinez', 'Lopez', 'Gonzalez', 'Hernandez', 'Rossi', 'Ferrari', 'Esposito', 'Romano', 'Colombo'],
  anglo: ['Smith', 'Jones', 'Taylor', 'Williams', 'Brown', 'Davies', 'Evans', 'Wilson', 'Thomas', 'Roberts',
          'Johnson', 'White', 'Harris', 'Martin', 'Thompson', 'Clarke', 'Walker', 'Wright', 'Robinson', 'Wood',
          'Turner', 'Hall', 'Jackson', 'King', 'Green', 'Baker', 'Edwards', 'Young', 'Morgan', 'Lewis'],
  germanic: ['Müller', 'Schmidt', 'Schneider', 'Fischer', 'Weber', 'Meyer', 'Wagner', 'Becker', 'Schulz', 'Hoffmann',
             'Koch', 'Richter', 'Klein', 'Wolf', 'Schröder', 'Neumann', 'Schwarz', 'Zimmermann', 'Braun', 'Krüger'],
  slavic: ['Ivanov', 'Petrov', 'Sidorov', 'Smirnov', 'Volkov', 'Kozlov', 'Novikov', 'Morozov', 'Popov', 'Sokolov',
           'Kowalski', 'Wiśniewski', 'Wójcik', 'Kowalczyk', 'Kamiński', 'Lewandowski', 'Zieliński', 'Woźniak', 'Szymański', 'Dąbrowski'],
  east_asian: ['Tanaka', 'Watanabe', 'Sato', 'Suzuki', 'Ito', 'Yamamoto', 'Nakamura', 'Hayashi', 'Kobayashi', 'Kato',
               'Wang', 'Li', 'Zhang', 'Liu', 'Chen', 'Yang', 'Huang', 'Zhao', 'Wu', 'Zhou'],
  arabic: ['Al-Rashid', 'Al-Hassan', 'Ibn Yusuf', 'Al-Farsi', 'Al-Khatib', 'Al-Masri', 'Al-Qasim', 'Bin Omar', 'Al-Amin', 'Al-Zahrani'],
  generic: ['Maximus', 'Aurelius', 'Brutus', 'Cassius', 'Flavius', 'Gracchus', 'Hortensius', 'Iulius', 'Laelius', 'Marius'],
}
