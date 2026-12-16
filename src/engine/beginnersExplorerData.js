export const EXPLORER_LESSONS = [
  {
    id: 'be-intro',
    order: 1,
    level: 'Beginner',
    badge: 'Start From Zero',
    title: 'What Is a Matrix & Why Use It?',
    shortDesc: 'Learn what a matrix looks like and how it organizes real-life numbers.',
    intro: {
      english:
        'A matrix is simply a neat rectangular box of numbers arranged in horizontal rows and vertical columns. Think of it like a small spreadsheet table inside square brackets [ ].',
      hinglish:
        'Matrix bas numbers ka ek neat rectangular box ya table hota hai jisme horizontal rows aur vertical columns hote hain, aur isse square brackets [ ] mein likhte hain.',
    },
    whyUsed: {
      english:
        'Instead of tracking 10 separate numbers one by one, a matrix packs all related data together! Computers, games, cameras, and engineers use matrices to store marks, prices, 3D graphics, and image pixels.',
      hinglish:
        '10 alag-alag numbers ko alag likhne ke bajaye matrix unhe ek saath pack kar deta hai! Computers, games, mobile cameras aur engineers marks, prices, 3D graphics aur photo pixels store karne ke liye matrices use karte hain.',
    },
    realLifeStory: {
      english:
        'Suppose Maya scored 85 in Math and 92 in Science, while Arjun scored 78 in Math and 88 in Science. Writing [[85, 92], [78, 88]] stores all 4 scores in one clean matrix!',
      hinglish:
        'Maan lo Maya ko Math mein 85 aur Science mein 92 mile, aur Arjun ko Math mein 78 aur Science mein 88 mile. Hum ise ek saaf matrix [[85, 92], [78, 88]] mein likh sakte hain!',
    },
    keyConcepts: [
      {
        term: 'Brackets [ ]',
        meaningEnglish: 'Square brackets group all the numbers into one matrix object.',
        meaningHinglish: 'Square brackets sabhi numbers ko ek single matrix ke andar band karte hain.',
      },
      {
        term: 'Entry / Element',
        meaningEnglish: 'Each individual number sitting inside the matrix.',
        meaningHinglish: 'Matrix ke andar likha hua har ek single number element kehlata hai.',
      },
    ],
    visualExample: {
      title: 'Classroom Marks Matrix',
      matrix: [
        [85, 92],
        [78, 88],
      ],
      rowLabels: ['Maya', 'Arjun'],
      colLabels: ['Math', 'Science'],
      captionEnglish: 'Row 1 holds Maya’s scores (85, 92). Row 2 holds Arjun’s scores (78, 88).',
      captionHinglish: 'Row 1 mein Maya ke marks (85, 92) hain. Row 2 mein Arjun ke marks (78, 88) hain.',
    },
    playgroundConfig: {
      mode: 'explore',
      initialGrid: [
        ['85', '92'],
        ['78', '88'],
      ],
      examples: [
        {
          label: 'Marks (2×2)',
          grid: [
            ['85', '92'],
            ['78', '88'],
          ],
        },
        {
          label: 'Fruit Shop (2×3)',
          grid: [
            ['12', '8', '5'],
            ['10', '14', '9'],
          ],
        },
        {
          label: 'Simple 3×3',
          grid: [
            ['1', '2', '3'],
            ['4', '5', '6'],
            ['7', '8', '9'],
          ],
        },
      ],
    },
    practiceQuestions: [
      {
        id: 'be1-q1',
        difficulty: 'Beginner',
        type: 'mcq',
        prompt: 'What is a matrix in simple words?',
        matrix: null,
        options: [
          'A rectangular grid of numbers arranged in rows and columns',
          'A single number without brackets',
          'A circle drawn on a graph',
          'A list of random words',
        ],
        correctAnswer: 'A rectangular grid of numbers arranged in rows and columns',
        hints: {
          english: [
            'Hint 1: Think of how a spreadsheet or table organizes data.',
            'Hint 2: It always arranges numbers into horizontal rows and vertical columns inside brackets.',
          ],
          hinglish: [
            'Hint 1: Socho spreadsheet ya table mein data kaise rakha jata hai.',
            'Hint 2: Isme numbers horizontal rows aur vertical columns mein brackets ke andar hote hain.',
          ],
        },
        solutionExplain:
          'A matrix is a rectangular grid of numbers arranged in rows (left-to-right) and columns (top-to-bottom).',
      },
      {
        id: 'be1-q2',
        difficulty: 'Intermediate',
        type: 'number',
        prompt: 'How many total elements (numbers) are inside this matrix?',
        matrix: [
          [4, 7, 1],
          [9, 2, 6],
        ],
        correctAnswer: 6,
        hints: {
          english: [
            'Hint 1: Count every individual number inside the brackets.',
            'Hint 2: There are 2 rows, and each row has 3 numbers (2 × 3).',
          ],
          hinglish: [
            'Hint 1: Brackets ke andar har ek number ko gino.',
            'Hint 2: Yahan 2 rows hain aur har row mein 3 numbers hain (2 × 3).',
          ],
        },
        solutionExplain: 'There are 2 rows with 3 numbers each: 2 × 3 = 6 total elements.',
      },
      {
        id: 'be1-q3',
        difficulty: 'Advanced',
        type: 'mcq',
        prompt: 'If a daily step tracker stores 3 weeks of data with 7 days per week in one matrix, how many numbers does the matrix hold?',
        matrix: null,
        options: ['10', '21', '14', '28'],
        correctAnswer: '21',
        hints: {
          english: [
            'Hint 1: Each week is 1 row (3 rows) and each day is 1 column (7 columns).',
            'Hint 2: Multiply number of rows by number of columns: 3 × 7.',
          ],
          hinglish: [
            'Hint 1: Har week ek row hai (3 rows) aur har day ek column hai (7 columns).',
            'Hint 2: Rows aur columns ko multiply karo: 3 × 7.',
          ],
        },
        solutionExplain: '3 rows (weeks) × 7 columns (days) = 21 numbers stored cleanly in one matrix.',
      },
    ],
  },
  {
    id: 'be-order',
    order: 2,
    level: 'Beginner',
    badge: 'Rows & Cols',
    title: 'Rows, Columns & Matrix Order',
    shortDesc: 'Master horizontal rows, vertical columns, and writing order as m × n.',
    intro: {
      english:
        'Rows run horizontally (left to right, like lines on notebook paper). Columns run vertically (top to bottom, like pillars of a building). The size of a matrix is called its Order (or Dimension), written as Rows × Columns.',
      hinglish:
        'Rows left-to-right (horizontal) hoti hain, jaise copy ki lines. Columns top-to-bottom (vertical) hote hain, jaise building ke pillars. Matrix ke size ko Order kehte hain: Rows × Columns.',
    },
    whyUsed: {
      english:
        'Knowing the order tells you immediately whether two matrices can be added or multiplied—and prevents dimension errors!',
      hinglish:
        'Order jaanne se turant pata chal jata hai ki do matrices add ya multiply ho sakti hain ya nahi!',
    },
    realLifeStory: {
      english:
        'A movie theater with 4 rows of seats and 6 seats in each row is a 4 × 6 seating matrix!',
      hinglish:
        'Ek cinema hall mein 4 rows aur har row mein 6 seats hon, toh woh ek 4 × 6 matrix hai!',
    },
    keyConcepts: [
      {
        term: 'Row (Horizontal)',
        meaningEnglish: 'A side-to-side line of numbers. Count rows from top to bottom.',
        meaningHinglish: 'Left se right jaane wali line. Rows ko upar se neeche ginte hain.',
      },
      {
        term: 'Column (Vertical)',
        meaningEnglish: 'A top-to-bottom line of numbers. Count columns from left to right.',
        meaningHinglish: 'Upar se neeche jaane wali line. Columns ko left se right ginte hain.',
      },
      {
        term: 'Order (m × n)',
        meaningEnglish: 'Always write Rows first, Columns second! (Memory trick: RC — Remote Control).',
        meaningHinglish: 'Hamesha Rows pehle aur Columns baad mein likho! (Yaad rakhne ki trick: RC).',
      },
    ],
    visualExample: {
      title: '2 Rows × 3 Columns Matrix',
      matrix: [
        [1, 4, 7],
        [2, 5, 8],
      ],
      captionEnglish: 'Count 2 horizontal rows and 3 vertical columns → Order is 2 × 3.',
      captionHinglish: 'Yahan 2 horizontal rows aur 3 vertical columns hain → Order 2 × 3 hai.',
    },
    playgroundConfig: {
      mode: 'explore',
      initialGrid: [
        ['1', '4', '7'],
        ['2', '5', '8'],
      ],
      examples: [
        {
          label: 'Wide (2×3)',
          grid: [
            ['1', '4', '7'],
            ['2', '5', '8'],
          ],
        },
        {
          label: 'Tall (3×2)',
          grid: [
            ['3', '6'],
            ['1', '9'],
            ['4', '2'],
          ],
        },
        {
          label: 'Single Row (1×4)',
          grid: [['5', '10', '15', '20']],
        },
      ],
    },
    practiceQuestions: [
      {
        id: 'be2-q1',
        difficulty: 'Beginner',
        type: 'mcq',
        prompt: 'What is the order (dimensions) of this matrix?',
        matrix: [
          [3, 8],
          [1, 5],
          [9, 0],
        ],
        options: ['3 × 2', '2 × 3', '3 × 3', '6 × 1'],
        correctAnswer: '3 × 2',
        hints: {
          english: [
            'Hint 1: Always count horizontal rows first, then vertical columns.',
            'Hint 2: There are 3 horizontal rows and 2 vertical columns.',
          ],
          hinglish: [
            'Hint 1: Hamesha pehle horizontal rows gino, phir vertical columns.',
            'Hint 2: Yahan 3 rows aur 2 columns hain.',
          ],
        },
        solutionExplain: '3 rows and 2 columns means the order is 3 × 2 (never 2 × 3!).',
      },
      {
        id: 'be2-q2',
        difficulty: 'Intermediate',
        type: 'number',
        prompt: 'How many columns does this matrix have?',
        matrix: [[10, 20, 30, 40]],
        correctAnswer: 4,
        hints: {
          english: [
            'Hint 1: Columns go vertically (count left to right).',
            'Hint 2: This matrix has 1 row and 4 numbers side by side.',
          ],
          hinglish: [
            'Hint 1: Columns left se right ginte hain.',
            'Hint 2: Is single row mein 4 numbers hain, matlab 4 columns.',
          ],
        },
        solutionExplain: 'Each number sits in its own vertical column from left to right: 4 columns.',
      },
      {
        id: 'be2-q3',
        difficulty: 'Advanced',
        type: 'mcq',
        prompt: 'A matrix has order 4 × 3. Which statement is TRUE?',
        matrix: null,
        options: [
          'It has 4 rows and 3 columns (12 elements)',
          'It has 3 rows and 4 columns (12 elements)',
          'It has 4 rows and 3 columns (7 elements)',
          'It is a Square Matrix',
        ],
        correctAnswer: 'It has 4 rows and 3 columns (12 elements)',
        hints: {
          english: [
            'Hint 1: First number = rows (4), second number = columns (3).',
            'Hint 2: Total elements = rows × columns = 4 × 3 = 12.',
          ],
          hinglish: [
            'Hint 1: Pehla number = rows (4), doosra number = columns (3).',
            'Hint 2: Total elements = 4 × 3 = 12.',
          ],
        },
        solutionExplain: '4 × 3 always means 4 rows and 3 columns, giving 4 × 3 = 12 elements.',
      },
    ],
  },
  {
    id: 'be-positions',
    order: 3,
    level: 'Intermediate',
    badge: 'Positions aᵢⱼ',
    title: 'Elements & Matrix Positions',
    shortDesc: 'Locate any element using its exact address A[row, column].',
    intro: {
      english:
        'Every element inside matrix A has a unique two-number address written as aᵢⱼ or A[row, col]. The first index i tells you the ROW, and the second index j tells you the COLUMN.',
      hinglish:
        'Matrix A ke andar har number ka ek unique address hota hai: aᵢⱼ ya A[row, col]. Pehla number i ROW batata hai aur doosra number j COLUMN batata hai.',
    },
    whyUsed: {
      english:
        'Whether you are reading pixel (120, 300) in a photo or looking up cell C[2, 3] in matrix multiplication, position indexing tells you exactly where to look!',
      hinglish:
        'Photo ka koi pixel (120, 300) dhoondhna ho ya matrix multiplication ka cell C[2, 3] nikalna ho—position address se exact jagah turant mil jati hai!',
    },
    realLifeStory: {
      english:
        'In a cinema hall, Seat (Row 2, Seat 3) is completely different from Seat (Row 3, Seat 2). Same with matrices: A[2, 3] is NOT A[3, 2]!',
      hinglish:
        'Cinema hall mein Row 2 Seat 3 aur Row 3 Seat 2 alag-alag seats hoti hain. Bilkul waise hi A[2, 3] aur A[3, 2] alag positions hain!',
    },
    keyConcepts: [
      {
        term: 'Address A[i, j]',
        meaningEnglish: 'i = row number (top-to-bottom), j = column number (left-to-right).',
        meaningHinglish: 'i = row number (upar se neeche), j = column number (left se right).',
      },
      {
        term: 'Main Diagonal',
        meaningEnglish: 'Positions where row equals column: A[1,1], A[2,2], A[3,3], …',
        meaningHinglish: 'Woh positions jahan row aur column same hon: A[1,1], A[2,2], A[3,3]...',
      },
    ],
    visualExample: {
      title: 'Finding Element A[2, 3]',
      matrix: [
        [5, 1, 9],
        [4, 8, 6],
      ],
      captionEnglish: 'Go down to Row 2, then across to Column 3 → A[2, 3] = 6.',
      captionHinglish: 'Row 2 mein neeche aao aur Column 3 par jao → A[2, 3] = 6.',
    },
    playgroundConfig: {
      mode: 'positions',
      initialGrid: [
        ['5', '1', '9'],
        ['4', '8', '6'],
        ['2', '0', '3'],
      ],
      examples: [
        {
          label: '3×3 Grid',
          grid: [
            ['5', '1', '9'],
            ['4', '8', '6'],
            ['2', '0', '3'],
          ],
        },
        {
          label: 'Negatives (2×3)',
          grid: [
            ['-2', '7', '0'],
            ['4', '-9', '11'],
          ],
        },
      ],
    },
    practiceQuestions: [
      {
        id: 'be3-q1',
        difficulty: 'Beginner',
        type: 'number',
        prompt: 'In matrix A below, what is the value at position A[1, 2] (Row 1, Column 2)?',
        matrix: [
          [11, 25, 30],
          [42, 50, 61],
        ],
        correctAnswer: 25,
        hints: {
          english: [
            'Hint 1: Stay on Row 1 (the top row).',
            'Hint 2: Move to the 2nd number in Row 1.',
          ],
          hinglish: [
            'Hint 1: Sabse upar wali Row 1 par raho.',
            'Hint 2: Row 1 ka doosra number dekho.',
          ],
        },
        solutionExplain: 'Row 1 is [11, 25, 30]. The 2nd column entry is 25, so A[1, 2] = 25.',
      },
      {
        id: 'be3-q2',
        difficulty: 'Intermediate',
        type: 'number',
        prompt: 'Find the value of A[3, 1] (Row 3, Column 1) in this matrix:',
        matrix: [
          [3, 9],
          [7, -2],
          [14, 5],
        ],
        correctAnswer: 14,
        hints: {
          english: [
            'Hint 1: Row 3 is the bottom row [14, 5].',
            'Hint 2: Column 1 is the first number on the left.',
          ],
          hinglish: [
            'Hint 1: Row 3 sabse neeche wali row [14, 5] hai.',
            'Hint 2: Column 1 sabse left wala number hai.',
          ],
        },
        solutionExplain: 'Row 3, Column 1 sits at the bottom-left corner: A[3, 1] = 14.',
      },
      {
        id: 'be3-q3',
        difficulty: 'Advanced',
        type: 'number',
        prompt: 'Compute A[1, 1] + A[2, 2] (sum of the main diagonal) for:',
        matrix: [
          [6, 9],
          [-4, 11],
        ],
        correctAnswer: 17,
        hints: {
          english: [
            'Hint 1: A[1, 1] is the top-left number (6), and A[2, 2] is the bottom-right number (11).',
            'Hint 2: Add 6 + 11.',
          ],
          hinglish: [
            'Hint 1: A[1, 1] top-left number (6) hai aur A[2, 2] bottom-right number (11) hai.',
            'Hint 2: Dono ko add karo: 6 + 11.',
          ],
        },
        solutionExplain: 'A[1, 1] = 6 and A[2, 2] = 11, so 6 + 11 = 17.',
      },
    ],
  },
  {
    id: 'be-types',
    order: 4,
    level: 'Intermediate',
    badge: 'Matrix Types',
    title: 'Special Types of Matrices',
    shortDesc: 'Explore Row, Column, Square, Zero, Diagonal, and Identity matrices.',
    intro: {
      english:
        'Just like numbers have special names (even, odd, zero, one), matrices also have special types based on their shape and zeros. Let’s explore the 6 most important ones!',
      hinglish:
        'Jaise numbers ke special naam hote hain (even, odd, zero, one), waise hi matrices ke bhi shape aur zeros ke hisaab se special types hote hain!',
    },
    whyUsed: {
      english:
        'The Identity Matrix acts like the number "1" in matrix multiplication, and the Zero Matrix acts like "0" in addition!',
      hinglish:
        'Identity Matrix multiplication mein bilkul "1" ki tarah kaam karti hai, aur Zero Matrix addition mein "0" ki tarah kaam karti hai!',
    },
    realLifeStory: {
      english:
        'In 3D games, an Identity Matrix means "do not move, rotate, or resize the character—keep it exactly where it is!"',
      hinglish:
        '3D games mein Identity Matrix ka matlab hota hai "character ko move ya rotate mat karo—bilkul waisa hi rehne do!"',
    },
    keyConcepts: [
      {
        term: 'Square vs Rectangular',
        meaningEnglish: 'Square has equal rows & columns (2×2, 3×3). Rectangular has rows ≠ columns (2×3).',
        meaningHinglish: 'Square mein rows = columns hote hain (2×2, 3×3). Rectangular mein rows ≠ columns (2×3).',
      },
      {
        term: 'Row & Column Matrix',
        meaningEnglish: 'Row Matrix has only 1 row (1×n). Column Matrix has only 1 column (m×1).',
        meaningHinglish: 'Row Matrix mein sirf 1 row hoti hai. Column Matrix mein sirf 1 column hota hai.',
      },
      {
        term: 'Zero, Diagonal & Identity',
        meaningEnglish: 'Zero = all 0s. Diagonal = 0s outside main diagonal. Identity = diagonal has 1s and rest 0s.',
        meaningHinglish: 'Zero = saare 0. Diagonal = main diagonal ke bahar saare 0. Identity = diagonal par 1 aur baaki sab 0.',
      },
    ],
    visualExample: {
      title: '2×2 Identity Matrix (I₂)',
      matrix: [
        [1, 0],
        [0, 1],
      ],
      captionEnglish: 'Notice 1s on the main diagonal (top-left to bottom-right) and 0s everywhere else.',
      captionHinglish: 'Main diagonal par sirf 1 hai aur baaki har jagah 0 hai—yeh Identity Matrix hai.',
    },
    playgroundConfig: {
      mode: 'types',
      initialGrid: [
        ['1', '0'],
        ['0', '1'],
      ],
      examples: [
        {
          label: 'Identity (2×2)',
          grid: [
            ['1', '0'],
            ['0', '1'],
          ],
        },
        {
          label: 'Diagonal (3×3)',
          grid: [
            ['4', '0', '0'],
            ['0', '7', '0'],
            ['0', '0', '2'],
          ],
        },
        {
          label: 'Zero Matrix',
          grid: [
            ['0', '0'],
            ['0', '0'],
          ],
        },
        {
          label: 'Row Matrix (1×3)',
          grid: [['3', '5', '8']],
        },
        {
          label: 'Column Matrix (3×1)',
          grid: [['2'], ['6'], ['9']],
        },
      ],
    },
    practiceQuestions: [
      {
        id: 'be4-q1',
        difficulty: 'Beginner',
        type: 'mcq',
        prompt: 'Which type of matrix is this?',
        matrix: [
          [1, 0, 0],
          [0, 1, 0],
          [0, 0, 1],
        ],
        options: ['Identity Matrix', 'Row Matrix', 'Column Matrix', 'Zero Matrix'],
        correctAnswer: 'Identity Matrix',
        hints: {
          english: [
            'Hint 1: Check the numbers on the main diagonal vs off-diagonal.',
            'Hint 2: Main diagonal has all 1s and every other cell is 0.',
          ],
          hinglish: [
            'Hint 1: Main diagonal aur baaki cells ke numbers dekho.',
            'Hint 2: Diagonal par sirf 1 aur baaki har jagah 0 hai.',
          ],
        },
        solutionExplain: 'A square matrix with 1s on the main diagonal and 0s elsewhere is the Identity Matrix (I₃).',
      },
      {
        id: 'be4-q2',
        difficulty: 'Intermediate',
        type: 'mcq',
        prompt: 'A matrix has order 4 × 1. What special shape is it?',
        matrix: null,
        options: ['Column Matrix', 'Row Matrix', 'Square Matrix', 'Identity Matrix'],
        correctAnswer: 'Column Matrix',
        hints: {
          english: [
            'Hint 1: Order 4 × 1 means 4 rows and only 1 column.',
            'Hint 2: A matrix with a single column is named after that column!',
          ],
          hinglish: [
            'Hint 1: Order 4 × 1 ka matlab hai 4 rows aur sirf 1 column.',
            'Hint 2: Sirf 1 column wali matrix ko Column Matrix kehte hain.',
          ],
        },
        solutionExplain: 'Any m × 1 matrix has only 1 vertical column, so it is a Column Matrix.',
      },
      {
        id: 'be4-q3',
        difficulty: 'Advanced',
        type: 'number',
        prompt: 'To turn [[5, 0], [x, 9]] into a Diagonal Matrix, what must x equal?',
        matrix: [
          [5, 0],
          ['x', 9],
        ],
        correctAnswer: 0,
        hints: {
          english: [
            'Hint 1: In a Diagonal Matrix, every entry NOT on the main diagonal must be zero.',
            'Hint 2: x sits at Row 2, Column 1 (off-diagonal).',
          ],
          hinglish: [
            'Hint 1: Diagonal Matrix mein main diagonal ke bahar har number 0 hona chahiye.',
            'Hint 2: x Row 2, Column 1 (off-diagonal) par hai.',
          ],
        },
        solutionExplain: 'All off-diagonal entries of a Diagonal Matrix must be 0, so x = 0.',
      },
    ],
  },
  {
    id: 'be-add-sub',
    order: 5,
    level: 'Advanced',
    badge: 'Add & Subtract',
    title: 'Adding & Subtracting Matrices',
    shortDesc: 'Combine matching elements when two matrices share the exact same order.',
    intro: {
      english:
        'Now that you know rows, columns, and positions, matrix addition and subtraction are super easy! If A and B have the exact same order, just add or subtract numbers that sit in the same position.',
      hinglish:
        'Ab jab aap rows, columns aur positions samajh gaye ho, toh matrix addition aur subtraction bahut aasan hai! Agar A aur B ka order bilkul same ho, toh bas same position wale numbers ko add ya subtract kar do.',
    },
    whyUsed: {
      english:
        'Businesses add monthly inventory matrices together or subtract shipped items from warehouse stock in one step!',
      hinglish:
        'Businesses mahine ki sales matrices ko add karne ya stock mein se bikne wale items minus karne ke liye isse use karte hain!',
    },
    realLifeStory: {
      english:
        'Week 1 scores [[10, 20]] + Week 2 scores [[5, 15]] = Total scores [[15, 35]].',
      hinglish:
        'Week 1 ke points [[10, 20]] + Week 2 ke points [[5, 15]] = Total points [[15, 35]].',
    },
    keyConcepts: [
      {
        term: 'Same-Order Rule',
        meaningEnglish: 'You can ONLY add or subtract matrices that have identical Rows × Columns.',
        meaningHinglish: 'Addition ya subtraction SIRF tab ho sakti hai jab dono matrices ka size bilkul same ho.',
      },
      {
        term: 'Cell-by-Cell',
        meaningEnglish: 'C[i, j] = A[i, j] + B[i, j] (or − B[i, j] for subtraction).',
        meaningHinglish: 'Har position par A[i,j] aur B[i,j] ko seedha jodo ya ghatao.',
      },
    ],
    visualExample: {
      title: 'Adding Matching Positions',
      matrix: [
        [2, 3],
        [4, 1],
      ],
      matrixB: [
        [5, -1],
        [2, 6],
      ],
      captionEnglish: 'Top-left: 2 + 5 = 7. Top-right: 3 + (−1) = 2. Bottom-left: 4 + 2 = 6. Bottom-right: 1 + 6 = 7.',
      captionHinglish: 'Top-left: 2 + 5 = 7, Top-right: 3 + (−1) = 2, Bottom-left: 4 + 2 = 6, Bottom-right: 1 + 6 = 7.',
    },
    playgroundConfig: {
      mode: 'ops',
      initialGrid: [
        ['2', '3'],
        ['4', '1'],
      ],
      initialGridB: [
        ['5', '-1'],
        ['2', '6'],
      ],
      examples: [
        {
          label: 'Simple 2×2',
          grid: [
            ['2', '3'],
            ['4', '1'],
          ],
          gridB: [
            ['5', '-1'],
            ['2', '6'],
          ],
        },
        {
          label: 'With Negatives',
          grid: [
            ['8', '-2'],
            ['0', '5'],
          ],
          gridB: [
            ['-3', '4'],
            ['7', '-1'],
          ],
        },
      ],
    },
    practiceQuestions: [
      {
        id: 'be5-q1',
        difficulty: 'Beginner',
        type: 'number',
        prompt: 'If A = [[3, 5], [1, 4]] and B = [[2, 1], [6, 3]], what is the top-left entry of A + B?',
        matrix: null,
        correctAnswer: 5,
        hints: {
          english: [
            'Hint 1: Top-left position is Row 1, Column 1.',
            'Hint 2: Add A[1, 1] + B[1, 1] = 3 + 2.',
          ],
          hinglish: [
            'Hint 1: Top-left matlab Row 1, Column 1.',
            'Hint 2: A[1, 1] + B[1, 1] = 3 + 2.',
          ],
        },
        solutionExplain: '3 + 2 = 5 at position (1, 1).',
      },
      {
        id: 'be5-q2',
        difficulty: 'Intermediate',
        type: 'number',
        prompt: 'If A = [[7, 2], [5, 9]] and B = [[4, -3], [1, 6]], what is the top-right entry of A − B?',
        matrix: null,
        correctAnswer: 5,
        hints: {
          english: [
            'Hint 1: Top-right position is (1, 2): A[1, 2] = 2 and B[1, 2] = −3.',
            'Hint 2: Subtracting a negative means adding: 2 − (−3) = 2 + 3.',
          ],
          hinglish: [
            'Hint 1: Top-right position (1, 2) par A = 2 aur B = −3 hai.',
            'Hint 2: Minus-minus plus ho jata hai: 2 − (−3) = 2 + 3.',
          ],
        },
        solutionExplain: '2 − (−3) = 2 + 3 = 5.',
      },
      {
        id: 'be5-q3',
        difficulty: 'Advanced',
        type: 'mcq',
        prompt: 'Can you add a 2 × 3 matrix and a 3 × 2 matrix?',
        matrix: null,
        options: [
          'No, because their orders (dimensions) are different',
          'Yes, the result is 2 × 2',
          'Yes, because both have 6 elements',
          'Yes, by ignoring the extra row',
        ],
        correctAnswer: 'No, because their orders (dimensions) are different',
        hints: {
          english: [
            'Hint 1: Having 6 elements is NOT enough—rows must match rows AND columns must match columns.',
            'Hint 2: 2 × 3 ≠ 3 × 2.',
          ],
          hinglish: [
            'Hint 1: Sirf 6 elements hona kaafi nahi—rows aur columns dono barabar hone chahiye.',
            'Hint 2: 2 × 3 aur 3 × 2 alag shapes hain.',
          ],
        },
        solutionExplain: 'Addition requires identical rows AND identical columns, so 2 × 3 and 3 × 2 cannot be added.',
      },
    ],
  },
  {
    id: 'be-transpose',
    order: 6,
    level: 'Advanced',
    badge: 'Transpose Flip',
    title: 'Flipping Matrices (Transpose)',
    shortDesc: 'Turn rows into columns and master your first matrix transformation!',
    intro: {
      english:
        'Transposing a matrix (written Aᵀ) flips it sideways across its main diagonal: every Row becomes a Column, and every Column becomes a Row!',
      hinglish:
        'Matrix ko Transpose (Aᵀ) karne ka matlab hai usse diagonal ke across palat dena: har Row ek Column ban jati hai, aur har Column ek Row!',
    },
    whyUsed: {
      english:
        'Data scientists transpose tables so features align with columns, and engineers check Aᵀ = A to test symmetry!',
      hinglish:
        'Data scientists tables ko align karne ke liye aur engineers symmetry (Aᵀ = A) check karne ke liye Transpose use karte hain!',
    },
    realLifeStory: {
      english:
        'Rotating a table in Excel ("Paste → Transpose") swaps your row headers with your column headers—that is literally Matrix Transpose!',
      hinglish:
        'Excel mein "Paste Transpose" karne par rows columns ban jati hain—yahi exact Matrix Transpose hai!',
    },
    keyConcepts: [
      {
        term: 'Order Flips (m×n → n×m)',
        meaningEnglish: 'A 2 × 3 matrix becomes 3 × 2 after transposing.',
        meaningHinglish: 'Transpose karne par 2 × 3 matrix 3 × 2 ban jati hai.',
      },
      {
        term: 'Position Swap',
        meaningEnglish: 'Element A[i, j] moves to position (Aᵀ)[j, i].',
        meaningHinglish: 'Element A[i, j] palat kar (Aᵀ)[j, i] par chala jata hai.',
      },
    ],
    visualExample: {
      title: '2×3 Flips to 3×2',
      matrix: [
        [1, 2, 3],
        [4, 5, 6],
      ],
      captionEnglish: 'Row 1 [1, 2, 3] becomes Column 1. Row 2 [4, 5, 6] becomes Column 2.',
      captionHinglish: 'Row 1 [1, 2, 3] ab Column 1 ban gayi, aur Row 2 [4, 5, 6] ab Column 2 ban gayi.',
    },
    playgroundConfig: {
      mode: 'transpose',
      initialGrid: [
        ['1', '2', '3'],
        ['4', '5', '6'],
      ],
      examples: [
        {
          label: 'Wide 2×3',
          grid: [
            ['1', '2', '3'],
            ['4', '5', '6'],
          ],
        },
        {
          label: 'Symmetric 2×2',
          grid: [
            ['3', '7'],
            ['7', '5'],
          ],
        },
        {
          label: 'Column 3×1',
          grid: [['9'], ['4'], ['1']],
        },
      ],
    },
    practiceQuestions: [
      {
        id: 'be6-q1',
        difficulty: 'Beginner',
        type: 'mcq',
        prompt: 'If Matrix A has order 2 × 4, what is the order of Aᵀ?',
        matrix: null,
        options: ['4 × 2', '2 × 4', '2 × 2', '4 × 4'],
        correctAnswer: '4 × 2',
        hints: {
          english: [
            'Hint 1: Transposing swaps rows and columns.',
            'Hint 2: 2 rows become 2 columns, and 4 columns become 4 rows.',
          ],
          hinglish: [
            'Hint 1: Transpose rows aur columns ko aapas mein swap karta hai.',
            'Hint 2: 2 rows aur 4 columns palat kar 4 rows aur 2 columns ban jayenge.',
          ],
        },
        solutionExplain: 'Swapping 2 × 4 gives 4 × 2.',
      },
      {
        id: 'be6-q2',
        difficulty: 'Intermediate',
        type: 'number',
        prompt: 'Given A = [[2, 9, 4], [7, 1, 8]], what is the entry (Aᵀ)[3, 1] (Row 3, Column 1 of Aᵀ)?',
        matrix: [
          [2, 9, 4],
          [7, 1, 8],
        ],
        correctAnswer: 4,
        hints: {
          english: [
            'Hint 1: Remember the rule: (Aᵀ)[3, 1] = A[1, 3].',
            'Hint 2: Look at Row 1, Column 3 of A.',
          ],
          hinglish: [
            'Hint 1: Rule yaad rakho: (Aᵀ)[3, 1] = A[1, 3].',
            'Hint 2: Matrix A ki Row 1, Column 3 par kya likha hai?',
          ],
        },
        solutionExplain: '(Aᵀ)[3, 1] comes from A[1, 3], which is 4.',
      },
      {
        id: 'be6-q3',
        difficulty: 'Advanced',
        type: 'mcq',
        prompt: 'If you transpose a matrix TWICE, i.e., (Aᵀ)ᵀ, what do you get?',
        matrix: null,
        options: [
          'The original matrix A',
          'A Zero Matrix',
          'An Identity Matrix',
          'Negative A (−A)',
        ],
        correctAnswer: 'The original matrix A',
        hints: {
          english: [
            'Hint 1: First flip turns rows into columns.',
            'Hint 2: Flipping a second time turns them right back into the original rows!',
          ],
          hinglish: [
            'Hint 1: Pehli baar flip karne se rows columns bante hain.',
            'Hint 2: Doosri baar flip karne se woh wapas apni original jagah par aa jate hain!',
          ],
        },
        solutionExplain: 'Flipping rows and columns twice cancels out, so (Aᵀ)ᵀ = A always.',
      },
    ],
  },
];
