/* ================================================================
   VERBAL & LOGICAL REASONING ASSESSMENT - VBR.js
   ================================================================ */

/* ---------------- CANDIDATE / STATE ---------------- */
let candidate = {};
let currentSectionIndex = 0;
let answers = {};             // qid -> selected option letter (scored questions)
let practiceAnswered = {};    // qid -> true once a practice choice has been locked in
let allQuestions = {};        // qid -> { correct, sectionTitle, prompt }
let timeLeft = 35 * 60;       // 35 minutes, cumulative across sections
let timerInterval = null;
let submitted = false;

/* ---------------- EmailJS config — PASTE YOUR REAL VALUES HERE ---------------- */
const EMAILJS_SERVICE_ID = "service_e0y5kdk";
const EMAILJS_TEMPLATE_ID = "template_f152nmt";
const EMAILJS_PUBLIC_KEY = "du4u5F3BY3t5BEWDw";
emailjs.init(EMAILJS_PUBLIC_KEY);

/* ---------------- PAGE NAVIGATION ---------------- */
function goToPage(id){
    document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
    document.getElementById(id).classList.add("active");
    window.scrollTo({top:0, behavior:"smooth"});

    const topBar = document.getElementById("topBar");
    topBar.style.display = (id === "page1") ? "none" : "block";
}

function updateProgress(stepIndex){
    document.querySelectorAll(".step").forEach(el => {
        const s = parseInt(el.dataset.step, 10);
        el.classList.remove("done", "current");
        if(s < stepIndex) el.classList.add("done");
        if(s === stepIndex) el.classList.add("current");
    });
}

/* ---------------- BIOGRAPHICAL INFO ---------------- */
function submitBio(){
    const name = document.getElementById("bioName").value.trim();
    const surname = document.getElementById("bioSurname").value.trim();
    const race = document.getElementById("bioRace").value;
    const age = document.getElementById("bioAge").value;
    const gender = document.getElementById("bioGender").value;
    const consent = document.getElementById("consentCheck").checked;

    const err = document.getElementById("bioError");

    if(!name || !surname || !race || !age || !gender){
        err.innerText = "Please complete all fields before continuing.";
        return;
    }
    if(!consent){
        err.innerText = "You must tick the consent box to proceed.";
        return;
    }

    err.innerText = "";
    candidate = { name, surname, race, age, gender };

    currentSectionIndex = 0;
    loadPracticePage(currentSectionIndex);
}

/* ================================================================
   QUESTION DATA
   ================================================================ */
const sections = [

/* ============ SECTION 1: READING COMPREHENSION & LOGICAL DEDUCTION ============ */
{
    key: "s1",
    title: "Section 1: Reading Comprehension & Logical Deduction",
    instructions: "Read each passage carefully, then answer using only the information given. Do not rely on outside knowledge, assumptions, or anything not stated in the passage — even if it seems reasonable.",
    practice: {
        groups: [
            {
                passage: "An organisation introduced a policy requiring that all board resolutions be circulated to directors at least five working days before a meeting, except where a matter is deemed urgent by the chairperson, in which case shorter notice may be given with the agreement of a majority of directors.",
                questions: [
                    {
                        prompt: "According to the passage, board resolutions must normally be circulated:",
                        options: { A:"On the day of the meeting", B:"At least five working days in advance", C:"Only when requested by a director", D:"Within 24 hours of the meeting" },
                        correct: "B",
                        explanation: "The passage directly states the standard notice period is 'at least five working days before a meeting'. This is a restatement, not an inference."
                    },
                    {
                        prompt: "Which statement is supported by the passage?",
                        options: { A:"Urgent matters can never be raised at short notice.", B:"Shorter notice requires the agreement of a majority of directors.", C:"Only the chairperson may call a meeting.", D:"All resolutions require ten days' notice." },
                        correct: "B",
                        explanation: "The passage states that shorter notice for urgent matters is permitted only 'with the agreement of a majority of directors', so this option is directly supported. Option A is wrong because urgent matters can be raised, just under a different process."
                    },
                    {
                        prompt: "Which statement cannot be concluded from the passage?",
                        options: { A:"Directors normally receive resolutions in advance of a meeting.", B:"Urgent matters may bypass the standard notice period with director agreement.", C:"The chairperson has a role in identifying urgent matters.", D:"Notice periods described here apply to shareholder meetings." },
                        correct: "D",
                        explanation: "The passage only discusses notice to directors for board resolutions. It says nothing about shareholder meetings, so this cannot be concluded — it is neither confirmed nor denied, but it is not supported by the text as written."
                    }
                ]
            }
        ]
    },
    real: {
        groups: [
            {
                passage: "An organisation introduced a hybrid working policy allowing eligible employees to work remotely for up to two days per week. Employees must attend the office for team meetings, client engagements and mandatory training. Managers may require additional office attendance where operational needs justify it.",
                questions: [
                    { prompt:"Which statement is accurate according to the policy?", options:{A:"Employees may work remotely every day.",B:"Employees must attend mandatory training in person.",C:"Employees may choose whether to attend team meetings.",D:"All employees are required to work remotely twice a week."}, correct:"B" },
                    { prompt:"Which statement can be concluded?", options:{A:"Managers cannot change an employee's attendance requirements.",B:"All employees automatically qualify for hybrid work.",C:"Operational needs may require additional office attendance.",D:"Client engagements may only take place virtually."}, correct:"C" },
                    { prompt:"Which statement cannot be concluded?", options:{A:"The policy allows up to two remote days per week.",B:"Training must be attended in person.",C:"Managers have some discretion over attendance.",D:"Remote work is compulsory for all staff."}, correct:"D" }
                ]
            },
            {
                passage: "Over the past year, customer complaints received by the organisation decreased by 12%, while customer satisfaction scores rose by 8%. Management attributes these improvements to shorter response times and an expanded self-service portal. Although overall complaint volumes fell, complaints relating to the online booking system increased slightly after a recent system upgrade.",
                questions: [
                    { prompt:"Which statement is supported by the passage?", options:{A:"All complaint categories decreased.",B:"Customer satisfaction improved.",C:"Complaints about the online booking system decreased.",D:"Response times became longer."}, correct:"B" },
                    { prompt:"Which statement cannot be concluded?", options:{A:"The self-service portal expanded.",B:"Booking system complaints increased slightly.",C:"Overall complaints decreased.",D:"The system upgrade improved customer satisfaction."}, correct:"D" },
                    { prompt:"Which statement is best supported by the passage?", options:{A:"The improvements coincided with faster response times and an expanded portal.",B:"The system upgrade caused all complaints to fall.",C:"Customer satisfaction is unrelated to service changes.",D:"Complaint volumes rose across every category."}, correct:"A" }
                ]
            },
            {
                passage: "Employee engagement surveys indicate that departments with frequent manager feedback generally report higher engagement levels. However, the survey data cannot determine whether regular feedback directly causes higher engagement, since other workplace factors may also influence employee attitudes.",
                questions: [
                    { prompt:"The passage suggests that:", options:{A:"Feedback definitely causes higher engagement.",B:"Feedback is unrelated to engagement.",C:"There is an association between feedback and engagement.",D:"Managers should stop giving feedback."}, correct:"C" },
                    { prompt:"Which statement is definitely true according to the passage?", options:{A:"Other factors may influence engagement.",B:"Feedback guarantees higher engagement.",C:"All engaged employees receive regular feedback.",D:"The survey proves causation."}, correct:"A" },
                    { prompt:"The passage most strongly implies that:", options:{A:"Correlation does not necessarily indicate causation.",B:"Feedback has no measurable effect on staff.",C:"Engagement is determined solely by feedback.",D:"Surveys are an unreliable way to measure engagement."}, correct:"A" }
                ]
            }
        ]
    }
},

/* ============ SECTION 2: DEDUCTIVE REASONING ============ */
{
    key: "s2",
    title: "Section 2: Deductive Reasoning",
    instructions: "For each set of statements, decide whether the conclusion must be true, must be false, or cannot be determined ('Cannot Say') from the statements given. Base your answer only on the statements provided, not on outside knowledge.",
    practice: {
        groups: [
            {
                passage: "Given: All directors of the company are listed on the statutory register. No trainee may sign resolutions. Some individuals on the statutory register serve on board committees.",
                questions: [
                    {
                        prompt: "All directors are listed on the statutory register.",
                        options: { A:"Must be True", B:"Must be False", C:"Cannot Say" },
                        correct: "A",
                        explanation: "This is a direct restatement of the first given fact, so it must be true. When a statement simply repeats information already given, it is always 'Must be True'."
                    },
                    {
                        prompt: "Some trainees sign resolutions.",
                        options: { A:"Must be True", B:"Must be False", C:"Cannot Say" },
                        correct: "B",
                        explanation: "The information states 'No trainee may sign resolutions'. This statement directly contradicts that fact, so it must be false."
                    },
                    {
                        prompt: "All directors serve on board committees.",
                        options: { A:"Must be True", B:"Must be False", C:"Cannot Say" },
                        correct: "C",
                        explanation: "We are only told that 'some' individuals on the register serve on committees, not all of them, and we are not told whether the directors specifically are among that group. There is not enough information to say this is true or false, so the answer is 'Cannot Say'."
                    }
                ]
            }
        ]
    },
    real: {
        groups: [
            {
                passage: "Given: Every employee who completes induction receives an access card. Everyone with an access card may enter the main office. Some contractors receive temporary access cards.",
                questions: [
                    { prompt:"Everyone who completes induction may enter the main office.", options:{A:"Must be True",B:"Must be False",C:"Cannot Say"}, correct:"A" },
                    { prompt:"All contractors completed induction.", options:{A:"Must be True",B:"Must be False",C:"Cannot Say"}, correct:"C" },
                    { prompt:"Some contractors may enter the main office.", options:{A:"Must be True",B:"Must be False",C:"Cannot Say"}, correct:"A" }
                ]
            },
            {
                passage: "Given: All successful candidates pass the interview. Some successful candidates complete a written assessment. No unsuccessful candidate receives an offer.",
                questions: [
                    { prompt:"Some people who completed the written assessment passed the interview.", options:{A:"Must be True",B:"Must be False",C:"Cannot Say"}, correct:"A" },
                    { prompt:"Everyone who completed the written assessment received an offer.", options:{A:"Must be True",B:"Must be False",C:"Cannot Say"}, correct:"C" },
                    { prompt:"No unsuccessful candidate completed the written assessment.", options:{A:"Must be True",B:"Must be False",C:"Cannot Say"}, correct:"C" }
                ]
            },
            {
                passage: "Given: Every branch coordinator reports to a regional manager. Every regional manager reports to an executive. Some executives sit on the risk committee.",
                questions: [
                    { prompt:"Some branch coordinators report indirectly to executives.", options:{A:"Must be True",B:"Must be False",C:"Cannot Say"}, correct:"A" },
                    { prompt:"Every executive sits on the risk committee.", options:{A:"Must be True",B:"Must be False",C:"Cannot Say"}, correct:"B" },
                    { prompt:"Every branch coordinator reports directly to an executive.", options:{A:"Must be True",B:"Must be False",C:"Cannot Say"}, correct:"B" }
                ]
            }
        ]
    }
},

/* ============ SECTION 3: VERBAL ANALOGIES ============ */
{
    key: "s3",
    title: "Section 3: Verbal Analogies",
    instructions: "Each item gives a pair of words and a relationship between them. Choose the pair of words in the options that shares the same relationship. All terms used are common, everyday professional vocabulary.",
    practice: {
        groups: [
            {
                passage: null,
                questions: [
                    {
                        prompt: "DRAFT is to FINALISE as ____ is to ____",
                        options: { A:"Propose : approve", B:"Write : delete", C:"Plan : forget", D:"Begin : review" },
                        correct: "A",
                        explanation: "A draft is an early version that becomes finalised once accepted; a proposal is an early suggestion that becomes approved once accepted. Both pairs move from an initial version to a formally completed one."
                    },
                    {
                        prompt: "EMPLOYEE is to CONTRACT as ____ is to ____",
                        options: { A:"Shareholder : certificate", B:"Manager : office", C:"Client : product", D:"Director : salary" },
                        correct: "A",
                        explanation: "An employee's rights are recorded in a contract, just as a shareholder's ownership is recorded in a certificate — in both cases, the second word is the document that proves the first word's status."
                    },
                    {
                        prompt: "THOROUGH is to REVIEW as ____ is to ____",
                        options: { A:"Ambiguous : clause", B:"Rigorous : assessment", C:"Superficial : depth", D:"Temporary : appointment" },
                        correct: "B",
                        explanation: "Both pairs consist of an intensifying adjective paired with a type of formal evaluation — 'thorough' strengthens 'review' the same way 'rigorous' strengthens 'assessment'."
                    }
                ]
            }
        ]
    },
    real: {
        groups: [
            {
                passage: null,
                questions: [
                    { prompt:"DRAFT is to POLICY as ____ is to ____", options:{A:"Sketch : building",B:"Approve : minutes",C:"File : cabinet",D:"Read : book"}, correct:"A" },
                    { prompt:"DIRECTOR is to BOARD as ____ is to ____", options:{A:"Member : committee",B:"Employee : salary",C:"Client : invoice",D:"Manager : building"}, correct:"A" },
                    { prompt:"DELEGATE is to TASK as ____ is to ____", options:{A:"Ignore : instruction",B:"Cancel : task",C:"Assign : responsibility",D:"Complete : deadline"}, correct:"C" },
                    { prompt:"SECURE is to BREACH as CONFIDENTIAL is to ____", options:{A:"Disclosure",B:"Ceremony",C:"Value",D:"Speed"}, correct:"A" },
                    { prompt:"RESIGN is to EMPLOYMENT as ____ is to ____", options:{A:"Approve : budget",B:"Attend : meeting",C:"Delay : project",D:"Withdraw : application"}, correct:"D" },
                    { prompt:"AUDIT is to ACCOUNTS as ____ is to ____", options:{A:"Vacation : work",B:"Inspection : premises",C:"Salary : bonus",D:"Meeting : minutes"}, correct:"B" },
                    { prompt:"PROMOTE is to POSITION as ____ is to ____", options:{A:"Cancel : contract",B:"Delay : train",C:"Upgrade : system",D:"Ignore : instruction"}, correct:"C" },
                    { prompt:"OMIT is to INCLUDE as ____ is to ____", options:{A:"Start : begin",B:"Reject : accept",C:"Delay : postpone",D:"Copy : duplicate"}, correct:"B" },
                    { prompt:"MINUTES is to MEETING as ____ is to ____", options:{A:"Receipt : purchase",B:"Salary : employee",C:"Signature : name",D:"Office : building"}, correct:"A" }
                ]
            }
        ]
    }
},

/* ============ SECTION 4: GRAMMAR & SENTENCE CLARITY ============ */
{
    key: "s4",
    title: "Section 4: Grammar & Sentence Clarity",
    instructions: "These items test sentence structure and rule application rather than vocabulary knowledge. Read each sentence carefully before choosing your answer.",
    practice: {
        groups: [
            {
                passage: null,
                questions: [
                    {
                        prompt: 'Identify the error in the following sentence: "Neither the finance manager nor the department heads was aware of the discrepancy until it was reported."',
                        options: { A:"Neither", B:"department heads", C:"was", D:"until" },
                        correct: "C",
                        explanation: "With 'neither...nor', the verb agrees with the noun closest to it — here, the plural 'department heads' — so 'was' should be 'were'."
                    },
                    {
                        prompt: "Select the option that produces a clear, grammatically correct sentence without ambiguity.",
                        options: {
                            A:"Having reviewed the contract, the changes were approved by the committee.",
                            B:"Having reviewed the contract, the committee approved the changes.",
                            C:"The committee approved the changes, having reviewed the contract by them.",
                            D:"The contract having been reviewed, the changes approved the committee."
                        },
                        correct: "B",
                        explanation: "This is the only version where the opening phrase clearly refers to the party who actually did the reviewing — the committee — rather than attaching, illogically, to 'the changes'."
                    },
                    {
                        prompt: "Select the sentence that uses punctuation correctly.",
                        options: {
                            A:"The report identified three concerns: incomplete records, missed deadlines, and unclear responsibilities.",
                            B:"The report identified three concerns; incomplete records, missed deadlines, and unclear responsibilities.",
                            C:"The report identified: three concerns, incomplete records, missed deadlines, and unclear responsibilities.",
                            D:"The report identified three concerns, incomplete records; missed deadlines; and unclear responsibilities."
                        },
                        correct: "A",
                        explanation: "A colon correctly introduces a list after a complete introductory clause. A semicolon (as in option B) is used to join related independent clauses, not to introduce a list."
                    }
                ]
            }
        ]
    },
    real: {
        groups: [
            {
                passage: null,
                questions: [
                    { prompt:'Identify the error: "Each of the directors have submitted their declaration of interest."', options:{A:"Each",B:"have",C:"submitted",D:"their"}, correct:"B" },
                    { prompt:"Choose the correctly punctuated sentence.", options:{A:"The chairperson, who had chaired the board for a decade, called the meeting to order.",B:"The chairperson who had chaired the board for a decade called the meeting to order.",C:"The chairperson, who had chaired the board for a decade called the meeting to order.",D:"The chairperson who had chaired the board for a decade, called the meeting to order."}, correct:"A" },
                    { prompt:'Identify the error: "The department have finished reviewing the applications submitted last week."', options:{A:"department",B:"have",C:"finished",D:"reviewing"}, correct:"B" },
                    { prompt:"Select the sentence that avoids ambiguity.", options:{A:"The manager told the employee she would need to revise the report.",B:"She would need to revise the report, the manager told the employee.",C:"The manager said the report would need revision, as discussed with the employee.",D:"The report needed revision, according to the manager, who told the employee."}, correct:"C" },
                    { prompt:'Identify the error: "The report were submitted on time, but it contained several inaccuracies."', options:{A:"report",B:"inaccuracies",C:"contained",D:"were"}, correct:"D" },
                    { prompt:"Select the correctly punctuated sentence.", options:{A:"The policy applies to all staff, including managers, supervisors and contractors.",B:"The policy applies to all staff including, managers, supervisors and contractors.",C:"The policy applies to all staff; including managers, supervisors and contractors.",D:"The policy applies to all staff: including managers, supervisors and contractors."}, correct:"A" },
                    { prompt:'Identify the error: "The committee members was pleased with the outcome of the review."', options:{A:"committee members",B:"was",C:"pleased",D:"outcome"}, correct:"B" },
                    { prompt:'Choose the word that correctly completes the sentence: "The proposal was rejected not because it lacked merit, but __________ the budget could not accommodate it."', options:{A:"Due to",B:"Because",C:"On account of",D:"Being that"}, correct:"B" },
                    { prompt:"Select the grammatically correct sentence.", options:{A:"Between you and I, the deadline seems unrealistic.",B:"Between you and me, the deadline seems unrealistic.",C:"Between you and myself, the deadline seems unrealistic.",D:"Between yourself and I, the deadline seems unrealistic."}, correct:"B" }
                ]
            }
        ]
    }
}
];

/* ================================================================
   RENDERING — PRACTICE (interactive reveal-on-select)
   ================================================================ */

function loadPracticePage(index){
    const section = sections[index];
    document.getElementById("practiceTitle").innerText = section.title + " — Practice";
    document.getElementById("practiceInstructions").innerText = section.instructions;

    let html = "";
    section.practice.groups.forEach((group, gi) => {
        if(group.passage){
            html += `<div class="passageBox"><div class="passageLabel">Passage / Given</div>${group.passage}</div>`;
        }
        group.questions.forEach((q, qi) => {
            const qid = `practice_${section.key}_g${gi}_q${qi}`;
            html += `<div class="qBlock" id="${qid}">
                <div class="qPrompt">P${qi+1}. ${q.prompt}</div>
                <div class="qOptions">`;
            Object.keys(q.options).forEach(letter => {
                html += `<label data-letter="${letter}" onclick="selectPracticeAnswer('${qid}','${letter}','${q.correct}')">
                    <input type="radio" name="${qid}">
                    ${letter}) ${q.options[letter]}
                    <span class="resultTag"></span>
                </label>`;
            });
            html += `</div><div class="explanation"><b>Why:</b> ${q.explanation}</div></div>`;
        });
    });

    document.getElementById("practiceContent").innerHTML = html;
    updateProgress(index + 1);
    goToPage("practicePage");
}

function selectPracticeAnswer(qid, letter, correct){
    if(practiceAnswered[qid]) return; // lock after first selection
    practiceAnswered[qid] = true;

    const block = document.getElementById(qid);
    const labels = block.querySelectorAll(".qOptions label");

    labels.forEach(lbl => {
        const val = lbl.dataset.letter;
        const tag = lbl.querySelector(".resultTag");
        lbl.classList.add("locked");
        lbl.querySelector("input").disabled = true;

        if(val === correct){
            lbl.classList.add("correctOption");
            tag.classList.add("correctTag");
            tag.innerText = "Correct";
        }
        if(val === letter && letter !== correct){
            lbl.classList.add("incorrectOption");
            tag.classList.add("incorrectTag");
            tag.innerText = "Your Answer";
        }
        if(val === letter && letter === correct){
            tag.innerText = "Your Answer";
        }
    });

    block.querySelector(".explanation").classList.add("show");
}

/* ================================================================
   RENDERING — SCORED ASSESSMENT
   ================================================================ */

function startSectionAssessment(){
    loadAssessmentPage(currentSectionIndex);
    goToPage("assessmentPage");
    startTimer();
}

function loadAssessmentPage(index){
    const section = sections[index];
    document.getElementById("assessmentTitle").innerText = section.title;
    document.getElementById("assessmentInstructions").innerText = section.instructions;

    const isLast = index === sections.length - 1;
    document.getElementById("nextSectionBtn").innerText = isLast ? "Finish Assessment" : "Next Section";

    let html = "";
    let qNum = 0;
    section.real.groups.forEach((group, gi) => {
        if(group.passage){
            html += `<div class="passageBox"><div class="passageLabel">Passage / Given</div>${group.passage}</div>`;
        }
        group.questions.forEach((q, qi) => {
            qNum++;
            const qid = `${section.key}_g${gi}_q${qi}`;
            allQuestions[qid] = { correct: q.correct, sectionTitle: section.title, prompt: q.prompt };

            const label = (section.key === "s3" || section.key === "s4") ? qNum : (gi+1) + "." + (qi+1);

            html += `<div class="qBlock">
                <div class="qPrompt">${label}. ${q.prompt}</div>
                <div class="qOptions">`;
            Object.keys(q.options).forEach(letter => {
                const checked = answers[qid] === letter ? "checked" : "";
                html += `<label>
                    <input type="radio" name="${qid}" value="${letter}" onchange="recordAnswer('${qid}','${letter}')" ${checked}>
                    ${letter}) ${q.options[letter]}
                </label>`;
            });
            html += `</div></div>`;
        });
    });

    document.getElementById("assessmentContent").innerHTML = html;
}

function recordAnswer(qid, letter){
    answers[qid] = letter;
}

/* ================================================================
   SECTION / TIMER FLOW
   ================================================================ */

function finishSection(){
    const isLast = currentSectionIndex === sections.length - 1;

    if(isLast){
        finishAssessment(false);
        return;
    }

    pauseTimer();
    currentSectionIndex++;
    loadPracticePage(currentSectionIndex);
}

function startTimer(){
    if(timerInterval) return;
    document.getElementById("timerBar").style.display = "block";
    timerInterval = setInterval(tick, 1000);
}

function pauseTimer(){
    clearInterval(timerInterval);
    timerInterval = null;
}

function tick(){
    if(submitted) return;

    if(timeLeft <= 0){
        pauseTimer();
        finishAssessment(true);
        return;
    }
    timeLeft--;
    updateTimerDisplay();
}

function updateTimerDisplay(){
    const m = Math.floor(timeLeft / 60);
    const s = timeLeft % 60;
    document.getElementById("timer").innerText = `${m}:${s.toString().padStart(2,"0")}`;
}
updateTimerDisplay();

/* ================================================================
   SCORING & SUBMISSION
   ================================================================ */

function finishAssessment(timedOut){
    if(submitted) return;
    submitted = true;
    pauseTimer();
    updateProgress(5);

    document.querySelectorAll("input, button").forEach(el => el.disabled = true);

    const scoreBySection = {};
    let totalCorrect = 0;
    let totalQuestions = 0;

    Object.keys(allQuestions).forEach(qid => {
        const q = allQuestions[qid];
        const sectionTitle = q.sectionTitle;
        if(!scoreBySection[sectionTitle]) scoreBySection[sectionTitle] = { correct:0, total:0 };
        scoreBySection[sectionTitle].total++;
        totalQuestions++;

        const given = answers[qid] || null;
        const isCorrect = given === q.correct;
        if(isCorrect){
            scoreBySection[sectionTitle].correct++;
            totalCorrect++;
        }
    });

    const timeUsedSeconds = (35*60) - timeLeft;

    const payload = {
        candidate,
        timedOut: !!timedOut,
        timeUsedSeconds,
        timeLeftSeconds: timeLeft,
        totalCorrect,
        totalQuestions,
        scoreBySection,
        detailedAnswers: Object.keys(allQuestions).map(qid => ({
            qid,
            section: allQuestions[qid].sectionTitle,
            prompt: allQuestions[qid].prompt,
            given: answers[qid] || "UNANSWERED",
            correct: allQuestions[qid].correct,
            isCorrect: (answers[qid] || null) === allQuestions[qid].correct
        }))
    };

    /* ---------------- Build the HTML report ---------------- */
    const overallPct = payload.totalQuestions ? Math.round((payload.totalCorrect / payload.totalQuestions) * 1000)/10 : 0;
    const minutesUsed = Math.floor(payload.timeUsedSeconds / 60);
    const secondsUsed = payload.timeUsedSeconds % 60;
    const submittedAt = new Date().toLocaleString("en-ZA", { day:"2-digit", month:"long", year:"numeric", hour:"2-digit", minute:"2-digit" });

    let sectionRows = "";
    Object.keys(payload.scoreBySection).forEach(title => {
        const s = payload.scoreBySection[title];
        const pct = s.total ? Math.round((s.correct / s.total) * 1000)/10 : 0;
        sectionRows += `<tr>
            <td style="padding:8px 12px;border-bottom:1px solid #e3e8f0;">${title}</td>
            <td style="padding:8px 12px;border-bottom:1px solid #e3e8f0;text-align:center;">${s.correct} / ${s.total}</td>
            <td style="padding:8px 12px;border-bottom:1px solid #e3e8f0;text-align:center;">${pct}%</td>
        </tr>`;
    });

    let detailHtml = "";
    let currentSection = null;
    payload.detailedAnswers.forEach(item => {
        if(item.section !== currentSection){
            currentSection = item.section;
            detailHtml += `<h4 style="margin:22px 0 8px;color:#0078d4;">${currentSection}</h4>`;
        }
        const badgeColor = item.isCorrect ? "#107c10" : "#c0270f";
        const badgeText = item.isCorrect ? "Correct" : "Incorrect";
        detailHtml += `<div style="border:1px solid #e3e8f0;border-radius:8px;padding:12px 14px;margin-bottom:8px;background:#fafafa;">
            <div style="font-weight:600;margin-bottom:6px;">${item.prompt}</div>
            <div style="font-size:13px;color:#444;">
                Candidate answer: <b>${item.given}</b> &nbsp;|&nbsp;
                Correct answer: <b>${item.correct}</b> &nbsp;
                <span style="background:${badgeColor};color:#fff;padding:2px 8px;border-radius:10px;font-size:11px;font-weight:700;">${badgeText}</span>
            </div>
        </div>`;
    });

    const timeoutNote = payload.timedOut
        ? `<p style="color:#c0270f;font-weight:600;">⚠ This assessment was auto-submitted because the 35-minute timer reached zero.</p>`
        : "";

    const reportHtml = `
    <div style="max-width:800px;margin:auto;background:white;padding:28px;border-radius:12px;font-family:'Segoe UI',Arial,sans-serif;">
        <h2 style="color:#0078d4;margin-bottom:4px;">Verbal & Logical Reasoning Assessment Report</h2>
        <p style="color:#888;margin-top:0;">Submitted: ${submittedAt}</p>
        ${timeoutNote}
        <hr style="margin:18px 0;border:none;border-top:1px solid #e3e8f0;">
        <h3 style="margin-bottom:10px;">Candidate Details</h3>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tr><td style="padding:4px 0;color:#666;width:140px;">Name</td><td>${candidate.name}</td></tr>
            <tr><td style="padding:4px 0;color:#666;">Surname</td><td>${candidate.surname}</td></tr>
            <tr><td style="padding:4px 0;color:#666;">Race</td><td>${candidate.race}</td></tr>
            <tr><td style="padding:4px 0;color:#666;">Age</td><td>${candidate.age}</td></tr>
            <tr><td style="padding:4px 0;color:#666;">Gender</td><td>${candidate.gender}</td></tr>
        </table>
        <hr style="margin:18px 0;border:none;border-top:1px solid #e3e8f0;">
        <h3 style="margin-bottom:10px;">Overall Result</h3>
        <p style="font-size:15px;">
            <b>${payload.totalCorrect} / ${payload.totalQuestions}</b> correct (<b>${overallPct}%</b>) &nbsp;|&nbsp;
            Time used: <b>${minutesUsed}m ${secondsUsed}s</b> of 35m &nbsp;|&nbsp;
            Time remaining at submission: <b>${payload.timeLeftSeconds}s</b>
        </p>
        <h3 style="margin-bottom:10px;">Score by Section</h3>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tr style="background:#f7f9fc;">
                <th style="padding:8px 12px;text-align:left;">Section</th>
                <th style="padding:8px 12px;text-align:center;">Correct</th>
                <th style="padding:8px 12px;text-align:center;">%</th>
            </tr>
            ${sectionRows}
        </table>
        <h3 style="margin:24px 0 6px;">Question-by-Question Breakdown</h3>
        ${detailHtml}
    </div>`;

    const subject = `VBR Assessment Result - ${candidate.name} ${candidate.surname}`;

    emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
        report_html: reportHtml,
        subject: subject
    })
    .then(() => {
        document.getElementById("finalMsg").innerText =
            "Thank you for completing the assessment. Your responses have been recorded and submitted.";
    })
    .catch((err) => {
        console.error("EmailJS error:", err);
        document.getElementById("finalMsg").innerText =
            "Thank you for completing the assessment. Your responses were recorded, but the report email could not be sent.";
    })
    .finally(() => {
        goToPage("finalPage");
    });
}
