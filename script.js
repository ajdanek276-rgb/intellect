
// ================================
// ИНТЕЛЛЕКТ — JAVASCRIPT
// ================================

// МОБИЛДИК МЕНЮ

const menuToggle = document.getElementById("menuToggle");
const navigation = document.getElementById("navigation");

menuToggle.addEventListener("click", () => {
    navigation.classList.toggle("active");
});

document.querySelectorAll(".navigation a").forEach(link => {
    link.addEventListener("click", () => {
        navigation.classList.remove("active");
    });
});


// ЖОГОРУ КӨТӨРҮЛҮҮ БАСКЫЧЫ

const topButton = document.getElementById("topButton");

window.addEventListener("scroll", () => {
    if (window.scrollY > 400) {
        topButton.classList.add("show");
    } else {
        topButton.classList.remove("show");
    }
});

topButton.addEventListener("click", () => {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});


// ИНТЕРАКТИВДҮҮ ТЕСТ

const questions = [
    {
        question: "1. «Манас» эпосу кайсы элдин улуттук мурасы?",
        answers: [
            "Казак элинин",
            "Кыргыз элинин",
            "Өзбек элинин",
            "Тажик элинин"
        ],
        correct: 1
    },
    {
        question: "2. Саякбай Каралаев ким болгон?",
        answers: [
            "Жазуучу",
            "Окумуштуу",
            "Залкар манасчы",
            "Сүрөтчү"
        ],
        correct: 2
    },
    {
        question: "3. Чыңгыз Айтматов кайсы кесиптин өкүлү?",
        answers: [
            "Залкар жазуучу",
            "Физик",
            "Математик",
            "Архитектор"
        ],
        correct: 0
    },
    {
        question: "4. «Жамийла» повестинин автору ким?",
        answers: [
            "Алыкул Осмонов",
            "Касым Тыныстанов",
            "Чыңгыз Айтматов",
            "Түгөлбай Сыдыкбеков"
        ],
        correct: 2
    },
    {
        question: "5. Касым Тыныстанов кайсы тармакка чоң салым кошкон?",
        answers: [
            "Кыргыз тил илимине",
            "Астрономияга",
            "Медицинага",
            "Архитектурага"
        ],
        correct: 0
    },
    {
        question: "6. Алыкул Осмонов ким болгон?",
        answers: [
            "Манасчы",
            "Акын",
            "Саясатчы",
            "Физик"
        ],
        correct: 1
    },
    {
        question: "7. «Ата Журт» ырынын автору ким?",
        answers: [
            "Чыңгыз Айтматов",
            "Касым Тыныстанов",
            "Алыкул Осмонов",
            "Токтогул Сатылганов"
        ],
        correct: 2
    },
    {
        question: "8. Илимдин негизги максаттарынын бири кайсы?",
        answers: [
            "Изденүү жана жаңы билим алуу",
            "Билимден баш тартуу",
            "Тарыхты унутуу",
            "Ой жүгүртпөө"
        ],
        correct: 0
    }
];


// ТЕСТТИН ЭЛЕМЕНТТЕРИ

const questionNumber = document.getElementById("questionNumber");
const scorePreview = document.getElementById("scorePreview");
const questionText = document.getElementById("questionText");
const answersBox = document.getElementById("answers");
const feedback = document.getElementById("feedback");
const nextButton = document.getElementById("nextButton");
const progressBar = document.getElementById("progressBar");

const quizBox = document.getElementById("quizBox");
const quizResult = document.getElementById("quizResult");
const resultText = document.getElementById("resultText");
const restartButton = document.getElementById("restartButton");

let currentQuestion = 0;
let score = 0;
let answered = false;


// СУРООНУ КӨРСӨТҮҮ

function showQuestion() {

    answered = false;

    const question = questions[currentQuestion];

    questionNumber.textContent =
        `Суроо ${currentQuestion + 1} / ${questions.length}`;

    scorePreview.textContent = `Упай: ${score}`;

    questionText.textContent = question.question;

    progressBar.style.width =
        `${(currentQuestion / questions.length) * 100}%`;

    feedback.textContent = "";
    answersBox.innerHTML = "";

    nextButton.disabled = true;

    question.answers.forEach((answer, index) => {

        const button = document.createElement("button");

        button.className = "answer-btn";
        button.textContent = answer;

        button.addEventListener("click", () => {
            checkAnswer(index, button);
        });

        answersBox.appendChild(button);

    });
}


// ЖООПТУ ТЕКШЕРҮҮ

function checkAnswer(selected, selectedButton) {

    if (answered) return;

    answered = true;

    const correctIndex = questions[currentQuestion].correct;

    const allButtons = answersBox.querySelectorAll("button");

    allButtons.forEach((button, index) => {

        button.disabled = true;

        if (index === correctIndex) {
            button.classList.add("correct");
        }

    });

    if (selected === correctIndex) {

        score++;

        feedback.textContent = "✓ Туура жооп! Азаматсың!";

    } else {

        selectedButton.classList.add("wrong");

        feedback.textContent =
            "✗ Туура эмес. Жашыл түс менен туура жооп көрсөтүлдү.";

    }

    scorePreview.textContent = `Упай: ${score}`;

    nextButton.disabled = false;

    nextButton.textContent =
        currentQuestion === questions.length - 1
            ? "Жыйынтыкты көрүү →"
            : "Кийинки суроо →";
}


// КИЙИНКИ СУРОО

nextButton.addEventListener("click", () => {

    if (!answered) return;

    currentQuestion++;

    if (currentQuestion < questions.length) {

        showQuestion();

    } else {

        showResult();

    }

});


// ЖЫЙЫНТЫК

function showResult() {

    quizBox.hidden = true;
    quizResult.hidden = false;

    progressBar.style.width = "100%";

    let message = "";

    if (score === 8) {

        message = "Мыкты! Сен чыныгы билимпозсуң!";

    } else if (score >= 6) {

        message = "Азаматсың! Билимиң абдан жакшы!";

    } else if (score >= 4) {

        message = "Жакшы! Дагы изденүү менен мыкты жыйынтыкка жетесиң!";

    } else {

        message = "Тарыхыбызды кайрадан окуп, дагы бир жолу сынап көр!";

    }

    resultText.textContent =
        `Сен ${questions.length} суроонун ${score} суроосуна туура жооп бердиң. ${message}`;

}


// КАЙРА ТАПШЫРУУ

restartButton.addEventListener("click", () => {

    currentQuestion = 0;
    score = 0;

    quizResult.hidden = true;
    quizBox.hidden = false;

    nextButton.textContent = "Кийинки суроо →";

    showQuestion();

});


// ТЕСТТИ БАШТОО

showQuestion();
